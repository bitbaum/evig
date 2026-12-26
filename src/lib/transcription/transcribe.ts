/**
 * Speech-to-text — Groq Whisper first, self-hosted faster-whisper fallback.
 *
 * WHY: the self-hosted faster-whisper service (SERVICE_URLS.TRANSCRIPTION) only
 * runs in local dev — it is NOT deployed on the prod box, so protocol/meeting
 * audio could not be transcribed on prod at all. Groq's hosted Whisper
 * (through `@bitbaum/ai-kit`) needs only GROQ_API_KEY (already set in prod), is
 * fast/cheap/cross-browser, and is the same provider OrangeCat + Loki use.
 *
 * Strategy (mirrors Loki's hybrid): try Groq first; fall back to the local
 * service on any Groq failure or when the file exceeds Groq's upload limit.
 * Shared by any surface that needs transcription (protocols today; Hirn/erfassung
 * voice next) — callers pass a Blob/File, get `{ text, provider, model }`.
 */

import { speechChain, speechConfigured, transcribe } from '@bitbaum/ai-kit';
import { SERVICE_URLS } from '@/config/services';
import { logger } from '@/lib/logger';
import { isFfmpegAvailable, segmentAudioForTranscription } from './segment-audio';

// One upload may be a 24 MB segment of a long meeting: give it time. The
// shared package's default (30 s) is sized for a spoken sentence.
const GROQ_TIMEOUT_MS = 120_000;
// Groq caps uploads at ~25 MB; leave headroom. Bigger files are transcoded to
// 16 kHz mono MP3 and split into segments (see segment-audio.ts), so long
// meeting recordings work on prod without a self-hosted whisper service.
const GROQ_MAX_BYTES = 24 * 1024 * 1024;

export type TranscribeProvider = 'groq' | 'local';
export interface TranscribeResult {
  /** Transcribed text (may be empty when no speech was detected). */
  text: string;
  provider: TranscribeProvider;
  model: string;
}

/** Thrown only when NO provider could produce a result (both unavailable). */
export class TranscriptionUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TranscriptionUnavailableError';
  }
}

/**
 * Hosted Whisper through the shared AI package (`transcribe`, `speechChain`):
 * the address, the models and their order, and the fallback from the fast
 * model to the full one are the package's, the same in every product.
 */
async function transcribeViaGroq(
  audio: Blob,
  language: string,
  filename: string,
): Promise<{ text: string; model: string }> {
  const result = await transcribe({
    audio,
    filename: filename || 'audio.webm',
    language,
    chain: speechChain(),
    env: process.env,
    app: 'EVIG',
    feature: 'transcription',
    timeoutMs: GROQ_TIMEOUT_MS,
  });
  return { text: result.text.trim(), model: result.link.model };
}

/**
 * Transcribe a file that exceeds Groq's upload cap: transcode + segment with
 * ffmpeg, transcribe each segment via Groq, join the text in playback order.
 * Sequential on purpose — keeps memory flat and stays inside rate limits.
 */
async function transcribeViaGroqChunked(
  audio: Blob,
  language: string,
  filename: string,
): Promise<{ text: string; model: string }> {
  const segments = await segmentAudioForTranscription(audio, filename);
  const parts: string[] = [];
  let model = '';
  for (const segment of segments) {
    const blob = new Blob([new Uint8Array(segment.data)], { type: 'audio/mpeg' });
    const heard = await transcribeViaGroq(blob, language, segment.name);
    const text = heard.text;
    model = heard.model;
    if (text) parts.push(text);
    logger.info('Transcribed audio segment', {
      segment: segment.name,
      of: segments.length,
      chars: text.length,
    });
  }
  return { text: parts.join('\n').trim(), model };
}

async function transcribeViaLocal(audio: Blob, language: string, model?: string): Promise<string> {
  const modelParam = model ? `&model=${encodeURIComponent(model)}` : '';
  const form = new FormData();
  form.append('audio', audio);

  const res = await fetch(
    `${SERVICE_URLS.TRANSCRIPTION}/transcribe?language=${encodeURIComponent(language)}${modelParam}`,
    { method: 'POST', body: form },
  );
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 300);
    throw new Error(`Local whisper ${res.status}: ${detail}`);
  }
  const data = (await res.json()) as { text?: string };
  return (data.text ?? '').trim();
}

/**
 * Transcribe audio to text. Groq Whisper primary, local faster-whisper fallback.
 * @throws TranscriptionUnavailableError only if every provider failed.
 */
export async function transcribeAudio(
  audio: Blob,
  opts?: { language?: string; localModel?: string; filename?: string },
): Promise<TranscribeResult> {
  const language = opts?.language ?? 'de';
  const filename = opts?.filename ?? 'audio.webm';
  const hasGroqKey = speechConfigured(process.env);
  let groqTried = false;

  // 1. Groq Whisper — the prod path (no self-hosting required). Files above
  // the upload cap are transcoded + segmented via ffmpeg and transcribed in
  // chunks; small files go up directly.
  if (hasGroqKey) {
    if (audio.size <= GROQ_MAX_BYTES) {
      groqTried = true;
      try {
        const heard = await transcribeViaGroq(audio, language, filename);
        return { text: heard.text, provider: 'groq', model: heard.model };
      } catch (error) {
        logger.warn('Groq transcription failed; falling back', { error: String(error) });
      }
    } else if (await isFfmpegAvailable()) {
      groqTried = true;
      try {
        const heard = await transcribeViaGroqChunked(audio, language, filename);
        return { text: heard.text, provider: 'groq', model: heard.model };
      } catch (error) {
        logger.warn('Chunked Groq transcription failed; falling back', {
          audioBytes: audio.size,
          error: String(error),
        });
      }
    } else {
      logger.warn('Audio exceeds Groq cap and ffmpeg is unavailable — cannot chunk', {
        audioBytes: audio.size,
      });
    }
  }

  // 2. Self-hosted faster-whisper — dev fallback.
  try {
    const text = await transcribeViaLocal(audio, language, opts?.localModel);
    return { text, provider: 'local', model: opts?.localModel ?? 'base' };
  } catch (localError) {
    logger.error('All transcription providers failed', {
      groqTried,
      audioBytes: audio.size,
      localError: String(localError),
    });
    // Message is user-facing (surfaced by the protocols UI) — say what the
    // user can actually DO, not which provider died.
    throw new TranscriptionUnavailableError(
      'Transkription derzeit nicht verfügbar. Bitte später erneut versuchen oder den Text direkt einfügen.',
    );
  }
}
