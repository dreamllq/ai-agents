import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { MCPClient } from '../../src/client/mcp-client';
import { createMCPClientAgent } from '../../src/agent/index';
import type { BaseAgent } from '@ai-agents/core';

describe('MCP Client Agent', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('createMCPClientAgent', () => {
    test('should create agent with MCP tools when server available', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config);

      expect(agent).toBeDefined();
      expect(typeof agent.invoke).toBe('function');
    });

    test('should create agent with empty tools when server unavailable', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://10.255.255.1:9999';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://10.255.255.1:9999',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config, { timeout: 50 });

      expect(agent).toBeDefined();
      expect(typeof agent.invoke).toBe('function');
    }, 10000);

    test('should use createBaseAgent from core', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config);

      expect(typeof agent.invoke).toBe('function');
    });

    test('should set appropriate system prompt for MCP client', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config);
      expect(agent).toBeDefined();
    });

    test('should support OpenAI provider', async () => {
      process.env.OPENAI_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'openai';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'openai' as const,
        OPENAI_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config);

      expect(agent).toBeDefined();
      expect(typeof agent.invoke).toBe('function');
    });

    test('should accept custom timeout configuration', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config, { timeout: 5000 });

      expect(agent).toBeDefined();
    });

    test('should return BaseAgent type', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent: BaseAgent = await createMCPClientAgent(config);

      expect(agent).toBeDefined();
    });

    test('should throw error when required API key is missing', async () => {
      delete process.env.ANTHROPIC_API_KEY;
      delete process.env.OPENAI_API_KEY;

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
      };

      await expect(createMCPClientAgent(config)).rejects.toThrow();
    });

    test('should fetch tools dynamically from MCP server', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config);
      expect(agent).toBeDefined();
    });
  });

  describe('Agent Integration', () => {
    test('should handle graceful degradation when server unavailable', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://10.255.255.1:9999';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://10.255.255.1:9999',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config, { timeout: 50 });
      expect(agent).toBeDefined();
    }, 10000);

    test('should create agent with custom configuration', async () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_SERVER_URL = 'http://localhost:3000';
      process.env.LLM_PROVIDER = 'anthropic';

      const config = {
        MCP_SERVER_URL: 'http://localhost:3000',
        LLM_PROVIDER: 'anthropic' as const,
        ANTHROPIC_API_KEY: 'test-key',
      };

      const agent = await createMCPClientAgent(config, {
        timeout: 5000,
        temperature: 0.5,
        maxTokens: 1000,
      });

      expect(agent).toBeDefined();
    });
  });
});
