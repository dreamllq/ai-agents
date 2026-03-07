import { tool, type StructuredToolInterface } from '@langchain/core/tools';
import type { Tool } from '@ai-agents/core';
import type { MCPRequest, MCPResponse } from '@ai-agents/mcp-types';

export interface MCPClient {
  callTool(request: MCPRequest): Promise<MCPResponse>;
}

export function convertMCPToolToLangChain(
  mcpTool: Tool,
  client: MCPClient
): StructuredToolInterface {
  return tool(
    async (params: Record<string, any>) => {
      return client.callTool({
        tool: mcpTool.name,
        params,
      });
    },
    {
      name: mcpTool.name,
      description: mcpTool.description,
      schema: mcpTool.parameters,
    }
  );
}
