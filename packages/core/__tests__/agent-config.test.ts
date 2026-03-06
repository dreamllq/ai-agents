import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { loadAgentConfig, getWorkspacePath, getCommandWhitelist, FullAgentConfig } from '../src/config/agent-config.js';

describe('Agent Configuration Loader', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.AGENT_PROFILE;
    delete process.env.AGENT_MODEL;
    delete process.env.AGENT_SYSTEM_PROMPT;
    delete process.env.AGENT_TOOLS;
    delete process.env.AGENT_MEMORY_ENABLED;
    delete process.env.AGENT_MEMORY_MAX_TOKENS;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('loadAgentConfig', () => {
    test('config loads with defaults', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.WORKSPACE_PATH = '/tmp';
      process.env.MCP_PORT = '3000';

      const config = loadAgentConfig();

      expect(config.llmProvider).toBe('anthropic');
      expect(config.agent.model).toBe('claude-sonnet-4-5-20250929');
      expect(config.agent.systemPrompt).toBe('You are a code generation agent...');
      expect(config.agent.tools).toEqual([]);
      expect(config.agent.memory.enabled).toBe(true);
      expect(config.agent.memory.maxTokens).toBe(100000);
    });

    test('config validates required fields', () => {
      delete process.env.ANTHROPIC_API_KEY;
      delete process.env.OPENAI_API_KEY;

      expect(() => loadAgentConfig()).toThrow('ANTHROPIC_API_KEY is required when LLM_PROVIDER=anthropic');
    });

    test('invalid config fails with clear error', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_PORT = 'invalid';

      expect(() => loadAgentConfig()).toThrow('Invalid MCP_PORT');
    });

    test('config profiles work - development', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.AGENT_PROFILE = 'development';
      process.env.WORKSPACE_PATH = '/tmp';

      const config = loadAgentConfig();

      expect(config.agent.systemPrompt).toBe('You are a code generation agent in development mode...');
      expect(config.agent.memory.maxTokens).toBe(50000);
    });

    test('config profiles work - production', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.AGENT_PROFILE = 'production';
      process.env.WORKSPACE_PATH = '/tmp';

      const config = loadAgentConfig();

      expect(config.agent.systemPrompt).toBe('You are a code generation agent...');
      expect(config.agent.memory.maxTokens).toBe(100000);
    });

    test('invalid profile throws error', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.AGENT_PROFILE = 'invalid-profile';

      expect(() => loadAgentConfig()).toThrow('Invalid AGENT_PROFILE: invalid-profile');
    });

    test('environment variables override profile defaults', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.AGENT_MODEL = 'claude-opus-4';
      process.env.AGENT_SYSTEM_PROMPT = 'Custom prompt';
      process.env.AGENT_TOOLS = 'tool1,tool2';
      process.env.AGENT_MEMORY_MAX_TOKENS = '200000';
      process.env.WORKSPACE_PATH = '/tmp';

      const config = loadAgentConfig();

      expect(config.agent.model).toBe('claude-opus-4');
      expect(config.agent.systemPrompt).toBe('Custom prompt');
      expect(config.agent.tools).toEqual(['tool1', 'tool2']);
      expect(config.agent.memory.maxTokens).toBe(200000);
    });

    test('port validation - too low', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_PORT = '0';

      expect(() => loadAgentConfig()).toThrow('Invalid MCP_PORT');
    });

    test('port validation - too high', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.MCP_PORT = '70000';

      expect(() => loadAgentConfig()).toThrow('Invalid MCP_PORT');
    });

    test('memory maxTokens validation - too low', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.AGENT_MEMORY_MAX_TOKENS = '500';
      process.env.WORKSPACE_PATH = '/tmp';

      expect(() => loadAgentConfig()).toThrow('Invalid AGENT_MEMORY_MAX_TOKENS');
    });

    test('memory maxTokens validation - too high', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.AGENT_MEMORY_MAX_TOKENS = '2000000';
      process.env.WORKSPACE_PATH = '/tmp';

      expect(() => loadAgentConfig()).toThrow('Invalid AGENT_MEMORY_MAX_TOKENS');
    });
  });

  describe('getWorkspacePath', () => {
    test('validates path exists', () => {
      const config: FullAgentConfig = {
        llmProvider: 'anthropic',
        anthropicApiKey: 'test-key',
        workspacePath: '/nonexistent/path',
        mcpPort: 3000,
        mcpHost: 'localhost',
        logLevel: 'info',
        commandWhitelist: ['git'],
        agent: {
          model: 'claude-sonnet-4-5-20250929',
          systemPrompt: 'test',
          tools: [],
          memory: { enabled: true, maxTokens: 100000 },
        },
      };

      expect(() => getWorkspacePath(config)).toThrow('Workspace path does not exist');
    });

    test('returns absolute path for existing directory', () => {
      const config: FullAgentConfig = {
        llmProvider: 'anthropic',
        anthropicApiKey: 'test-key',
        workspacePath: '/tmp',
        mcpPort: 3000,
        mcpHost: 'localhost',
        logLevel: 'info',
        commandWhitelist: ['git'],
        agent: {
          model: 'claude-sonnet-4-5-20250929',
          systemPrompt: 'test',
          tools: [],
          memory: { enabled: true, maxTokens: 100000 },
        },
      };

      const result = getWorkspacePath(config);
      expect(result).toBe('/tmp');
    });

    test('resolves relative path to absolute', () => {
      const config: FullAgentConfig = {
        llmProvider: 'anthropic',
        anthropicApiKey: 'test-key',
        workspacePath: '.',
        mcpPort: 3000,
        mcpHost: 'localhost',
        logLevel: 'info',
        commandWhitelist: ['git'],
        agent: {
          model: 'claude-sonnet-4-5-20250929',
          systemPrompt: 'test',
          tools: [],
          memory: { enabled: true, maxTokens: 100000 },
        },
      };

      const result = getWorkspacePath(config);
      expect(result).toBe(process.cwd());
    });
  });

  describe('getCommandWhitelist', () => {
    test('returns command whitelist from config', () => {
      const config: FullAgentConfig = {
        llmProvider: 'anthropic',
        anthropicApiKey: 'test-key',
        workspacePath: '/tmp',
        mcpPort: 3000,
        mcpHost: 'localhost',
        logLevel: 'info',
        commandWhitelist: ['git', 'npm', 'node'],
        agent: {
          model: 'claude-sonnet-4-5-20250929',
          systemPrompt: 'test',
          tools: [],
          memory: { enabled: true, maxTokens: 100000 },
        },
      };

      const result = getCommandWhitelist(config);
      expect(result).toEqual(['git', 'npm', 'node']);
    });

    test('parses comma-separated list from environment', () => {
      process.env.ANTHROPIC_API_KEY = 'test-key';
      process.env.COMMAND_WHITELIST = 'git,npm,node,bun,tsc';
      process.env.WORKSPACE_PATH = '/tmp';

      const config = loadAgentConfig();
      const result = getCommandWhitelist(config);

      expect(result).toEqual(['git', 'npm', 'node', 'bun', 'tsc']);
    });
  });
});
