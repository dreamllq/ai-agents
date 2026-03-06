export interface AgentConfig {
  llmProvider: 'anthropic' | 'openai';
  anthropicApiKey?: string;
  openaiApiKey?: string;
  workspacePath: string;
  mcpPort: number;
  mcpHost: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  commandWhitelist: string[];
}

export function loadConfig(options?: { requireApiKey?: boolean }): AgentConfig {
  const requireApiKey = options?.requireApiKey ?? true;
  const provider = process.env.LLM_PROVIDER || 'anthropic';

  if (requireApiKey) {
    if (provider === 'anthropic' && !process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY is required when LLM_PROVIDER=anthropic');
    }

    if (provider === 'openai' && !process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is required when LLM_PROVIDER=openai');
    }
  }

  return {
    llmProvider: provider as 'anthropic' | 'openai',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    openaiApiKey: process.env.OPENAI_API_KEY,
    workspacePath: process.env.WORKSPACE_PATH || './workspace',
    mcpPort: parseInt(process.env.MCP_PORT || '3000', 10),
    mcpHost: process.env.MCP_HOST || 'localhost',
    logLevel: (process.env.LOG_LEVEL as any) || 'info',
    commandWhitelist: (process.env.COMMAND_WHITELIST || 'git,npm,node,bun,tsc').split(','),
  };
}
