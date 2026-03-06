import { describe, test, expect } from 'bun:test';
import {
  AgentError,
  SecurityError,
  ValidationError,
  MCPError,
  ErrorCodes,
} from '../src/errors/index';

describe('Error Handling Framework', () => {
  describe('AgentError', () => {
    test('should create AgentError with default code', () => {
      const error = new AgentError('Test error message');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AgentError);
      expect(error.name).toBe('AgentError');
      expect(error.message).toBe('Test error message');
      expect(error.code).toBe('AGENT_ERROR');
    });

    test('should create AgentError with custom code', () => {
      const error = new AgentError('Custom error', 'CUSTOM_CODE');
      expect(error.code).toBe('CUSTOM_CODE');
    });

    test('should serialize to MCP format correctly', () => {
      const error = new AgentError('Test error', 'TEST_CODE');
      const mcp = error.toMCP();
      expect(mcp).toEqual({
        code: 'TEST_CODE',
        message: 'Test error',
      });
    });

    test('should serialize to JSON format correctly', () => {
      const error = new AgentError('Test error', 'TEST_CODE');
      const json = error.toJSON();
      expect(json).toMatchObject({
        name: 'AgentError',
        code: 'TEST_CODE',
        message: 'Test error',
      });
      expect(json).toHaveProperty('stack');
    });

    test('should have descriptive message', () => {
      const error = new AgentError('File not found: /path/to/file.ts');
      expect(error.message).toContain('File not found');
      expect(error.message).toContain('/path/to/file.ts');
    });
  });

  describe('SecurityError', () => {
    test('should create SecurityError with default code', () => {
      const error = new SecurityError('Unauthorized access attempt');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AgentError);
      expect(error).toBeInstanceOf(SecurityError);
      expect(error.name).toBe('SecurityError');
      expect(error.code).toBe('SECURITY_ERROR');
    });

    test('should create SecurityError with custom code', () => {
      const error = new SecurityError('Invalid token', 'INVALID_TOKEN');
      expect(error.code).toBe('INVALID_TOKEN');
    });

    test('should sanitize message in MCP format', () => {
      const error = new SecurityError(
        'User attempted path traversal: ../../etc/passwd',
        'PATH_TRAVERSAL'
      );
      const mcp = error.toMCP();
      expect(mcp.message).toBe('Security violation detected');
      expect(mcp.message).not.toContain('etc/passwd');
    });

    test('should preserve full details in JSON format', () => {
      const error = new SecurityError(
        'User attempted path traversal',
        'PATH_TRAVERSAL'
      );
      const json = error.toJSON();
      expect(json.message).toBe('User attempted path traversal');
      expect(json.code).toBe('PATH_TRAVERSAL');
    });
  });

  describe('ValidationError', () => {
    test('should create ValidationError with default code', () => {
      const error = new ValidationError('Invalid input parameter');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AgentError);
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.name).toBe('ValidationError');
      expect(error.code).toBe('VALIDATION_ERROR');
    });

    test('should create ValidationError with custom code', () => {
      const error = new ValidationError('Missing field', 'MISSING_REQUIRED_FIELD');
      expect(error.code).toBe('MISSING_REQUIRED_FIELD');
    });

    test('should create ValidationError with details', () => {
      const details = {
        field: 'path',
        value: '../invalid',
        reason: 'Path traversal detected',
      };
      const error = new ValidationError('Invalid path', 'INVALID_PATH', details);
      expect(error.details).toEqual(details);
    });

    test('should include details in MCP format', () => {
      const details = {
        field: 'command',
        value: 'rm -rf /',
        reason: 'Dangerous command',
      };
      const error = new ValidationError('Invalid command', 'INVALID_COMMAND', details);
      const mcp = error.toMCP();
      expect(mcp.details).toEqual(details);
    });

    test('should include details in JSON format', () => {
      const details = {
        field: 'timeout',
        value: -1,
        reason: 'Must be positive',
      };
      const error = new ValidationError('Invalid timeout', 'INVALID_INPUT', details);
      const json = error.toJSON();
      expect(json.details).toEqual(details);
    });

    test('should work without details', () => {
      const error = new ValidationError('Generic validation error');
      expect(error.details).toBeUndefined();
      const mcp = error.toMCP();
      expect(mcp.details).toBeUndefined();
    });
  });

  describe('MCPError', () => {
    test('should create MCPError with default code', () => {
      const error = new MCPError('Tool execution failed');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AgentError);
      expect(error).toBeInstanceOf(MCPError);
      expect(error.name).toBe('MCPError');
      expect(error.code).toBe('MCP_ERROR');
    });

    test('should create MCPError with custom code', () => {
      const error = new MCPError('Tool not found', 'MCP_TOOL_NOT_FOUND');
      expect(error.code).toBe('MCP_TOOL_NOT_FOUND');
    });

    test('should create MCPError with request ID', () => {
      const error = new MCPError(
        'Timeout waiting for response',
        'MCP_TIMEOUT',
        'req-123-456'
      );
      expect(error.requestId).toBe('req-123-456');
    });

    test('should include request ID in MCP format', () => {
      const error = new MCPError(
        'Invalid parameters',
        'MCP_INVALID_PARAMS',
        'req-abc-def'
      );
      const mcp = error.toMCP();
      expect(mcp.requestId).toBe('req-abc-def');
    });

    test('should include request ID in JSON format', () => {
      const error = new MCPError(
        'Internal error',
        'MCP_INTERNAL_ERROR',
        'req-xyz-789'
      );
      const json = error.toJSON();
      expect(json.requestId).toBe('req-xyz-789');
    });

    test('should work without request ID', () => {
      const error = new MCPError('Generic MCP error');
      expect(error.requestId).toBeUndefined();
      const mcp = error.toMCP();
      expect(mcp.requestId).toBeUndefined();
    });
  });

  describe('ErrorCodes', () => {
    test('should have general agent error codes', () => {
      expect(ErrorCodes.AGENT_ERROR).toBe('AGENT_ERROR');
      expect(ErrorCodes.UNKNOWN_ERROR).toBe('UNKNOWN_ERROR');
    });

    test('should have security error codes', () => {
      expect(ErrorCodes.SECURITY_ERROR).toBe('SECURITY_ERROR');
      expect(ErrorCodes.UNAUTHORIZED).toBe('UNAUTHORIZED');
      expect(ErrorCodes.FORBIDDEN).toBe('FORBIDDEN');
      expect(ErrorCodes.INVALID_TOKEN).toBe('INVALID_TOKEN');
      expect(ErrorCodes.PATH_TRAVERSAL).toBe('PATH_TRAVERSAL');
      expect(ErrorCodes.COMMAND_NOT_WHITELISTED).toBe('COMMAND_NOT_WHITELISTED');
    });

    test('should have validation error codes', () => {
      expect(ErrorCodes.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
      expect(ErrorCodes.INVALID_INPUT).toBe('INVALID_INPUT');
      expect(ErrorCodes.MISSING_REQUIRED_FIELD).toBe('MISSING_REQUIRED_FIELD');
      expect(ErrorCodes.INVALID_PATH).toBe('INVALID_PATH');
      expect(ErrorCodes.INVALID_COMMAND).toBe('INVALID_COMMAND');
    });

    test('should have MCP error codes', () => {
      expect(ErrorCodes.MCP_ERROR).toBe('MCP_ERROR');
      expect(ErrorCodes.MCP_TOOL_NOT_FOUND).toBe('MCP_TOOL_NOT_FOUND');
      expect(ErrorCodes.MCP_INVALID_PARAMS).toBe('MCP_INVALID_PARAMS');
      expect(ErrorCodes.MCP_TIMEOUT).toBe('MCP_TIMEOUT');
      expect(ErrorCodes.MCP_INTERNAL_ERROR).toBe('MCP_INTERNAL_ERROR');
    });
  });

  describe('Error inheritance', () => {
    test('all errors should extend AgentError', () => {
      expect(new SecurityError('test')).toBeInstanceOf(AgentError);
      expect(new ValidationError('test')).toBeInstanceOf(AgentError);
      expect(new MCPError('test')).toBeInstanceOf(AgentError);
    });

    test('all errors should have toMCP method', () => {
      const errors = [
        new AgentError('test'),
        new SecurityError('test'),
        new ValidationError('test'),
        new MCPError('test'),
      ];
      errors.forEach((error) => {
        expect(typeof error.toMCP).toBe('function');
        const mcp = error.toMCP();
        expect(mcp).toHaveProperty('code');
        expect(mcp).toHaveProperty('message');
      });
    });

    test('all errors should have toJSON method', () => {
      const errors = [
        new AgentError('test'),
        new SecurityError('test'),
        new ValidationError('test'),
        new MCPError('test'),
      ];
      errors.forEach((error) => {
        expect(typeof error.toJSON).toBe('function');
        const json = error.toJSON();
        expect(json).toHaveProperty('name');
        expect(json).toHaveProperty('code');
        expect(json).toHaveProperty('message');
        expect(json).toHaveProperty('stack');
      });
    });
  });

  describe('Real-world scenarios', () => {
    test('should handle file path validation error', () => {
      const error = new ValidationError(
        'Path contains directory traversal',
        ErrorCodes.PATH_TRAVERSAL,
        { path: '../../etc/passwd', reason: 'Access denied' }
      );
      const mcp = error.toMCP();
      expect(mcp.code).toBe('PATH_TRAVERSAL');
      expect(mcp.details).toEqual({ path: '../../etc/passwd', reason: 'Access denied' });
    });

    test('should handle command execution error', () => {
      const error = new SecurityError(
        'Command "rm -rf /" is not whitelisted',
        ErrorCodes.COMMAND_NOT_WHITELISTED
      );
      const mcp = error.toMCP();
      expect(mcp.code).toBe('COMMAND_NOT_WHITELISTED');
      expect(mcp.message).toBe('Security violation detected');
    });

    test('should handle MCP tool not found error', () => {
      const error = new MCPError(
        'Tool "nonexistent_tool" not found',
        ErrorCodes.MCP_TOOL_NOT_FOUND,
        'req-12345'
      );
      const mcp = error.toMCP();
      expect(mcp.code).toBe('MCP_TOOL_NOT_FOUND');
      expect(mcp.requestId).toBe('req-12345');
    });

    test('should handle missing required field error', () => {
      const error = new ValidationError(
        'Missing required field: path',
        ErrorCodes.MISSING_REQUIRED_FIELD,
        { field: 'path', required: true }
      );
      const mcp = error.toMCP();
      expect(mcp.code).toBe('MISSING_REQUIRED_FIELD');
      expect(mcp.details?.field).toBe('path');
    });
  });
});
