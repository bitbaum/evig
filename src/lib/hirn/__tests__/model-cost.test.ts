import { describe, expect, it } from 'vitest';
import {
  isFreeRoutedModel,
  isPaidHirnLink,
  paidFlagForModel,
  restrictChainForCaller,
} from '../model-cost';
import { HIRN_OPENROUTER_FREE_MODEL } from '@/config/hirn/models';
import type { Link } from '@bitbaum/ai-kit';

function openrouterLink(model: string, extra: Partial<Link['provider']> = {}): Link {
  return {
    model,
    provider: {
      id: 'openrouter',
      baseUrl: 'https://openrouter.ai/api/v1',
      keyEnv: 'OPENROUTER_API_KEY',
      models: [model],
      dailyTokens: 50_000,
      routed: true,
      ...extra,
    },
  };
}

describe('Hirn model cost', () => {
  it('treats OpenRouter ids without :free as paid', () => {
    expect(isFreeRoutedModel('meta-llama/llama-3.3-70b-instruct')).toBe(false);
    expect(paidFlagForModel({ routed: true }, 'meta-llama/llama-3.3-70b-instruct')).toBe(true);
    expect(isPaidHirnLink(openrouterLink('meta-llama/llama-3.3-70b-instruct'))).toBe(true);
  });

  it('treats :free ids and openrouter/free as free', () => {
    expect(isFreeRoutedModel(HIRN_OPENROUTER_FREE_MODEL)).toBe(true);
    expect(isFreeRoutedModel('openrouter/free')).toBe(true);
    expect(paidFlagForModel({ routed: true }, HIRN_OPENROUTER_FREE_MODEL)).toBe(false);
  });

  it('does not mark Groq ids paid just because they lack :free', () => {
    expect(paidFlagForModel({ routed: false }, 'openai/gpt-oss-120b')).toBe(false);
  });

  it('never marks an own-key link as paid by us', () => {
    expect(
      isPaidHirnLink(
        openrouterLink('meta-llama/llama-3.3-70b-instruct', { byok: true, paid: false }),
      ),
    ).toBe(false);
  });
});

describe('restrictChainForCaller', () => {
  const paid = openrouterLink('meta-llama/llama-3.3-70b-instruct', { paid: true });
  const free = openrouterLink(HIRN_OPENROUTER_FREE_MODEL, { paid: false });

  it('replaces a paid org-key link with the free default for non-payers', () => {
    const chain = restrictChainForCaller([paid], false);
    expect(chain.map((link) => link.model)).toEqual([HIRN_OPENROUTER_FREE_MODEL]);
    expect(chain.every((link) => !isPaidHirnLink(link))).toBe(true);
  });

  it('keeps paid links for paying subscribers', () => {
    expect(restrictChainForCaller([paid, free], true).map((link) => link.model)).toEqual([
      'meta-llama/llama-3.3-70b-instruct',
      HIRN_OPENROUTER_FREE_MODEL,
    ]);
  });

  it('keeps a paid model on the reader’s own key', () => {
    const byok = openrouterLink('meta-llama/llama-3.3-70b-instruct', { byok: true, paid: false });
    expect(restrictChainForCaller([byok], false)).toEqual([byok]);
  });
});
