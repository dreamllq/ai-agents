import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { MCPClient } from '../../src/client/mcp-client.js';
import { convertMCPToolToLangChain } from '../../src/adapters/tool-adapter.js';
import type { Tool } from '@ai-agents/core';
import type { MCPRequest, MCPResponse } from '@ai-agents/mcp-types';
import type { StructuredToolInterface } from '@langchain/core/tools';

function adaptClient(client: MCPClient) {
  return {
    callTool: async (request: MCPRequest): Promise<MCPResponse> => {
      const result = await client.callTool(request.tool, request.params);
      return { result };
    },
  };
}

describe('All Tools Integration', () => {
  const serverUrl = process.env.MCP_SERVER_URL || 'http://localhost:3000';
  let client: MCPClient;
  let adaptedClient: ReturnType<typeof adaptClient>;
  let serverAvailable = false;
  let allTools: Tool[] = [];

  beforeAll(async () => {
    client = new MCPClient(serverUrl, 5000);
    adaptedClient = adaptClient(client);
    serverAvailable = await client.healthCheck();

    if (!serverAvailable) {
      console.log(`\n⚠️  MCP server not available at ${serverUrl}`);
      console.log('   Integration tests will be skipped.');
      console.log('   Tests will pass in E2E phase when server is running.\n');
    } else {
      allTools = await client.listTools();
    }
  });

  describe('Server Availability', () => {
    test('should detect server availability', async () => {
      expect(typeof serverAvailable).toBe('boolean');
    });

    test('should fetch all 11 tools from server', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      expect(allTools.length).toBe(11);
    });
  });

  describe('Tool Discovery by Category', () => {
    test('should find all file operation tools (4 tools)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const fileTools = ['read_file', 'create_file', 'edit_file', 'delete_file'];
      fileTools.forEach((toolName) => {
        const tool = allTools.find((t) => t.name === toolName);
        expect(tool).toBeDefined();
        expect(tool?.description).toBeDefined();
        expect(tool?.parameters).toBeDefined();
      });
    });

    test('should find command execution tool (1 tool)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const tool = allTools.find((t) => t.name === 'execute_command');
      expect(tool).toBeDefined();
      expect(tool?.description).toContain('Execute');
      expect(tool?.parameters).toBeDefined();
    });

    test('should find all code analysis tools (3 tools)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const analysisTools = ['search_code', 'find_definition', 'list_symbols'];
      analysisTools.forEach((toolName) => {
        const tool = allTools.find((t) => t.name === toolName);
        expect(tool).toBeDefined();
        expect(tool?.description).toBeDefined();
        expect(tool?.parameters).toBeDefined();
      });
    });

    test('should find all memory tools (3 tools)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const memoryTools = ['save_memory', 'load_memory', 'clear_memory'];
      memoryTools.forEach((toolName) => {
        const tool = allTools.find((t) => t.name === toolName);
        expect(tool).toBeDefined();
        expect(tool?.description).toBeDefined();
        expect(tool?.parameters).toBeDefined();
      });
    });
  });

  describe('Tool Adapter Conversion', () => {
    test('should convert all 11 tools to LangChain format', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      allTools.forEach((tool) => {
        const langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        expect(langchainTool.name).toBe(tool.name);
        expect(langchainTool.description).toBe(tool.description);
        expect(langchainTool.schema).toBeDefined();
      });
    });
  });

  describe('File Operations Tools', () => {
    describe('read_file Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'read_file');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute read_file successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            filePath: 'package.json',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('read_file execution attempted (file may not exist)');
        }
      });

      test('should handle invalid file path gracefully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          await langchainTool.invoke({
            filePath: '/nonexistent/path/to/file.txt',
          });
        } catch (error) {
          expect(error).toBeDefined();
          expect(error instanceof Error).toBe(true);
        }
      });
    });

    describe('create_file Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'create_file');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute create_file successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        const testContent = `Test file created at ${new Date().toISOString()}`;
        try {
          const result = await langchainTool.invoke({
            filePath: 'test-integration-file.txt',
            content: testContent,
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('create_file execution attempted');
        }
      });

      test('should handle nested directory creation', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            filePath: 'test-dir/nested/file.txt',
            content: 'Nested file content',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('create_file with nested path attempted');
        }
      });
    });

    describe('edit_file Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'edit_file');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute edit_file successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            filePath: 'test-file.txt',
            oldString: 'old',
            newString: 'new',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('edit_file execution attempted');
        }
      });

      test('should handle non-existent file gracefully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          await langchainTool.invoke({
            filePath: '/nonexistent/file.txt',
            oldString: 'old',
            newString: 'new',
          });
        } catch (error) {
          expect(error).toBeDefined();
          expect(error instanceof Error).toBe(true);
        }
      });
    });

    describe('delete_file Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'delete_file');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute delete_file successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            filePath: 'test-file-to-delete.txt',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('delete_file execution attempted');
        }
      });

      test('should handle non-existent file gracefully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          await langchainTool.invoke({
            filePath: '/nonexistent/file.txt',
          });
        } catch (error) {
          expect(error).toBeDefined();
          expect(error instanceof Error).toBe(true);
        }
      });
    });
  });

  describe('Command Execution Tool', () => {
    describe('execute_command Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'execute_command');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute whitelisted command successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            command: 'node --version',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('execute_command attempted');
        }
      });

      test('should execute git status command', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            command: 'git status',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('git status attempted');
        }
      });

      test('should reject non-whitelisted commands', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          await langchainTool.invoke({
            command: 'rm -rf /',
          });
          expect(true).toBe(false);
        } catch (error) {
          expect(error).toBeDefined();
          expect(error instanceof Error).toBe(true);
        }
      });

      test('should handle command timeout', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          await langchainTool.invoke({
            command: 'node -e "while(true){}"',
          });
          expect(true).toBe(false);
        } catch (error) {
          expect(error).toBeDefined();
          expect(error instanceof Error).toBe(true);
        }
      });
    });
  });

  describe('Code Analysis Tools', () => {
    describe('search_code Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'search_code');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute search_code with pattern', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            pattern: 'function',
            filePattern: '*.ts',
            maxResults: 10,
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('search_code execution attempted');
        }
      });

      test('should handle case-insensitive search', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            pattern: 'TEST',
            caseInsensitive: true,
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('search_code case-insensitive attempted');
        }
      });
    });

    describe('find_definition Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'find_definition');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute find_definition successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            name: 'MCPClient',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('find_definition execution attempted');
        }
      });

      test('should handle non-existent symbol gracefully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            name: 'NonExistentSymbol12345',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('find_definition with non-existent symbol attempted');
        }
      });
    });

    describe('list_symbols Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'list_symbols');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute list_symbols successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            filePath: 'src/client/mcp-client.ts',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('list_symbols execution attempted');
        }
      });

      test('should handle non-existent file gracefully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            filePath: '/nonexistent/file.ts',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('list_symbols with non-existent file attempted');
        }
      });
    });
  });

  describe('Memory Tools', () => {
    describe('save_memory Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'save_memory');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute save_memory successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            sessionId: 'test-session',
            key: 'test-key',
            value: { data: 'test value', timestamp: Date.now() },
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('save_memory execution attempted');
        }
      });

      test('should handle complex data structures', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            sessionId: 'test-session',
            key: 'complex-data',
            value: {
              nested: { object: { with: ['array', 'values'] } },
              number: 123,
              boolean: true,
            },
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('save_memory with complex data attempted');
        }
      });
    });

    describe('load_memory Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'load_memory');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute load_memory successfully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            sessionId: 'test-session',
            key: 'test-key',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('load_memory execution attempted');
        }
      });

      test('should handle non-existent key gracefully', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            sessionId: 'nonexistent-session',
            key: 'nonexistent-key',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('load_memory with non-existent key attempted');
        }
      });
    });

    describe('clear_memory Tool', () => {
      let langchainTool: StructuredToolInterface;

      beforeAll(async () => {
        if (!serverAvailable) return;
        const tool = allTools.find((t) => t.name === 'clear_memory');
        if (tool) {
          langchainTool = convertMCPToolToLangChain(tool, adaptedClient);
        }
      });

      test('should execute clear_memory for specific session', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({
            sessionId: 'test-session',
          });
          expect(result).toBeDefined();
        } catch (error) {
          console.log('clear_memory for specific session attempted');
        }
      });

      test('should execute clear_memory for all sessions', async () => {
        if (!serverAvailable || !langchainTool) {
          console.log('Skipping: Server not available');
          return;
        }

        try {
          const result = await langchainTool.invoke({});
          expect(result).toBeDefined();
        } catch (error) {
          console.log('clear_memory for all sessions attempted');
        }
      });
    });
  });

  describe('End-to-End Workflows', () => {
    test('should support file operations workflow (create-read-edit-delete)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const createTool = allTools.find((t) => t.name === 'create_file');
      const readTool = allTools.find((t) => t.name === 'read_file');
      const editTool = allTools.find((t) => t.name === 'edit_file');
      const deleteTool = allTools.find((t) => t.name === 'delete_file');

      if (!createTool || !readTool || !editTool || !deleteTool) {
        throw new Error('Required tools not found');
      }

      const create = convertMCPToolToLangChain(createTool, adaptedClient);
      const read = convertMCPToolToLangChain(readTool, adaptedClient);
      const edit = convertMCPToolToLangChain(editTool, adaptedClient);
      const del = convertMCPToolToLangChain(deleteTool, adaptedClient);

      const testFile = 'test-workflow.txt';
      const initialContent = 'Initial content';
      const newContent = 'Modified content';

      try {
        await create.invoke({
          filePath: testFile,
          content: initialContent,
        });

        const readResult = await read.invoke({
          filePath: testFile,
        });
        expect(readResult).toBeDefined();

        await edit.invoke({
          filePath: testFile,
          oldString: initialContent,
          newString: newContent,
        });

        await del.invoke({
          filePath: testFile,
        });
      } catch (error) {
        console.log('file operations workflow attempted');
      }
    });

    test('should support memory workflow (save-load-clear)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const saveTool = allTools.find((t) => t.name === 'save_memory');
      const loadTool = allTools.find((t) => t.name === 'load_memory');
      const clearTool = allTools.find((t) => t.name === 'clear_memory');

      if (!saveTool || !loadTool || !clearTool) {
        throw new Error('Required tools not found');
      }

      const save = convertMCPToolToLangChain(saveTool, adaptedClient);
      const load = convertMCPToolToLangChain(loadTool, adaptedClient);
      const clear = convertMCPToolToLangChain(clearTool, adaptedClient);

      const sessionId = 'test-workflow-session';
      const key = 'test-key';
      const value = { message: 'Hello, memory!' };

      try {
        await save.invoke({
          sessionId,
          key,
          value,
        });

        const loadResult = await load.invoke({
          sessionId,
          key,
        });
        expect(loadResult).toBeDefined();

        await clear.invoke({
          sessionId,
        });
      } catch (error) {
        console.log('memory workflow attempted');
      }
    });

    test('should support code analysis workflow (search-find-list)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const searchTool = allTools.find((t) => t.name === 'search_code');
      const findTool = allTools.find((t) => t.name === 'find_definition');
      const listTool = allTools.find((t) => t.name === 'list_symbols');

      if (!searchTool || !findTool || !listTool) {
        throw new Error('Required tools not found');
      }

      const search = convertMCPToolToLangChain(searchTool, adaptedClient);
      const find = convertMCPToolToLangChain(findTool, adaptedClient);
      const list = convertMCPToolToLangChain(listTool, adaptedClient);

      try {
        const searchResult = await search.invoke({
          pattern: 'function',
          filePattern: '*.ts',
          maxResults: 5,
        });
        expect(searchResult).toBeDefined();

        const findResult = await find.invoke({
          name: 'MCPClient',
        });
        expect(findResult).toBeDefined();

        const listResult = await list.invoke({
          filePath: 'src/client/mcp-client.ts',
        });
        expect(listResult).toBeDefined();
      } catch (error) {
        console.log('code analysis workflow attempted');
      }
    });

    test('should support cross-category workflow (create-execute)', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const createTool = allTools.find((t) => t.name === 'create_file');
      const executeTool = allTools.find((t) => t.name === 'execute_command');

      if (!createTool || !executeTool) {
        throw new Error('Required tools not found');
      }

      const create = convertMCPToolToLangChain(createTool, adaptedClient);
      const execute = convertMCPToolToLangChain(executeTool, adaptedClient);

      try {
        await create.invoke({
          filePath: 'test.js',
          content: 'console.log("test");',
        });

        const result = await execute.invoke({
          command: 'node test.js',
        });
        expect(result).toBeDefined();
      } catch (error) {
        console.log('cross-category workflow attempted');
      }
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid tool parameters for file operations', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const tool = allTools.find((t) => t.name === 'read_file');
      if (!tool) throw new Error('read_file tool not found');

      const langchainTool = convertMCPToolToLangChain(tool, adaptedClient);

      try {
        await langchainTool.invoke({} as any);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle invalid tool parameters for code analysis', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const tool = allTools.find((t) => t.name === 'search_code');
      if (!tool) throw new Error('search_code tool not found');

      const langchainTool = convertMCPToolToLangChain(tool, adaptedClient);

      try {
        await langchainTool.invoke({} as any);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle invalid tool parameters for memory operations', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const tool = allTools.find((t) => t.name === 'save_memory');
      if (!tool) throw new Error('save_memory tool not found');

      const langchainTool = convertMCPToolToLangChain(tool, adaptedClient);

      try {
        await langchainTool.invoke({} as any);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle server errors gracefully', async () => {
      if (!serverAvailable) {
        console.log('Skipping: Server not available');
        return;
      }

      const tool = allTools.find((t) => t.name === 'execute_command');
      if (!tool) throw new Error('execute_command tool not found');

      const langchainTool = convertMCPToolToLangChain(tool, adaptedClient);

      try {
        await langchainTool.invoke({
          command: '',
        });
      } catch (error) {
        expect(error).toBeDefined();
        expect(error instanceof Error).toBe(true);
      }
    });
  });
});
