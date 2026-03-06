import { MCPRequest, MCPResponse, MCPError as MCPErrorType, AgentError, ErrorCodes } from '@ai-agents/core';
import { createLogger } from '@ai-agents/core';
import { registry } from './registry.js';

export async function handleCallTool(request: MCPRequest): Promise<MCPResponse> {
  const logger = createLogger();
  
  logger.info('Tool call received', {
    tool: request.tool,
    hasParams: !!request.params
  });

  if (!request.tool || typeof request.tool !== 'string') {
    const error: MCPErrorType = {
      code: ErrorCodes.MCP_INVALID_PARAMS,
      message: 'Tool name is required and must be a string'
    };
    logger.warn('Invalid tool name', { tool: request.tool });
    return { error };
  }

  if (!request.params || typeof request.params !== 'object') {
    const error: MCPErrorType = {
      code: ErrorCodes.MCP_INVALID_PARAMS,
      message: 'Params are required and must be an object'
    };
    logger.warn('Invalid params', { params: request.params });
    return { error };
  }

  try {
    const result = await registry.executeTool(request.tool, request.params);
    
    logger.info('Tool executed successfully', {
      tool: request.tool,
      resultType: typeof result
    });

    return { result };
  } catch (error: any) {
    logger.error('Tool execution failed', {
      tool: request.tool,
      error: error.message,
      errorType: error.constructor.name
    });

    if (error instanceof AgentError) {
      return { error: error.toMCP() as MCPErrorType };
    }

    const mcpError: MCPErrorType = {
      code: ErrorCodes.MCP_INTERNAL_ERROR,
      message: error.message || 'An internal error occurred'
    };
    
    return { error: mcpError };
  }
}
