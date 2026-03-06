import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOpenAI } from '@langchain/openai';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ValidationError } from '../errors.js';

export type ProviderType = 'anthropic' | 'openai';

export interface ProviderConfig {
  provider: ProviderType;
  apiKey?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  maxRetries?: number;
}

const DEFAULT_MODELS: Record<ProviderType, string> = {
  anthropic: 'claude-sonnet-4-5-20250929',
  openai: 'gpt-4.1',
};

const DEFAULT_TEMPERATURE = 0;
const DEFAULT_MAX_RETRIES = 2;

export function createProvider(config: ProviderConfig): BaseChatModel {
  const { provider, apiKey, model, temperature, maxTokens, maxRetries } = config;

  if (!apiKey) {
    throw new ValidationError(`${provider.toUpperCase()}_API_KEY is required`);
  }

  const resolvedModel = model || DEFAULT_MODELS[provider];
  const resolvedTemperature = temperature ?? DEFAULT_TEMPERATURE;
  const resolvedMaxRetries = maxRetries ?? DEFAULT_MAX_RETRIES;

  switch (provider) {
    case 'anthropic':
      return new ChatAnthropic({
        model: resolvedModel,
        anthropicApiKey: apiKey,
        temperature: resolvedTemperature,
        maxTokens: maxTokens,
        maxRetries: resolvedMaxRetries,
      });

    case 'openai':
      return new ChatOpenAI({
        model: resolvedModel,
        apiKey: apiKey,
        temperature: resolvedTemperature,
        maxTokens: maxTokens,
        maxRetries: resolvedMaxRetries,
      });

    default:
      throw new ValidationError(
        `Unsupported provider: ${provider}. Supported providers: anthropic, openai`
      );
  }
}
