/**
 * MCP (Model Context Protocol) Types
 *
 * These types define the interfaces for MCP communication between
 * the agent and external systems.
 */

/**
 * Configuration for the MCP server
 */
export interface MCPConfig {
  /** Port number for the MCP server */
  mcpPort: number;
  /** Host address for the MCP server */
  mcpHost: string;
}

/**
 * Request structure for MCP tool calls
 */
export interface MCPRequest {
  /** Name of the tool to execute */
  tool: string;
  /** Parameters to pass to the tool */
  params: Record<string, any>;
}

/**
 * Error information returned in MCP responses
 */
export interface MCPErrorInfo {
  /** Error code identifying the type of error */
  code: string;
  /** Human-readable error message */
  message: string;
}

/**
 * Response structure for MCP tool calls
 */
export interface MCPResponse {
  /** Successful result from tool execution */
  result?: any;
  /** Error information if tool execution failed */
  error?: MCPErrorInfo;
}
