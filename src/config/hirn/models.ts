/**
 * Hirn chat model defaults — SSOT.
 *
 * OpenRouter routed ids bill unless they carry the `:free` suffix (or are the
 * `openrouter/free` auto-router). The previous seed,
 * `meta-llama/llama-3.3-70b-instruct`, reads as a community model and is paid
 * (OpenRouter catalogue, checked 2026-12-23: prompt 0.00000059 / completion
 * 0.00000079).
 *
 * Default picked 2026-12-23 from the live OpenRouter catalogue: listed,
 * pricing.prompt = 0, pricing.completion = 0, 1M context, text chat.
 * Free catalogues rot. When this id dies, replace it with another `:free` one
 * — never by dropping the suffix.
 */
export const HIRN_OPENROUTER_FREE_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b:free';

export const HIRN_OPENROUTER_FREE_DESCRIPTION =
  'Free OpenRouter routing (:free). Non-payers never leave this tier on our key.';
