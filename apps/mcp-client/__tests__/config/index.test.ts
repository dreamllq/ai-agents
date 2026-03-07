import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import {
  loadMCPClientConfig,
  MCPClientConfigSchema,
  type MCPClientConfig,
} from '../../src/config/index.js';

describe('MCPClientConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.MCP_SERVER_URL;
    delete process.env.LLM_PROVIDER;
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.OPENAI_API_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('default values', () => {
    test('should use default MCP_SERVER_URL when not set', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      const config = loadMCPClientConfig();
      expect(config.MCP_SERVER_URL).toBe('http://localhost:3000');
    });

    test('should use default LLM_PROVIDER when not set', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      const config = loadMCPClientConfig();
      expect(config.LLM_PROVIDER).toBe('anthropic');
    });
  });

  describe('environment variable loading', () => {
    test('should load MCP_SERVER_URL from environment', () => {
      process.env.MCP_SERVER_URL = 'http://custom-server:4000';
      process.env.ANTHROPIC_API_KEY = 'test-key';
      const config = loadMCPClientConfig();
      expect(config.MCP_SERVER_URL).toBe('http://custom-server:4000');
    });

    test('should load LLM_PROVIDER from environment', () => {
      process.env.LLM_PROVIDER = 'openai';
      process.env.OPENAI_API_KEY = 'test-key';
      const config = loadMCPClientConfig();
      expect(config.LLM_PROVIDER).toBe('openai');
    });

    test('should load ANTHROPIC_API_KEY from environment', () => {
      process.env.ANTHROPIC_API_KEY = 'sk-ant-test123';
      const config = loadMCPClientConfig();
      expect(config.ANTHROPIC_API_KEY).toBe('sk-ant-test123');
    });

    test('should load OPENAI_API_KEY from environment', () => {
      process.env.LLM_PROVIDER = 'openai';
      process.env.OPENAI_API_KEY = 'sk-openai-test123';
      const config = loadMCPClientConfig();
      expect(config.OPENAI_API_KEY).toBe('sk-openai-test123');
    });
  });

  describe('validation', () => {
    test('should throw error when ANTHROPIC_API_KEY is missing for anthropic provider', () => {
      expect(() => loadMCPClientConfig()).toThrow('API key is required for the selected provider');
    });

    test('should throw error when OPENAI_API_KEY is missing for openai provider', () => {
      process.env.LLM_PROVIDER = 'openai';
      expect(() => loadMCPClientConfig()).toThrow('API key is required for the selected provider');
    });

    test('should not throw when ANTHROPIC_API_KEY is provided for anthropic provider', () => {
      process.env.ANTHROPIC_API_KEY = 'sk-ant-test123';
      expect(() => loadMCPClientConfig()).not.toThrow();
    });

    test('should not throw when OPENAI_API_KEY is provided for openai provider', () => {
      process.env.LLM_PROVIDER = 'openai';
      process.env.OPENAI_API_KEY = 'sk-openai-test123';
      expect(() => loadMCPClientConfig()).not.toThrow();
    });

    test('should validate MCP_SERVER_URL is a valid URL', () => {
      process.env.MCP_SERVER_URL = 'not-a-url';
      process.env.ANTHROPIC_API_KEY = 'test-key';
      expect(() => loadMCPClientConfig()).toThrow();
    });

    test('should validate LLM_PROVIDER is either anthropic or openai', () => {
      process.env.LLM_PROVIDER = 'invalid-provider';
      process.env.ANTHROPIC_API_KEY = 'test-key';
      expect(() => loadMCPClientConfig()).toThrow();
    });
  });

  describe('Zod schema', () => {
    test('should parse valid config with defaults', () => {
      const result = MCPClientConfigSchema.safeParse({
        ANTHROPIC_API_KEY: 'test-key',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.MCP_SERVER_URL).toBe('http://localhost:3000');
        expect(result.data.LLM_PROVIDER).toBe('anthropic');
      }
    });

    test('should fail validation for invalid provider', () => {
      const result = MCPClientConfigSchema.safeParse({
        LLM_PROVIDER: 'invalid',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('type export', () => {
    test('should export MCPClientConfig type', () => {
      const config: MCPClientConfig = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic',
        ANTHROPIC_API_KEY: 'test-key',
      };
      expect(config.MCP_SERVER_URL).toBe('http://localhost:3000');
    });
  });
});
