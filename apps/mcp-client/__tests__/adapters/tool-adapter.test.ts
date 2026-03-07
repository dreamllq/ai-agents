import { describe, test, expect, mock } from 'bun:test';
import { z } from 'zod';
import { convertMCPToolToLangChain } from '../../src/adapters/tool-adapter.js';
import type { Tool } from '@ai-agents/core';

describe('Tool Adapter', () => {
  describe('convertMCPToolToLangChain', () => {
    test('should convert MCP tool with name and description', () => {
      const mcpTool: Tool = {
        name: 'read_file',
        description: 'Read the contents of a file',
        parameters: z.object({
          filePath: z.string().describe('Path to the file'),
        }),
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve({ result: 'file contents' })),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      expect(langchainTool.name).toBe('read_file');
      expect(langchainTool.description).toBe('Read the contents of a file');
    });

    test('should preserve Zod schema structure', () => {
      const mcpTool: Tool = {
        name: 'create_file',
        description: 'Create a new file',
        parameters: z.object({
          filePath: z.string().describe('Path to the file'),
          content: z.string().describe('File content'),
        }),
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve({ result: 'created' })),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      expect(langchainTool.schema).toBeDefined();
      // Verify schema structure matches the original
      const schema = langchainTool.schema as any;
      expect(schema._def.shape.filePath).toBeDefined();
      expect(schema._def.shape.content).toBeDefined();
    });

    test('should invoke MCPClient.callTool with correct parameters on tool execution', async () => {
      const mcpTool: Tool = {
        name: 'read_file',
        description: 'Read file contents',
        parameters: z.object({
          filePath: z.string().describe('File path'),
        }),
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve({ result: 'file contents here' })),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      // Invoke the tool
      const result = await langchainTool.invoke({ filePath: '/test/file.txt' });

      // Verify callTool was called with correct parameters
      expect(mockClient.callTool).toHaveBeenCalledTimes(1);
      expect(mockClient.callTool).toHaveBeenCalledWith({
        tool: 'read_file',
        params: { filePath: '/test/file.txt' },
      });

      // Verify result is passed through unchanged
      expect(result).toEqual({ result: 'file contents here' });
    });

    test('should handle tools with multiple parameters', async () => {
      const mcpTool: Tool = {
        name: 'edit_file',
        description: 'Edit a file',
        parameters: z.object({
          filePath: z.string().describe('File path'),
          oldString: z.string().describe('String to replace'),
          newString: z.string().describe('New string'),
        }),
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve({ result: 'edited successfully' })),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      const params = {
        filePath: '/test/file.txt',
        oldString: 'old',
        newString: 'new',
      };

      const result = await langchainTool.invoke(params);

      expect(mockClient.callTool).toHaveBeenCalledWith({
        tool: 'edit_file',
        params,
      });

      expect(result).toEqual({ result: 'edited successfully' });
    });

    test('should pass through tool results unchanged', async () => {
      const mcpTool: Tool = {
        name: 'search_code',
        description: 'Search for code',
        parameters: z.object({
          pattern: z.string().describe('Search pattern'),
        }),
      };

      const expectedResult = {
        result: {
          matches: [
            { file: 'test.ts', line: 10, content: 'match' },
            { file: 'test2.ts', line: 20, content: 'match2' },
          ],
        },
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve(expectedResult)),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      const result = await langchainTool.invoke({ pattern: 'search' });

      // Verify exact result is returned without modification
      expect(result).toBe(expectedResult);
    });

    test('should handle complex nested schema', () => {
      const mcpTool: Tool = {
        name: 'complex_tool',
        description: 'A tool with complex schema',
        parameters: z.object({
          config: z.object({
            enabled: z.boolean(),
            options: z.array(z.string()),
          }),
          metadata: z.record(z.string(), z.any()).optional(),
        }),
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve({ result: 'done' })),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      expect(langchainTool.name).toBe('complex_tool');
      expect(langchainTool.description).toBe('A tool with complex schema');
      expect(langchainTool.schema).toBeDefined();
    });

    test('should propagate errors from MCPClient', async () => {
      const mcpTool: Tool = {
        name: 'failing_tool',
        description: 'A tool that fails',
        parameters: z.object({
          input: z.string(),
        }),
      };

      const expectedError = new Error('Tool execution failed');
      const mockClient = {
        callTool: mock(() => Promise.reject(expectedError)),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      await expect(langchainTool.invoke({ input: 'test' })).rejects.toThrow(
        'Tool execution failed'
      );
    });

    test('should handle tools with optional parameters', async () => {
      const mcpTool: Tool = {
        name: 'optional_tool',
        description: 'Tool with optional params',
        parameters: z.object({
          required: z.string(),
          optional: z.string().optional(),
        }),
      };

      const mockClient = {
        callTool: mock(() => Promise.resolve({ result: 'ok' })),
      };

      const langchainTool = convertMCPToolToLangChain(mcpTool, mockClient as any);

      // Test with only required parameter
      const result = await langchainTool.invoke({ required: 'value' });

      expect(mockClient.callTool).toHaveBeenCalledWith({
        tool: 'optional_tool',
        params: { required: 'value' },
      });

      expect(result).toEqual({ result: 'ok' });
    });
  });
});
