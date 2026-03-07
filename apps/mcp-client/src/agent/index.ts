import { createBaseAgent, type BaseAgent } from '@ai-agents/core';
import type { StructuredToolInterface } from '@langchain/core/tools';
import { MCPClient } from '../client/mcp-client';
import {
  convertMCPToolToLangChain,
  type MCPClient as MCPClientInterface,
} from '../adapters/tool-adapter';
import type { MCPClientConfig } from '../config/index';
import type { MCPRequest, MCPResponse } from '@ai-agents/mcp-types';

export interface AgentOptions {
  timeout?: number;
  temperature?: number;
  maxTokens?: number;
}

const MCP_CLIENT_SYSTEM_PROMPT = `You are an AI assistant with access to tools provided by an MCP (Model Context Protocol) server.

Your capabilities depend on the tools available from the connected MCP server. You can:
- Execute various operations through the available tools
- Process and analyze data using the provided functionality
- Maintain conversation context and memory

Always:
- Use the appropriate tool for each task
- Handle errors gracefully and provide clear feedback
- Validate parameters before making tool calls
- Provide clear explanations of your actions`;

function adaptClient(client: MCPClient): MCPClientInterface {
  return {
    callTool: async (request: MCPRequest): Promise<MCPResponse> => {
      const result = await client.callTool(request.tool, request.params);
      return { result };
    },
  };
}

export async function createMCPClientAgent(
  config: MCPClientConfig,
  options: AgentOptions = {}
): Promise<BaseAgent> {
  const mcpClient = new MCPClient(config.MCP_SERVER_URL, options.timeout || 30000);

  let tools: StructuredToolInterface[] = [];
  try {
    const mcpTools = await mcpClient.listTools();
    const adaptedClient = adaptClient(mcpClient);
    tools = mcpTools.map((tool) => convertMCPToolToLangChain(tool, adaptedClient));
  } catch (error) {
    tools = [];
  }

  const agentConfig = {
    provider: config.LLM_PROVIDER,
    model: config.LLM_PROVIDER === 'anthropic' ? 'claude-sonnet-4-20250514' : 'gpt-4o',
    apiKey: config.LLM_PROVIDER === 'anthropic' ? config.ANTHROPIC_API_KEY : config.OPENAI_API_KEY,
    systemPrompt: MCP_CLIENT_SYSTEM_PROMPT,
    tools,
    temperature: options.temperature ?? 0,
    maxTokens: options.maxTokens,
  };

  return createBaseAgent(agentConfig);
}
