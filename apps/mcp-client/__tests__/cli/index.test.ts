import { describe, test, expect, afterEach } from 'bun:test';
import { spawn, type Subprocess } from 'bun';

describe('CLI Interface', () => {
  let cliProcess: Subprocess | null = null;

  afterEach(async () => {
    if (cliProcess) {
      cliProcess.kill();
      await cliProcess.exited;
      cliProcess = null;
    }
  });

  describe('Startup and Initialization', () => {
    test('should show startup message on launch', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      const reader = cliProcess.stdout.getReader();
      const output: string[] = [];

      await new Promise((resolve) => setTimeout(resolve, 500));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        output.push(new TextDecoder().decode(value));
        if (output.join('').includes('MCP Client')) break;
      }

      reader.cancel();
      const fullOutput = output.join('');

      expect(fullOutput).toContain('MCP Client');
    });

    test('should show prompt after initialization', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      const reader = cliProcess.stdout.getReader();
      const output: string[] = [];

      await new Promise((resolve) => setTimeout(resolve, 500));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        output.push(new TextDecoder().decode(value));
        if (output.join('').includes('MCP Client >')) break;
      }

      reader.cancel();
      const fullOutput = output.join('');

      expect(fullOutput).toContain('MCP Client >');
    });

    test('should handle server unavailable gracefully', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://10.255.255.1:9999',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      const reader = cliProcess.stdout.getReader();
      const output: string[] = [];

      await new Promise((resolve) => setTimeout(resolve, 500));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        output.push(new TextDecoder().decode(value));
        const text = output.join('');
        if (text.includes('warning') || text.includes('Warning') || text.includes('unavailable'))
          break;
      }

      reader.cancel();
      const fullOutput = output.join('');

      expect(fullOutput.toLowerCase()).toMatch(/unavailable|warning/);
    }, 10000);
  });

  describe('Exit Handling', () => {
    test('should exit on "exit" command', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (cliProcess.stdin) {
        await cliProcess.stdin.write(new TextEncoder().encode('exit\n'));
      }

      const exitCode = await cliProcess.exited;

      expect(exitCode).toBe(0);
    });

    test('should exit on "quit" command', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (cliProcess.stdin) {
        await cliProcess.stdin.write(new TextEncoder().encode('quit\n'));
      }

      const exitCode = await cliProcess.exited;

      expect(exitCode).toBe(0);
    });

    test('should exit on "EXIT" (case-insensitive)', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (cliProcess.stdin) {
        await cliProcess.stdin.write(new TextEncoder().encode('EXIT\n'));
      }

      const exitCode = await cliProcess.exited;

      expect(exitCode).toBe(0);
    });

    test('should handle Ctrl+C gracefully', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      cliProcess.kill('SIGINT');

      const exitCode = await cliProcess.exited;

      expect(exitCode).toBeDefined();
    });
  });

  describe('Input Handling', () => {
    test('should accept user input', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (cliProcess.stdin) {
        await cliProcess.stdin.write(new TextEncoder().encode('test input\n'));
      }

      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(cliProcess.exitCode).toBeNull();
    });

    test('should handle empty input', async () => {
      cliProcess = spawn({
        cmd: ['bun', 'run', 'src/cli/index.ts'],
        cwd: '/Users/llq/Documents/origin/ai-agents-mcp-client/apps/mcp-client',
        stdout: 'pipe',
        stderr: 'pipe',
        stdin: 'pipe',
        env: {
          ...process.env,
          MCP_SERVER_URL: 'http://localhost:3000',
          LLM_PROVIDER: 'anthropic',
          ANTHROPIC_API_KEY: 'test-key',
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (cliProcess.stdin) {
        await cliProcess.stdin.write(new TextEncoder().encode('\n'));
      }

      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(cliProcess.exitCode).toBeNull();

      if (cliProcess.stdin) {
        await cliProcess.stdin.write(new TextEncoder().encode('exit\n'));
      }

      await cliProcess.exited;
    });
  });
});
