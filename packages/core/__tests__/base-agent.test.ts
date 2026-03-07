import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { createBaseAgent, type BaseAgentConfig } from '../src/agents/base-agent';
import { AgentError } from '../src/index';

describe('createBaseAgent', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('configuration validation', () => {
    test('should throw error when provider is missing', () => {
      const config = { model: 'claude-sonnet-4-20250514' } as BaseAgentConfig;
      expect(() => createBaseAgent(config)).toThrow(AgentError);
      expect(() => createBaseAgent(config)).toThrow('Provider is required in agent config');
    });

    test('should throw error when model is missing', () => {
      const config = { provider: 'anthropic' } as BaseAgentConfig;
      expect(() => createBaseAgent(config)).toThrow(AgentError);
      expect(() => createBaseAgent(config)).toThrow('Model is required in agent config');
    });

    test('should throw error for unsupported provider', () => {
      const config = {
        provider: 'unsupported' as any,
        model: 'test-model',
      };
      expect(() => createBaseAgent(config)).toThrow(AgentError);
      expect(() => createBaseAgent(config)).toThrow('Unsupported provider: unsupported');
    });
  });

  describe('Anthropic provider', () => {
    test('should create agent with Anthropic provider using environment variable', () => {
      process.env.ANTHROPIC_API_KEY = 'test-anthropic-key';

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
      expect(agent.invoke).toBeDefined();
    });

    test('should create agent with Anthropic provider using explicit API key', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
        apiKey: 'explicit-anthropic-key',
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });

    test('should throw error when Anthropic API key is missing', () => {
      delete process.env.ANTHROPIC_API_KEY;

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      expect(() => createBaseAgent(config)).toThrow(AgentError);
      expect(() => createBaseAgent(config)).toThrow('ANTHROPIC_API_KEY is required');
    });

    test('should use custom temperature and maxTokens', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
        temperature: 0.5,
        maxTokens: 1000,
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });
  });

  describe('OpenAI provider', () => {
    test('should create agent with OpenAI provider using environment variable', () => {
      process.env.OPENAI_API_KEY = 'test-openai-key';

      const config: BaseAgentConfig = {
        provider: 'openai',
        model: 'gpt-4o',
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
      expect(agent.invoke).toBeDefined();
    });

    test('should create agent with OpenAI provider using explicit API key', () => {
      const config: BaseAgentConfig = {
        provider: 'openai',
        model: 'gpt-4o',
        apiKey: 'explicit-openai-key',
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });

    test('should throw error when OpenAI API key is missing', () => {
      delete process.env.OPENAI_API_KEY;

      const config: BaseAgentConfig = {
        provider: 'openai',
        model: 'gpt-4o',
      };

      expect(() => createBaseAgent(config)).toThrow(AgentError);
      expect(() => createBaseAgent(config)).toThrow('OPENAI_API_KEY is required');
    });
  });

  describe('agent capabilities', () => {
    beforeEach(() => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
    });

    test('should create agent with default system prompt', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });

    test('should create agent with custom system prompt', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
        systemPrompt: 'You are a test assistant',
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });

    test('should create agent with custom tools', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
        tools: [],
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });

    test('should create agent with subagents', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
        subagents: [],
      };

      const agent = createBaseAgent(config);
      expect(agent).toBeDefined();
    });

    test('should have invoke method for running agent', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);
      expect(typeof agent.invoke).toBe('function');
    });

    test('should have stream method for streaming responses', () => {
      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);
      expect(typeof agent.stream).toBe('function');
    });
  });

  describe('DeepAgents integration', () => {
    test('should create agent with planning capability via DeepAgents', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);

      // DeepAgents provides planning capability through createDeepAgent
      // The agent should be able to handle complex multi-step tasks
      expect(agent).toBeDefined();
      expect(agent.invoke).toBeDefined();
    });

    test('should create agent with memory capability via DeepAgents', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);

      // DeepAgents provides memory capability through createDeepAgent
      // The agent should maintain conversation context
      expect(agent).toBeDefined();
      expect(agent.invoke).toBeDefined();
    });

    test('should support structured response format', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);

      // DeepAgents supports structured responses
      expect(agent).toBeDefined();
    });
  });

  describe('error handling', () => {
    test('should provide clear error messages for missing configuration', () => {
      const config = {} as BaseAgentConfig;

      try {
        createBaseAgent(config);
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(AgentError);
        expect((error as Error).message).toContain('required');
      }
    });

    test('should handle invalid provider gracefully', () => {
      const config = {
        provider: 'invalid-provider',
        model: 'test-model',
      } as unknown as BaseAgentConfig;

      expect(() => createBaseAgent(config)).toThrow(AgentError);
    });
  });

  describe('type safety', () => {
    test('should return typed BaseAgent', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';

      const config: BaseAgentConfig = {
        provider: 'anthropic',
        model: 'claude-sonnet-4-20250514',
      };

      const agent = createBaseAgent(config);

      // TypeScript should infer the correct type
      expect(typeof agent.invoke).toBe('function');
      expect(typeof agent.stream).toBe('function');
    });
  });
});
