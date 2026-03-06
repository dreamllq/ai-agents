export interface Agent {
  id: string;
  name: string;
  tools: Tool[];
}

export interface Tool {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface Capability {
  name: string;
  tools: Tool[];
}

export interface MCPRequest {
  tool: string;
  params: Record<string, any>;
}

export interface MCPResponse {
  result?: any;
  error?: MCPError;
}

export interface MCPError {
  code: string;
  message: string;
}

export interface FileOperation {
  type: 'read' | 'create' | 'edit' | 'delete';
  path: string;
  content?: string;
}

export interface Command {
  command: string;
  args: string[];
  timeout?: number;
}

export interface CodeAnalysis {
  type: 'search' | 'find_definition' | 'list_symbols';
  query: string;
  path?: string;
}

export interface Memory {
  key: string;
  value: any;
  ttl?: number;
}

export class AgentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AgentError';
  }
}

export class SecurityError extends AgentError {
  constructor(message: string) {
    super(message);
    this.name = 'SecurityError';
  }
}

export class ValidationError extends AgentError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export * from './config';
