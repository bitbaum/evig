/**
 * Hirn model cost — pure, no database.
 *
 * OpenRouter ids without `:free` are paid. Groq stays on its free tier.
 * A reader's own key is never paid by us (`byok`).
 */

import {
  freeChain,
  isPaidProvider,
  modelCost,
  modelCostAt,
  providerModels,
  type Link,
  type Provider,
} from '@bitbaum/ai-kit';
import { HIRN_OPENROUTER_FREE_MODEL } from '@/config/hirn/models';

/** Known billed families, even if an id were written without a slash. */
const KNOWN_PAID_MODEL = /(?:^|\/)(?:anthropic|openai\/gpt-(?!oss)|google\/gemini)/i;

export function isFreeRoutedModel(model: string): boolean {
  return modelCost(model) === 'free';
}

/**
 * Does this link spend OUR money? Own-key links never do. A routed OpenRouter
 * id without `:free` does. Groq ids are judged by vendor, not by suffix.
 */
export function isPaidHirnLink(link: Link): boolean {
  if (link.provider.byok) return false;
  if (isPaidProvider(link.provider)) return true;
  if (modelCostAt(link.provider, link.model) === 'paid') return true;
  if (link.provider.routed && KNOWN_PAID_MODEL.test(link.model) && !isFreeRoutedModel(link.model)) {
    return true;
  }
  return false;
}

/** Mark a provider paid when THIS model bills on our key. */
export function paidFlagForModel(
  provider: Pick<Provider, 'routed' | 'byok'>,
  model: string,
): boolean {
  if (provider.byok) return false;
  if (provider.routed) return !isFreeRoutedModel(model);
  return KNOWN_PAID_MODEL.test(model);
}

export function freeFallbackModel(providerId: string): string {
  if (providerId === 'openrouter') return HIRN_OPENROUTER_FREE_MODEL;
  const provider = freeChain('EVIG').find((entry) => entry.id === providerId);
  return provider ? (providerModels(provider)[0] ?? '') : '';
}

/**
 * Non-payers keep free links and own-key links. A paid link on our key is
 * replaced with that vendor's free default so a stored paid admin setting
 * cannot bill them.
 */
export function restrictChainForCaller(chain: Link[], paying: boolean): Link[] {
  if (paying) return chain;

  const kept: Link[] = [];
  const seen = new Set<string>();

  const push = (link: Link) => {
    const id = `${link.provider.id}/${link.model}/${link.provider.byok ? 'byok' : 'org'}`;
    if (seen.has(id)) return;
    seen.add(id);
    kept.push(link);
  };

  for (const link of chain) {
    if (!isPaidHirnLink(link)) {
      push(link);
      continue;
    }

    const freeModel = freeFallbackModel(link.provider.id);
    if (!freeModel || freeModel === link.model) continue;

    const fallback: Link = {
      provider: {
        ...link.provider,
        paid: paidFlagForModel(link.provider, freeModel),
        models: [freeModel],
      },
      model: freeModel,
    };
    if (!isPaidHirnLink(fallback)) push(fallback);
  }

  return kept;
}
