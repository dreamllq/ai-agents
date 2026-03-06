import { existsSync } from 'fs';
import { resolve, isAbsolute } from 'path';
import { AgentConfig, loadConfig } from './config.js';

export interface AgentSpecificConfig {
  model: string;
  systemPrompt: string;
  tools: string[];
  memory: {
    enabled: boolean;
    maxTokens: number;
  };
}

export interface FullAgentConfig extends AgentConfig {
  agent: AgentSpecificConfig;
}

const PROFILE_DEFAULTS: Record<string, Partial<AgentSpecificConfig>> = {
  development: {
    model: 'claude-sonnet-4-5-20250929',
    systemPrompt: 'You are a code generation agent in development mode...',
    tools: [],
    memory: {
      enabled: true,
      maxTokens: 50000,
    },
  },
  production: {
    model: 'claude-sonnet-4-5-20250929',
    systemPrompt: 'You are a code generation agent...',
    tools: [],
    memory: {
      enabled: true,
      maxTokens: 100000,
    },
  },
};

export function loadAgentConfig(): FullAgentConfig {
  const baseConfig = loadConfig();
  const profile = process.env.AGENT_PROFILE || 'production';

  if (!PROFILE_DEFAULTS[profile]) {
    throw new Error(`Invalid AGENT_PROFILE: ${profile}. Must be one of: ${Object.keys(PROFILE_DEFAULTS).join(', ')}`);
  }

  if (isNaN(baseConfig.mcpPort) || baseConfig.mcpPort < 1 || baseConfig.mcpPort > 65535) {
    throw new Error(`Invalid MCP_PORT: ${baseConfig.mcpPort}. Must be between 1 and 65535`);
  }

  const profileDefaults = PROFILE_DEFAULTS[profile];

  const agentConfig: AgentSpecificConfig = {
    model: process.env.AGENT_MODEL || profileDefaults.model || 'claude-sonnet-4-5-20250929',
    systemPrompt: process.env.AGENT_SYSTEM_PROMPT || profileDefaults.systemPrompt || 'You are a code generation agent...',
    tools: process.env.AGENT_TOOLS ? process.env.AGENT_TOOLS.split(',') : (profileDefaults.tools || []),
    memory: {
      enabled: process.env.AGENT_MEMORY_ENABLED !== 'false' && (profileDefaults.memory?.enabled ?? true),
      maxTokens: parseInt(process.env.AGENT_MEMORY_MAX_TOKENS || '', 10) || (profileDefaults.memory?.maxTokens ?? 100000),
    },
  };

  if (agentConfig.memory.maxTokens < 1000 || agentConfig.memory.maxTokens > 1000000) {
    throw new Error(`Invalid AGENT_MEMORY_MAX_TOKENS: ${agentConfig.memory.maxTokens}. Must be between 1000 and 1000000`);
  }

  return {
    ...baseConfig,
    agent: agentConfig,
  };
}

export function getWorkspacePath(config: FullAgentConfig): string {
  const workspacePath = config.workspacePath;

  const absolutePath = isAbsolute(workspacePath) ? workspacePath : resolve(process.cwd(), workspacePath);

  if (!existsSync(absolutePath)) {
    throw new Error(`Workspace path does not exist: ${absolutePath}`);
  }

  return absolutePath;
}

export function getCommandWhitelist(config: FullAgentConfig): string[] {
  return config.commandWhitelist;
}
