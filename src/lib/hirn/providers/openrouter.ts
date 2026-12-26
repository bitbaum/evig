/**
 * OpenRouter Provider
 *
 * Pay-per-token access to many models including Claude, GPT, Llama, etc.
 * Uses OpenAI-compatible API format.
 */

import { completeProvider, sharedProvider } from './shared-chat';
import { APP_URL } from '@/config/urls';
import { HIRN_OPENROUTER_FREE_MODEL } from '@/config/hirn/models';
import { isFreeRoutedModel } from '../model-cost';
import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  EmbeddingOptions,
  EmbeddingResponse,
  ProviderConfig,
} from './types';

// The vendor's address has one home: the shared AI package.
const OPENROUTER_API_URL = sharedProvider('openrouter').baseUrl;
const configuredDefault = process.env.OPENROUTER_MODEL?.trim() || HIRN_OPENROUTER_FREE_MODEL;
const DEFAULT_MODEL = isFreeRoutedModel(configuredDefault)
  ? configuredDefault
  : HIRN_OPENROUTER_FREE_MODEL;
const AVAILABILITY_TIMEOUT_MS = 5_000;

export class OpenRouterProvider implements AIProvider {
  name = 'openrouter';
  private apiKey: string;
  private model: string;
  private ownKey: boolean;

  constructor(config: ProviderConfig = {}) {
    this.ownKey = Boolean(config.apiKey);
    this.apiKey = config.apiKey || process.env.OPENROUTER_API_KEY || '';
    const requested = config.model || DEFAULT_MODEL;
    // Our key never runs a paid OpenRouter id. An own key may.
    this.model =
      this.ownKey || isFreeRoutedModel(requested) ? requested : HIRN_OPENROUTER_FREE_MODEL;
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    if (!this.apiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    return completeProvider(this.name, this.model, this.apiKey, this.ownKey, options, {
      'HTTP-Referer': APP_URL,
      'X-Title': 'evig Hirn',
    });
  }

  async embed(_options: EmbeddingOptions): Promise<EmbeddingResponse> {
    // OpenRouter doesn't provide embeddings API
    throw new Error('OpenRouter does not support embeddings. Use Ollama for embeddings.');
  }

  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AVAILABILITY_TIMEOUT_MS);

    try {
      const response = await fetch(`${OPENROUTER_API_URL}/models`, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        signal: controller.signal,
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  getDefaultModel(): string {
    return DEFAULT_MODEL;
  }

  getDefaultEmbeddingModel(): string {
    return ''; // OpenRouter doesn't support embeddings
  }
}
