import { describe, test, expect, afterEach } from 'bun:test';
import { spawn, type Subprocess } from 'bun';
import { MCPClient } from '../src/client/mcp-client';
import { createMCPClientAgent } from '../src/agent';

describe('Error Handling - MCP Client', () => {
  describe('MCP Server Unavailable', () => {
    test('should return false on healthCheck when server unavailable', async () => {
      const client = new MCPClient('http://10.255.255.1:9999', 100);
      const available = await client.healthCheck();
      expect(available).toBe(false);
    });

    test('should return empty tools array when server unavailable', async () => {
      const client = new MCPClient('http://10.255.255.1:9999', 100);
      const tools = await client.listTools();
      expect(tools).toEqual([]);
    });

    test('should throw error on callTool when server unavailable', async () => {
      const client = new MCPClient('http://10.255.255.1:9999', 100);

      await expect(client.callTool('test_tool', {})).rejects.toThrow();
    });

    test('should handle timeout errors gracefully', async () => {
      const client = new MCPClient('http://10.255.255.1:9999', 50);

      const start = Date.now();
      await expect(client.healthCheck()).resolves.toBe(false);
      const elapsed = Date.now() - start;

      expect(elapsed).toBeLessThan(200);
    });

    test('should handle connection refused errors', async () => {
      const client = new MCPClient('http://localhost:59999', 100);

      const available = await client.healthCheck();
      expect(available).toBe(false);

      const tools = await client.listTools();
      expect(tools).toEqual([]);
    });
  });

  describe('Tool Execution Errors', () => {
    test('should handle HTTP error responses gracefully', async () => {
      const client = new MCPClient('http://httpbin.org', 5000);

      const tools = await client.listTools();
      expect(tools).toEqual([]);
    });

    test('should handle invalid JSON responses', async () => {
      const client = new MCPClient('http://example.com', 5000);

      const tools = await client.listTools();
      expect(tools).toEqual([]);
    });

    test('should throw descriptive error for non-existent tool', async () => {
      const client = new MCPClient('http://10.255.255.1:9999', 100);

      try {
        await client.callTool('nonexistent_tool', {});
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        if (error instanceof Error) {
          expect(error.message.length).toBeGreaterThan(0);
        }
      }
    });
  });
});

describe('Error Handling - CLI', () => {
  let cliProcess: Subprocess | null = null;

  afterEach(async () => {
    if (cliProcess) {
      cliProcess.kill();
      await cliProcess.exited;
      cliProcess = null;
    }
  });

  describe('Startup Errors', () => {
    test('should show warning when MCP server unavailable', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          LLM_PROVIDER: 'openai',
          OPENAI_API_KEY: 'test-key-12345',
          MCP_SERVER_URL: 'http://10.255.255.1:9999',
        },
      });

      const reader = cliProcess.stdout.getReader();
      const output: string[] = [];

      await new Promise((resolve) => setTimeout(resolve, 1000));

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        output.push(new TextDecoder().decode(value));
        const text = output.join('');
        if (text.includes('MCP Client >') || text.includes('Warning')) break;
      }

      reader.cancel();
      const fullOutput = output.join('');

      expect(fullOutput.toLowerCase()).toMatch(/warning|unavailable/i);
    }, 10000);

    test('should display server URL in error message', async () => {
      const testUrl = 'http://test-server:9999';
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          LLM_PROVIDER: 'openai',
          OPENAI_API_KEY: 'test-key-12345',
          MCP_SERVER_URL: testUrl,
        },
      });

      const reader = cliProcess.stdout.getReader();
      const output: string[] = [];

      await new Promise((resolve) => setTimeout(resolve, 1000));

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        output.push(new TextDecoder().decode(value));
        if (output.join('').includes(testUrl)) break;
      }

      reader.cancel();
      const fullOutput = output.join('');

      expect(fullOutput).toContain(testUrl);
    }, 10000);

    test('should exit with error code when agent initialization fails', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          LLM_PROVIDER: 'openai',
          OPENAI_API_KEY: '',
          MCP_SERVER_URL: 'http://localhost:9999',
        },
      });

      const exitCode = await cliProcess.exited;

      expect(exitCode).toBe(1);
    }, 10000);
  });

  describe('No Unhandled Exceptions', () => {
    test('should not have unhandled promise rejections', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          LLM_PROVIDER: 'openai',
          OPENAI_API_KEY: '',
          MCP_SERVER_URL: 'http://localhost:9999',
        },
      });

      const stderrReader = cliProcess.stderr.getReader();
      const errors: string[] = [];

      await new Promise((resolve) => setTimeout(resolve, 1000));

      while (true) {
        const { value, done } = await stderrReader.read();
        if (done) break;
        errors.push(new TextDecoder().decode(value));
      }

      stderrReader.cancel();
      const errorOutput = errors.join('');

      expect(errorOutput).not.toContain('UnhandledPromiseRejection');
      expect(errorOutput).not.toContain('unhandledRejection');
    }, 10000);
  });
});

describe('Error Handling - Agent Creation', () => {
  test('should throw error with invalid API key', async () => {
    const config = {
      LLM_PROVIDER: 'openai' as const,
      OPENAI_API_KEY: '',
      MCP_SERVER_URL: 'http://localhost:9999',
    };

    await expect(createMCPClientAgent(config)).rejects.toThrow();
  });

  test('should succeed with empty tools when server unavailable', async () => {
    const config = {
      LLM_PROVIDER: 'openai' as const,
      OPENAI_API_KEY: 'test-key',
      MCP_SERVER_URL: 'http://10.255.255.1:9999',
    };

    const agent = await createMCPClientAgent(config, { timeout: 100 });
    expect(agent).toBeDefined();
  }, 10000);
});
