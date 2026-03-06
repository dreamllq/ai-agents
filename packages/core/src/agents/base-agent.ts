import { createDeepAgent, type SubAgent } from 'deepagents';
import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOpenAI } from '@langchain/openai';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import type { StructuredToolInterface } from '@langchain/core/tools';
import { AgentError } from '../index.js';

export interface CodegenAgentConfig {
  /** LLM provider to use */
  provider: 'anthropic' | 'openai';
  
  /** Model identifier (e.g., 'claude-sonnet-4-20250514' or 'gpt-4o') */
  model: string;
  
  /** API key for the provider */
  apiKey?: string;
  
  /** System prompt for the agent */
  systemPrompt?: string;
  
  /** Tools available to the agent */
  tools?: StructuredToolInterface[];
  
  /** Sub-agents that can be delegated to */
  subagents?: SubAgent[];
  
  /** Temperature for model responses (0-1) */
  temperature?: number;
  
  /** Maximum tokens for responses */
  maxTokens?: number;
}

const DEFAULT_SYSTEM_PROMPT = `You are an expert AI coding assistant with access to file operations, command execution, and code analysis tools.

Your capabilities include:
- Reading, creating, editing, and deleting files
- Executing whitelisted commands (git, npm, node, bun, tsc)
- Searching and analyzing code
- Maintaining conversation memory

Always:
- Validate file paths to ensure they're within the workspace
- Use appropriate tools for each task
- Provide clear explanations of your actions
- Handle errors gracefully`;

function createModel(config: CodegenAgentConfig): BaseChatModel {
  const { provider, model, apiKey, temperature = 0, maxTokens } = config;
  
  const modelConfig = {
    model,
    temperature,
    ...(maxTokens && { maxTokens }),
  };
  
  if (provider === 'anthropic') {
    const anthropicKey = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      throw new AgentError('ANTHROPIC_API_KEY is required for Anthropic provider');
    }
    return new ChatAnthropic({
      ...modelConfig,
      anthropicApiKey: anthropicKey,
    });
  }
  
  if (provider === 'openai') {
    const openaiKey = apiKey || process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      throw new AgentError('OPENAI_API_KEY is required for OpenAI provider');
    }
    return new ChatOpenAI({
      ...modelConfig,
      openAIApiKey: openaiKey,
    });
  }
  
  throw new AgentError(`Unsupported provider: ${provider}`);
}

/**
 * Creates a codegen agent with DeepAgents capabilities
 * 
 * @param config - Configuration for the agent
 * @returns Configured DeepAgent instance
 * 
 * @example
 * ```typescript
 * const agent = createCodegenAgent({
 *   provider: 'anthropic',
 *   model: 'claude-sonnet-4-20250514',
 *   systemPrompt: 'You are a helpful coding assistant',
 * });
 * 
 * const result = await agent.invoke({
 *   messages: [{ role: 'user', content: 'Create a hello world program' }],
 * });
 * ```
 */
export function createCodegenAgent(config: CodegenAgentConfig): CodegenAgent {
  if (!config.provider) {
    throw new AgentError('Provider is required in agent config');
  }
  
  if (!config.model) {
    throw new AgentError('Model is required in agent config');
  }
  
  const model = createModel(config);
  
  return createDeepAgent({
    model,
    tools: config.tools || [],
    systemPrompt: config.systemPrompt || DEFAULT_SYSTEM_PROMPT,
    subagents: config.subagents || [],
  });
}

export type CodegenAgent = ReturnType<typeof createDeepAgent>;
