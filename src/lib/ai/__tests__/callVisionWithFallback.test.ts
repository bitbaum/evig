/**
 * Tests for callVisionWithFallback in lib/ai/providers.ts.
 *
 * The photo path used to pin its own Groq and OpenRouter vision ids and call
 * them with a hand-rolled fetch. The Groq id (`qwen/qwen3.6-27b`) left the
 * catalogue on 2026-09-25, so every product photo spent its first attempt on a
 * 404. It now routes through ai-kit's free chain, which knows which models can
 * see. These tests lock that routing:
 *
 *   - a picture never goes to a link ai-kit declares blind (Groq's, today)
 *   - it goes to the vendor's SIGHTED model, not the vendor's first model
 *   - the image travels as an `image_url` part, next to the prompt
 *   - a failing cloud link falls through to Ollama vision
 *   - all failing returns null with every failure recorded
 */

vi.mock('@/db', () => ({
  db: {
    selectDistinctOn: vi.fn(() => {
      const resolved = Promise.resolve([]);
      const chain: Record<string, unknown> = {};
      chain.from = vi.fn().mockReturnValue(chain);
      chain.where = vi.fn().mockReturnValue(chain);
      chain.orderBy = vi.fn().mockReturnValue(chain);
      chain.then = resolved.then.bind(resolved);
      chain.catch = resolved.catch.bind(resolved);
      chain.finally = resolved.finally.bind(resolved);
      return chain;
    }),
  },
}));

vi.mock('@/db/schema', () => ({
  hirnProviderSettings: {
    provider: 'hp_p',
    isEnabled: 'hp_ie',
    isDefault: 'hp_id',
    settings: 'hp_s',
    scope: 'hp_sc',
    updatedAt: 'hp_ua',
  },
}));

vi.mock('drizzle-orm', () => ({
  eq: vi.fn().mockReturnValue({}),
  desc: vi.fn().mockReturnValue({}),
}));

vi.mock('@/config/urls', () => ({
  OLLAMA_URL: 'http://ollama.test:11434',
  APP_URL: 'http://localhost:3000',
}));

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import type { Mock } from 'vitest';
import { linkSeesImages, usableChain, freeChain } from '@bitbaum/ai-kit';
import { callVisionWithFallback, __resetProviderCache } from '../providers';

function okResponse(text: string) {
  return Promise.resolve(
    new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }),
  );
}

function errorResponse(status: number, body = `HTTP error ${status}`) {
  return Promise.resolve(new Response(body, { status }));
}

function ollamaOkResponse(text: string) {
  return Promise.resolve(
    new Response(JSON.stringify({ response: text }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }),
  );
}

const IMAGE = 'data:image/jpeg;base64,AAAA';
const opts = { prompt: 'Was ist auf dem Bild?', imageDataUrl: IMAGE };

/** Every request the code under test made: URL plus parsed JSON body. */
function requests(): Array<{ url: string; body: Record<string, unknown> }> {
  return (global.fetch as Mock).mock.calls.map(([url, init]) => ({
    url: String(url),
    body: JSON.parse(String((init as RequestInit).body)),
  }));
}

let originalFetch: typeof global.fetch;

beforeAll(() => {
  originalFetch = global.fetch;
});

afterAll(() => {
  global.fetch = originalFetch;
});

beforeEach(() => {
  vi.clearAllMocks();
  __resetProviderCache();
  process.env.GROQ_API_KEY = 'groq-test-key';
  process.env.OPENROUTER_API_KEY = 'or-test-key';
  global.fetch = vi.fn();
});

afterEach(() => {
  delete process.env.GROQ_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
});

describe('callVisionWithFallback — routing', () => {
  it('sends the picture only to links that can see it', async () => {
    (global.fetch as Mock).mockImplementation(() => okResponse('{"produktname":"Stuhl"}'));

    const result = await callVisionWithFallback(opts);

    expect(result).not.toBeNull();
    const env = { GROQ_API_KEY: 'k', OPENROUTER_API_KEY: 'k' };
    const blind = usableChain(freeChain('EVIG'), env)
      .filter((link) => linkSeesImages(link) === 'no')
      .map((link) => link.model);
    for (const { body } of requests()) {
      expect(blind).not.toContain(body.model);
    }
  });

  it("uses the vendor's sighted model, not its first model", async () => {
    (global.fetch as Mock).mockImplementation(() => okResponse('{"produktname":"Stuhl"}'));

    const result = await callVisionWithFallback(opts);

    const [first] = requests();
    expect(first).toBeDefined();
    const link = usableChain(freeChain('EVIG'), {
      GROQ_API_KEY: 'k',
      OPENROUTER_API_KEY: 'k',
    }).find((l) => l.model === first.body.model);
    expect(link).toBeDefined();
    expect(linkSeesImages(link!)).not.toBe('no');
    expect(result!.model).toBe(`${link!.provider.id}:${link!.model}`);
  });

  it('carries the image as an image_url part next to the prompt', async () => {
    (global.fetch as Mock).mockImplementation(() => okResponse('ok'));

    await callVisionWithFallback(opts);

    const [first] = requests();
    const messages = first.body.messages as Array<{ role: string; content: unknown }>;
    expect(messages).toEqual([
      {
        role: 'user',
        content: [
          { type: 'text', text: opts.prompt },
          { type: 'image_url', image_url: { url: IMAGE } },
        ],
      },
    ]);
  });

  it('never asks for the Groq vision id that left the catalogue', async () => {
    (global.fetch as Mock).mockImplementation(() => okResponse('ok'));

    await callVisionWithFallback(opts);

    expect(requests().map((r) => r.body.model)).not.toContain('qwen/qwen3.6-27b');
  });
});

describe('callVisionWithFallback — fallback', () => {
  it('falls through to Ollama vision when the cloud links fail', async () => {
    (global.fetch as Mock).mockImplementation((url: string) =>
      String(url).startsWith('http://ollama.test')
        ? ollamaOkResponse('{"produktname":"Lampe"}')
        : errorResponse(401),
    );

    const result = await callVisionWithFallback(opts);

    expect(result).not.toBeNull();
    expect(result!.provider).toBe('ollama');
    expect(result!.failedProviders.length).toBeGreaterThan(0);
    expect(result!.failedProviders.every((p) => p.reason === 'auth')).toBe(true);
    const ollama = requests().find((r) => r.url.startsWith('http://ollama.test'));
    expect(ollama!.body.images).toEqual(['AAAA']);
  });

  it('goes straight to Ollama when no cloud key is configured', async () => {
    delete process.env.GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    (global.fetch as Mock).mockImplementation(() => ollamaOkResponse('ok'));

    const result = await callVisionWithFallback(opts);

    expect(result!.provider).toBe('ollama');
    expect(requests().every((r) => r.url.startsWith('http://ollama.test'))).toBe(true);
  });

  it('returns null when every link and Ollama fail', async () => {
    (global.fetch as Mock).mockImplementation(() => errorResponse(500));

    const result = await callVisionWithFallback(opts);

    expect(result).toBeNull();
  });
});
