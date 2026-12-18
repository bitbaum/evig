/**
 * AI Provider Configuration - SSOT
 *
 * Centralized provider config for all AI operations (protocol processing, extraction, etc.).
 * Cascade: Groq (cloud, free) → OpenRouter (cloud, pay-per-token) → Ollama (local).
 *
 * Each caller provides system+user prompts; this module handles provider selection,
 * timeout, fallback, and error categorization.
 */

import { logger } from '@/lib/logger';
import { db } from '@/db';
import { hirnProviderSettings } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { OLLAMA_URL, APP_URL } from '@/config/urls';
import { ORG } from '@/config/org';
import { recordAIToolsFailure, recordAIToolsSuccess } from './health';
import {
  complete,
  freeChain,
  usableChain,
  seeingLinks,
  ChainExhaustedError,
  LinkFailure,
  type ChatMessage,
  type Link,
} from '@bitbaum/ai-kit';

// =============================================================================
// CONFIGURATION (SSOT - all AI provider settings in one place)
// =============================================================================

// ── Read the comments below before changing a model id ──────────────────────
//
// This block has now been repinned three times, and the first two repins are
// still visible in its history: Llama-4-Scout was decommissioned, so it moved
// to `llama-3.3-70b-versatile` — and Groq has since retired the entire
// llama-3.x family, so that id died too, along with every OpenRouter llama-3
// entry beside it. Four of the five ids here were dead simultaneously.
//
// Repinning is what this repo kept doing and it did not fix the class of
// problem. `callWithFallback` (the plain-text cascade below) no longer pins a
// model at all: it builds its chain from ai-kit's `freeChain`, the fleet's
// maintained, multi-model-per-vendor list, so a single retired id demotes to
// the next model or vendor instead of taking the feature down. See
// `complete()` (ai-kit) / `callWithFallback`.
//
// The vision cascade (`callVisionWithFallback`) used to be the exception: it
// pinned a Groq and an OpenRouter vision id by hand, because `freeChain` once
// carried no sighted model. It does now (ai-kit 1.11, `visionModels` +
// `seeingLinks`), and the pin had already rotted the same way the text ids did:
// `qwen/qwen3.6-27b` left Groq on 2026-09-25, so every photo spent its first
// attempt on a 404. Both cascades now take their models from ai-kit.

const DEFAULT_TIMEOUT_MS = 60000;

interface ProviderRuntimeConfig {
  groqEnabled: boolean;
  openRouterEnabled: boolean;
  ollamaEnabled: boolean;
  groqApiKey: string;
  openRouterApiKey: string;
  ollamaUrl: string;
  ollamaModel: string;
}

interface DbProviderSettingsRow {
  provider: ProviderName;
  is_enabled: boolean;
  settings: {
    api_key?: string;
    base_url?: string;
    model?: string;
    [key: string]: unknown;
  } | null;
}

// Cache provider config to avoid a DB query on every AI call
const PROVIDER_CACHE_TTL_MS = 60_000;
let _providerCache: { config: ProviderRuntimeConfig; expiresAt: number } | null = null;

/** @internal — exposed for testing only */
export function __resetProviderCache(): void {
  _providerCache = null;
}

/** @internal — exposed for testing only */
export async function __loadProviderRuntimeConfig(): Promise<ProviderRuntimeConfig> {
  return loadProviderRuntimeConfig();
}

async function loadProviderRuntimeConfig(): Promise<ProviderRuntimeConfig> {
  if (_providerCache && Date.now() < _providerCache.expiresAt) {
    return _providerCache.config;
  }

  const envConfig: ProviderRuntimeConfig = {
    groqEnabled: true,
    openRouterEnabled: true,
    ollamaEnabled: true,
    groqApiKey: process.env.GROQ_API_KEY || '',
    openRouterApiKey: process.env.OPENROUTER_API_KEY || '',
    ollamaUrl: OLLAMA_URL,
    ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2',
  };

  try {
    const rows = await db
      .selectDistinctOn([hirnProviderSettings.provider], {
        provider: hirnProviderSettings.provider,
        isEnabled: hirnProviderSettings.isEnabled,
        settings: hirnProviderSettings.settings,
      })
      .from(hirnProviderSettings)
      .where(eq(hirnProviderSettings.scope, 'system'))
      .orderBy(
        hirnProviderSettings.provider,
        desc(hirnProviderSettings.isDefault),
        desc(hirnProviderSettings.updatedAt),
      );

    const byProvider = new Map(
      rows.map((r) => [
        r.provider as ProviderName,
        {
          provider: r.provider as ProviderName,
          is_enabled: r.isEnabled ?? true,
          settings: r.settings as DbProviderSettingsRow['settings'],
        },
      ]),
    );

    const groq = byProvider.get('groq');
    const openrouter = byProvider.get('openrouter');
    const ollama = byProvider.get('ollama');

    const resolved: ProviderRuntimeConfig = {
      groqEnabled: groq ? groq.is_enabled : envConfig.groqEnabled,
      openRouterEnabled: openrouter ? openrouter.is_enabled : envConfig.openRouterEnabled,
      ollamaEnabled: ollama ? ollama.is_enabled : envConfig.ollamaEnabled,
      // API keys: DB value takes priority, then env var fallback, then empty if disabled
      groqApiKey: groq?.is_enabled
        ? groq.settings?.api_key || envConfig.groqApiKey
        : groq
          ? ''
          : envConfig.groqApiKey,
      openRouterApiKey: openrouter?.is_enabled
        ? openrouter.settings?.api_key || envConfig.openRouterApiKey
        : openrouter
          ? ''
          : envConfig.openRouterApiKey,
      ollamaUrl: ollama?.is_enabled
        ? (ollama.settings?.base_url as string | undefined) || envConfig.ollamaUrl
        : ollama
          ? ''
          : envConfig.ollamaUrl,
      ollamaModel: ollama?.is_enabled
        ? (ollama.settings?.model as string | undefined) || envConfig.ollamaModel
        : ollama
          ? ''
          : envConfig.ollamaModel,
    };
    _providerCache = { config: resolved, expiresAt: Date.now() + PROVIDER_CACHE_TTL_MS };
    return resolved;
  } catch (error) {
    logger.warn('AI provider settings table unavailable; falling back to environment config', {
      error,
    });
    _providerCache = { config: envConfig, expiresAt: Date.now() + PROVIDER_CACHE_TTL_MS };
    return envConfig;
  }
}

// =============================================================================
// TYPES
// =============================================================================

type ProviderName = 'groq' | 'openrouter' | 'ollama';

interface ProviderResult {
  text: string;
  model: string;
  provider: ProviderName;
}

interface ProviderError {
  provider: ProviderName;
  reason: 'no_key' | 'auth' | 'rate_limit' | 'timeout' | 'network' | 'parse' | 'unknown';
  message: string;
}

export interface CallResult {
  text: string;
  model: string;
  provider: ProviderName;
  failedProviders: ProviderError[];
}

export interface CallOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

// =============================================================================
// PROVIDER IMPLEMENTATIONS
// =============================================================================

/**
 * One attempt at one ai-kit chain link (a vendor + a free model id). Thrown
 * errors carry the same `reason` taxonomy the hand-rolled `callGroq`/
 * `callOpenRouter` used to return inline, so `onLinkFailure` below can still
 * build a `ProviderError` for `buildFailureMessage`.
 */
class ChainLinkError extends Error {
  constructor(
    readonly reason: ProviderError['reason'],
    message: string,
  ) {
    super(message);
    this.name = 'ChainLinkError';
  }
}

/**
 * Turn one of `complete()`'s typed failures into this app's reason + German
 * message.
 *
 * WHAT THIS REPLACED, AND WHY IT MATTERED. The hand-rolled `fetch` here read a
 * 429's body — `const errorText = await response.text()` — and then threw it
 * away, reporting every one of them as `rate_limit: 'Rate-Limit erreicht'`.
 * The three kinds of 429 share that status code and want OPPOSITE responses,
 * and only that body tells them apart:
 *
 *   capacity — a burst. Waiting and retrying is the fix.
 *   daily    — the vendor's whole org-wide budget is spent. Waiting minutes
 *              cannot help; the reset is hours away, and every other model at
 *              that vendor draws on the same meter.
 *   size     — one request exceeded the per-minute allowance on its own.
 *              Retrying unchanged fails identically; the prompt must shrink.
 *
 * "Rate-Limit erreicht" told a Betreuer to try again in a minute in all three
 * cases, and was right in one.
 */
// Every message below is marked `// i18n-ok`, matching the convention this
// file already used for the auth cases: these are DIAGNOSTIC strings for the
// admin's failedProviders list, not UI copy rendered through t().
//
// All of them are marked, not only the two the audit flagged. It detects
// German by umlaut, so 'Tageskontingent des Anbieters aufgebraucht' passes it
// untouched — and leaving that one bare would be relying on a gate's blind
// spot to stay green rather than on the rule being followed.
function chainLinkErrorFrom(error: Error, providerId: string): ChainLinkError {
  if (!(error instanceof LinkFailure)) {
    return new ChainLinkError('network', error.message || 'Netzwerkfehler'); // i18n-ok
  }

  if (error.status === 401 || error.status === 403) {
    return new ChainLinkError(
      'auth',
      `API-Schlüssel ungültig oder abgelaufen (${error.status})`, // i18n-ok
    );
  }

  // 402 is OpenRouter-specific: a privacy setting or exhausted credit, not a
  // bad key — surfaced under 'auth' so buildFailureMessage still points the
  // user at the admin rather than a generic retry.
  if (error.status === 402 && providerId === 'openrouter') {
    return new ChainLinkError(
      'auth',
      'OpenRouter: Datenschutz-Einstellungen prüfen oder Guthaben kaufen (openrouter.ai/settings)',
    );
  }

  if (error.kind === 'daily') {
    return new ChainLinkError('rate_limit', 'Tageskontingent des Anbieters aufgebraucht'); // i18n-ok
  }
  if (error.kind === 'size') {
    return new ChainLinkError('rate_limit', 'Anfrage zu gross für das Modell — bitte kürzen'); // i18n-ok
  }
  if (error.kind === 'capacity') {
    return new ChainLinkError('rate_limit', 'Rate-Limit erreicht — kurz warten'); // i18n-ok
  }

  // Two shapes, one meaning to a user. `no response within Nms` is OUR deadline
  // firing (ai-kit abandons the link and says so); `abort` is the other side or
  // the runtime cutting the connection. Reporting the second as 'unknown' would
  // send a Betreuer hunting for a configuration problem behind what is simply a
  // call that did not come back.
  if (/no response within|abort/i.test(error.message)) {
    return new ChainLinkError('timeout', `Zeitüberschreitung: ${error.message}`); // i18n-ok
  }
  if (/empty content/.test(error.message)) {
    return new ChainLinkError('parse', 'Leere Antwort'); // i18n-ok
  }

  return new ChainLinkError('unknown', error.message);
}

async function callOllama(
  opts: CallOptions,
  cfg: ProviderRuntimeConfig,
): Promise<ProviderResult | ProviderError> {
  if (!cfg.ollamaEnabled || !cfg.ollamaUrl) {
    return { provider: 'ollama', reason: 'no_key', message: 'Ollama ist deaktiviert' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), opts.timeoutMs || DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(`${cfg.ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: cfg.ollamaModel,
        prompt: `${opts.systemPrompt}\n\n${opts.userPrompt}`,
        stream: false,
        options: {
          temperature: opts.temperature ?? 0.3,
          num_predict: opts.maxTokens ?? 4096,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { provider: 'ollama', reason: 'unknown', message: `HTTP ${response.status}` };
    }

    let result: Record<string, unknown>;
    try {
      result = await response.json();
    } catch {
      return { provider: 'ollama', reason: 'parse', message: 'Ungültige JSON-Antwort von Ollama' };
    }

    const text = (result.response as string) || '';
    return { text, model: `ollama:${cfg.ollamaModel}`, provider: 'ollama' };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        provider: 'ollama',
        reason: 'timeout',
        message: `Zeitüberschreitung nach ${(opts.timeoutMs || DEFAULT_TIMEOUT_MS) / 1000}s`,
      };
    }
    return {
      provider: 'ollama',
      reason: 'network',
      message: 'Ollama nicht erreichbar (läuft der Service?)',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function isError(result: ProviderResult | ProviderError): result is ProviderError {
  return 'reason' in result;
}

// =============================================================================
// PUBLIC API
// =============================================================================

/** ai-kit env-var prefix for this app's text chain (see ai-kit's `withEnvPrefix`). */
const AI_KIT_CHAIN_PREFIX = 'EVIG';

/**
 * An `Env` for `usableChain` that reflects the DB-resolved config, not raw
 * `process.env` — a provider disabled or re-keyed in `/admin/hirn` must drop
 * out of (or change) the chain without a redeploy, same as before this
 * migration. Everything else (e.g. an `EVIG_GROQ_MODELS` override) still
 * comes through from `process.env`.
 */
function buildChainEnv(cfg: ProviderRuntimeConfig): Record<string, string | undefined> {
  return {
    ...process.env,
    GROQ_API_KEY: cfg.groqEnabled ? cfg.groqApiKey || undefined : undefined,
    OPENROUTER_API_KEY: cfg.openRouterEnabled ? cfg.openRouterApiKey || undefined : undefined,
  };
}

/**
 * ONE link per vendor. `freeChain` lists several free models per provider,
 * but a second model at the SAME vendor draws on the same org-wide daily
 * budget — so trying it first just spends latency on a near-certain repeat
 * failure. Matches the pattern already in surf-your-life's `lib/domain/llm.ts`
 * and aoz-housing's `src/lib/ai/provider.ts`.
 */
function oneLinkPerVendor(links: Link[]): Link[] {
  const seen = new Set<string>();
  return links.filter((link) => {
    if (seen.has(link.provider.id)) return false;
    seen.add(link.provider.id);
    return true;
  });
}

/**
 * Missing or disabled cloud vendors, as the failure list reports them.
 * `usableChain` drops them silently; the admin still has to see why.
 */
function unconfiguredProviders(cfg: ProviderRuntimeConfig): ProviderError[] {
  const out: ProviderError[] = [];
  if (!cfg.groqEnabled) {
    out.push({ provider: 'groq', reason: 'no_key', message: 'Groq ist deaktiviert' });
  } else if (!cfg.groqApiKey) {
    out.push({ provider: 'groq', reason: 'no_key', message: 'GROQ_API_KEY nicht konfiguriert' });
  }
  if (!cfg.openRouterEnabled) {
    out.push({ provider: 'openrouter', reason: 'no_key', message: 'OpenRouter ist deaktiviert' });
  } else if (!cfg.openRouterApiKey) {
    out.push({
      provider: 'openrouter',
      reason: 'no_key',
      message: 'OPENROUTER_API_KEY nicht konfiguriert',
    });
  }
  return out;
}

/**
 * One pass through ai-kit's free chain. Every link that fails is appended to
 * `failedProviders` (German reason, see `chainLinkErrorFrom`); `null` means
 * the chain had nothing left and the caller may still try Ollama.
 *
 * `links` is already filtered by the caller: the text path takes one link per
 * vendor, the vision path first keeps only the links that can see.
 */
async function runChain(
  links: Link[],
  chainEnv: Record<string, string | undefined>,
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number; timeoutMs?: number },
  failedProviders: ProviderError[],
): Promise<ProviderResult | null> {
  if (links.length === 0) return null;
  try {
    const completion = await complete({
      chain: links,
      env: chainEnv,
      messages,
      temperature: opts.temperature ?? 0.3,
      // Headroom for reasoning models (they think before the JSON); too low a
      // ceiling truncates the answer before the block the caller parses.
      maxTokens: opts.maxTokens ?? 4096,
      // Per LINK. A shared deadline is spent by the first vendor and leaves
      // the rest already expired, turning "one vendor is slow" into "every
      // vendor failed".
      timeoutMs: opts.timeoutMs || DEFAULT_TIMEOUT_MS,
      // OpenRouter ranks apps by these. Harmless at Groq, which ignores
      // unknown headers, and losing them would take evig off that list with
      // no error anywhere.
      extraHeaders: { 'HTTP-Referer': APP_URL, 'X-Title': ORG.name },
      onLinkFailure: (link, error) => {
        const mapped = chainLinkErrorFrom(error, link.provider.id);
        failedProviders.push({
          provider: link.provider.id as ProviderName,
          reason: mapped.reason,
          message: mapped.message,
        });
        logger.warn(`AI provider ${link.provider.id} failed`, {
          model: link.model,
          reason: mapped.reason,
          message: mapped.message,
        });
      },
    });
    return {
      text: completion.text,
      model: `${completion.link.provider.id}:${completion.link.model}`,
      provider: completion.link.provider.id as ProviderName,
    };
  } catch (error) {
    // Every link failed (each already recorded via onLinkFailure). Anything
    // else is a bug, not a vendor outage, and must not be dressed up as one.
    if (error instanceof ChainExhaustedError) return null;
    throw error;
  }
}

/** The free chain as this app's admin settings allow it right now. */
function configuredChain(cfg: ProviderRuntimeConfig): {
  links: Link[];
  chainEnv: Record<string, string | undefined>;
} {
  const chainEnv = buildChainEnv(cfg);
  return { links: usableChain(freeChain(AI_KIT_CHAIN_PREFIX), chainEnv), chainEnv };
}

function succeeded(
  result: ProviderResult,
  failedProviders: ProviderError[],
  label: string,
): CallResult {
  if (failedProviders.length > 0) {
    logger.info(`${label} fallback to ${result.provider}`, {
      failedProviders: failedProviders.map((p) => `${p.provider}:${p.reason}`),
    });
  }
  recordAIToolsSuccess();
  return { ...result, failedProviders };
}

/**
 * Call AI providers in cascade: Groq → OpenRouter (via ai-kit's maintained
 * `freeChain`) → Ollama (local, not part of ai-kit — see module header).
 * Returns the first successful response with info about which providers failed.
 */
export async function callWithFallback(opts: CallOptions): Promise<CallResult | null> {
  const cfg = await loadProviderRuntimeConfig();
  const { links, chainEnv } = configuredChain(cfg);
  const failedProviders = unconfiguredProviders(cfg);

  const cloud = await runChain(
    oneLinkPerVendor(links),
    chainEnv,
    [
      { role: 'system', content: opts.systemPrompt },
      { role: 'user', content: opts.userPrompt },
    ],
    opts,
    failedProviders,
  );
  if (cloud) return succeeded(cloud, failedProviders, 'AI');

  const ollamaResult = await callOllama(opts, cfg);
  if (!isError(ollamaResult)) return succeeded(ollamaResult, failedProviders, 'AI');
  failedProviders.push(ollamaResult);
  logger.warn(`AI provider ${ollamaResult.provider} failed`, {
    reason: ollamaResult.reason,
    message: ollamaResult.message,
  });

  logger.error('All AI providers failed', {
    failures: failedProviders.map((p) => ({
      provider: p.provider,
      reason: p.reason,
      message: p.message,
    })),
  });

  recordAIToolsFailure(buildFailureMessage(failedProviders));
  return null;
}

export interface VisionCallOptions {
  prompt: string;
  /** Full data URL: `data:image/jpeg;base64,...` */
  imageDataUrl: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

/** Ollama vision (local dev only — /api/generate with images). */
async function callOllamaVision(
  cfg: ProviderRuntimeConfig,
  opts: VisionCallOptions,
): Promise<ProviderResult | ProviderError> {
  const model = process.env.OLLAMA_VISION_MODEL || 'llama3.2-vision';
  const base64 = opts.imageDataUrl.replace(/^data:image\/\w+;base64,/, '');
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), opts.timeoutMs || DEFAULT_TIMEOUT_MS);
  try {
    const response = await fetch(`${cfg.ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: opts.prompt,
        images: [base64],
        stream: false,
        options: { temperature: opts.temperature ?? 0.3 },
      }),
      signal: controller.signal,
    });
    if (!response.ok)
      return { provider: 'ollama', reason: 'unknown', message: `HTTP ${response.status}` };
    const result = (await response.json().catch(() => null)) as { response?: string } | null;
    const text = result?.response || '';
    if (!text) return { provider: 'ollama', reason: 'parse', message: 'Leere Antwort' };
    return { text, model: `ollama:${model}`, provider: 'ollama' };
  } catch {
    return { provider: 'ollama', reason: 'network', message: 'Ollama nicht erreichbar' };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Vision cascade: the sighted links of ai-kit's free chain (one per vendor) →
 * Ollama (local dev). Photo analysis on prod, where Ollama isn't deployed.
 *
 * `seeingLinks` BEFORE `oneLinkPerVendor`, never after: a vendor's first link
 * is usually a text model, and keeping only that one would hand the picture to
 * a model declared blind (ai-kit skips it) and drop the vendor's sighted model
 * with it.
 */
export async function callVisionWithFallback(opts: VisionCallOptions): Promise<CallResult | null> {
  const cfg = await loadProviderRuntimeConfig();
  const { links, chainEnv } = configuredChain(cfg);
  const failed: ProviderError[] = [];

  const cloud = await runChain(
    oneLinkPerVendor(seeingLinks(links)),
    chainEnv,
    [
      {
        role: 'user',
        content: [
          { type: 'text', text: opts.prompt },
          { type: 'image_url', image_url: { url: opts.imageDataUrl } },
        ],
      },
    ],
    opts,
    failed,
  );
  if (cloud) return succeeded(cloud, failed, 'Vision');

  if (cfg.ollamaEnabled && cfg.ollamaUrl) {
    const local = await callOllamaVision(cfg, opts);
    if (!isError(local)) return succeeded(local, failed, 'Vision');
    failed.push(local);
    logger.warn(`Vision provider ${local.provider} failed`, {
      reason: local.reason,
      message: local.message,
    });
  }

  logger.error('All vision providers failed', {
    failures: failed.map((p) => ({ provider: p.provider, reason: p.reason })),
  });
  recordAIToolsFailure(buildFailureMessage(failed));
  return null;
}

/**
 * Extract JSON from AI response text using a regex pattern.
 */
export function extractJson(text: string, pattern: RegExp): unknown | null {
  const match = text.match(pattern);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

/**
 * Build a human-readable error message from failed providers.
 */
export function buildFailureMessage(failedProviders: ProviderError[]): string {
  if (failedProviders.length === 0) {
    return 'KI-Service nicht verfügbar.';
  }

  const authFailed = failedProviders.some((p) => p.reason === 'auth');
  if (authFailed) {
    return 'KI-Service: API-Schlüssel ungültig oder abgelaufen. Bitte Administrator kontaktieren.';
  }

  const allNetwork = failedProviders.every((p) => p.reason === 'network' || p.reason === 'no_key');
  if (allNetwork) {
    return 'Kein KI-Service erreichbar. Bitte prüfe die Konfiguration.';
  }

  return 'KI-Verarbeitung fehlgeschlagen. Bitte später erneut versuchen.';
}
