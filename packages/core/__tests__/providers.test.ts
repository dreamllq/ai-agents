import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { createProvider, type ProviderConfig } from '../src/providers/index.js';
import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOpenAI } from '@langchain/openai';
import { ValidationError } from '../src/errors.js';

describe('Provider Factory', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('Anthropic Provider', () => {
    test('creates ChatAnthropic instance with valid config', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
      };

      const llm = createProvider(config);

      expect(llm).toBeInstanceOf(ChatAnthropic);
    });

    test('uses default model when not specified', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
      };

      const llm = createProvider(config);
      expect((llm as ChatAnthropic).model).toBe('claude-sonnet-4-5-20250929');
    });

    test('uses custom model when specified', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
        model: 'claude-haiku-4-5-20251001',
      };

      const llm = createProvider(config);
      expect((llm as ChatAnthropic).model).toBe('claude-haiku-4-5-20251001');
    });

    test('uses default temperature (0) when not specified', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
      };

      const llm = createProvider(config);
      expect((llm as ChatAnthropic).temperature).toBe(0);
    });

    test('uses custom temperature when specified', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
        temperature: 0.7,
      };

      const llm = createProvider(config);
      expect((llm as ChatAnthropic).temperature).toBe(0.7);
    });

    test('uses custom maxTokens when specified', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
        maxTokens: 4096,
      };

      const llm = createProvider(config);
      expect((llm as ChatAnthropic).maxTokens).toBe(4096);
    });

    test('creates instance with custom maxRetries config', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-123',
        maxRetries: 5,
      };

      const llm = createProvider(config);
      expect(llm).toBeInstanceOf(ChatAnthropic);
    });
  });

  describe('OpenAI Provider', () => {
    test('creates ChatOpenAI instance with valid config', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
      };

      const llm = createProvider(config);

      expect(llm).toBeInstanceOf(ChatOpenAI);
    });

    test('uses default model when not specified', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
      };

      const llm = createProvider(config);
      expect((llm as ChatOpenAI).model).toBe('gpt-4.1');
    });

    test('uses custom model when specified', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
        model: 'gpt-4-turbo',
      };

      const llm = createProvider(config);
      expect((llm as ChatOpenAI).model).toBe('gpt-4-turbo');
    });

    test('uses default temperature (0) when not specified', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
      };

      const llm = createProvider(config);
      expect((llm as ChatOpenAI).temperature).toBe(0);
    });

    test('uses custom temperature when specified', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
        temperature: 0.5,
      };

      const llm = createProvider(config);
      expect((llm as ChatOpenAI).temperature).toBe(0.5);
    });

    test('uses custom maxTokens when specified', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
        maxTokens: 2048,
      };

      const llm = createProvider(config);
      expect((llm as ChatOpenAI).maxTokens).toBe(2048);
    });

    test('creates instance with custom maxRetries config', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-456',
        maxRetries: 3,
      };

      const llm = createProvider(config);
      expect(llm).toBeInstanceOf(ChatOpenAI);
    });
  });

  describe('Error Handling', () => {
    test('throws ValidationError for missing API key', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: undefined,
      };

      expect(() => createProvider(config)).toThrow(ValidationError);
      expect(() => createProvider(config)).toThrow('ANTHROPIC_API_KEY is required');
    });

    test('throws ValidationError for missing OpenAI API key', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: undefined,
      };

      expect(() => createProvider(config)).toThrow(ValidationError);
      expect(() => createProvider(config)).toThrow('OPENAI_API_KEY is required');
    });

    test('throws ValidationError for empty API key', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: '',
      };

      expect(() => createProvider(config)).toThrow(ValidationError);
      expect(() => createProvider(config)).toThrow('ANTHROPIC_API_KEY is required');
    });

    test('throws ValidationError for unsupported provider', () => {
      const config = {
        provider: 'unsupported' as any,
        apiKey: 'test-key',
      };

      expect(() => createProvider(config)).toThrow(ValidationError);
      expect(() => createProvider(config)).toThrow(
        'Unsupported provider: unsupported. Supported providers: anthropic, openai'
      );
    });
  });

  describe('Full Configuration', () => {
    test('creates Anthropic with all custom options', () => {
      const config: ProviderConfig = {
        provider: 'anthropic',
        apiKey: 'test-anthropic-key-full',
        model: 'claude-opus-4-20250514',
        temperature: 0.3,
        maxTokens: 8192,
        maxRetries: 10,
      };

      const llm = createProvider(config) as ChatAnthropic;

      expect(llm).toBeInstanceOf(ChatAnthropic);
      expect(llm.model).toBe('claude-opus-4-20250514');
      expect(llm.temperature).toBe(0.3);
      expect(llm.maxTokens).toBe(8192);
    });

    test('creates OpenAI with all custom options', () => {
      const config: ProviderConfig = {
        provider: 'openai',
        apiKey: 'test-openai-key-full',
        model: 'gpt-4o',
        temperature: 0.9,
        maxTokens: 16384,
        maxRetries: 5,
      };

      const llm = createProvider(config) as ChatOpenAI;

      expect(llm).toBeInstanceOf(ChatOpenAI);
      expect(llm.model).toBe('gpt-4o');
      expect(llm.temperature).toBe(0.9);
      expect(llm.maxTokens).toBe(16384);
    });
  });
});
