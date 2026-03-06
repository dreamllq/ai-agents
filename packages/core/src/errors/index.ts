/**
 * Error Handling Framework for AI Agents
 * 
 * Provides custom error types with MCP serialization support.
 * All errors extend AgentError base class and support:
 * - Error codes for programmatic handling
 * - toMCP() for safe client serialization
 * - toJSON() for structured logging
 */

/**
 * Base error class for all agent errors
 */
export class AgentError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = 'AGENT_ERROR') {
    super(message);
    this.name = 'AgentError';
    this.code = code;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AgentError);
    }
  }

  /**
   * Serialize error for MCP client responses
   * Sanitizes internal details to prevent information leakage
   */
  toMCP(): { code: string; message: string } {
    return {
      code: this.code,
      message: this.message,
    };
  }

  /**
   * Serialize error for logging (includes more detail)
   */
  toJSON(): Record<string, any> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      stack: this.stack,
    };
  }
}

/**
 * Security-related errors (authentication, authorization, validation)
 */
export class SecurityError extends AgentError {
  constructor(message: string, code: string = 'SECURITY_ERROR') {
    super(message, code);
    this.name = 'SecurityError';
  }

  /**
   * Override toMCP to hide sensitive security details
   */
  toMCP(): { code: string; message: string } {
    return {
      code: this.code,
      message: 'Security violation detected',
    };
  }
}

/**
 * Validation errors for input validation failures
 */
export class ValidationError extends AgentError {
  public readonly details?: Record<string, any>;

  constructor(
    message: string,
    code: string = 'VALIDATION_ERROR',
    details?: Record<string, any>
  ) {
    super(message, code);
    this.name = 'ValidationError';
    this.details = details;
  }

  /**
   * Override toMCP to include validation details (safe to expose)
   */
  toMCP(): { code: string; message: string; details?: Record<string, any> } {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }

  /**
   * Override toJSON to include details in logs
   */
  toJSON(): Record<string, any> {
    return {
      ...super.toJSON(),
      details: this.details,
    };
  }
}

/**
 * MCP-specific errors for protocol-level issues
 */
export class MCPError extends AgentError {
  public readonly requestId?: string;

  constructor(
    message: string,
    code: string = 'MCP_ERROR',
    requestId?: string
  ) {
    super(message, code);
    this.name = 'MCPError';
    this.requestId = requestId;
  }

  /**
   * Override toMCP to include request ID for tracing
   */
  toMCP(): { code: string; message: string; requestId?: string } {
    return {
      code: this.code,
      message: this.message,
      requestId: this.requestId,
    };
  }

  /**
   * Override toJSON to include request ID in logs
   */
  toJSON(): Record<string, any> {
    return {
      ...super.toJSON(),
      requestId: this.requestId,
    };
  }
}

/**
 * Error code constants for consistent error handling
 */
export const ErrorCodes = {
  // General agent errors
  AGENT_ERROR: 'AGENT_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  
  // Security errors
  SECURITY_ERROR: 'SECURITY_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  PATH_TRAVERSAL: 'PATH_TRAVERSAL',
  COMMAND_NOT_WHITELISTED: 'COMMAND_NOT_WHITELISTED',
  COMMAND_INJECTION: 'COMMAND_INJECTION',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  INVALID_PATH: 'INVALID_PATH',
  INVALID_COMMAND: 'INVALID_COMMAND',
  
  // MCP errors
  MCP_ERROR: 'MCP_ERROR',
  MCP_TOOL_NOT_FOUND: 'MCP_TOOL_NOT_FOUND',
  MCP_INVALID_PARAMS: 'MCP_INVALID_PARAMS',
  MCP_TIMEOUT: 'MCP_TIMEOUT',
  MCP_INTERNAL_ERROR: 'MCP_INTERNAL_ERROR',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];
