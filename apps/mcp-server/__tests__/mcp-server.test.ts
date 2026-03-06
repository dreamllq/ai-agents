import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { spawn, ChildProcess } from 'child_process';
import fetch from 'node-fetch';

describe('MCP Server', () => {
  let serverProcess: ChildProcess;
  let serverUrl: string;
  const testPort = 3001;

  beforeAll(async () => {
    serverUrl = `http://localhost:${testPort}`;
    
    serverProcess = spawn('node', ['dist/index.js'], {
      cwd: process.cwd(),
      env: { 
        ...process.env, 
        MCP_PORT: testPort.toString(), 
        MCP_HOST: 'localhost',
        LLM_PROVIDER: 'anthropic',
        ANTHROPIC_API_KEY: 'test-key-for-testing',
        WORKSPACE_PATH: '/tmp/test-workspace'
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    serverProcess.stderr?.on('data', (data) => {
      console.error('Server error:', data.toString());
    });

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(() => {
    if (serverProcess) {
      serverProcess.kill();
    }
  });

  test('server starts and listens on port', async () => {
    const response = await fetch(`${serverUrl}/health`);
    expect(response.ok).toBe(true);
  });

  test('health check returns 200', async () => {
    const response = await fetch(`${serverUrl}/health`);
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data).toEqual({ status: 'ok' });
  });

  test('list_tools returns valid MCP response', async () => {
    const response = await fetch(`${serverUrl}/mcp/list_tools`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });

    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('result');
    expect(data.result).toHaveProperty('tools');
    expect(Array.isArray(data.result.tools)).toBe(true);
    expect(data.result.tools).toHaveLength(0);
  });

  test('call_tool with unregistered tool returns error', async () => {
    const response = await fetch(`${serverUrl}/mcp/call_tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tool: 'nonexistent_tool',
        params: {}
      })
    });

    expect(response.status).toBe(404);
    
    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toHaveProperty('code', 'TOOL_NOT_FOUND');
    expect(data.error).toHaveProperty('message');
    expect(data.error.message).toContain('nonexistent_tool');
  });

  test('invalid requests are handled gracefully - missing tool', async () => {
    const response = await fetch(`${serverUrl}/mcp/call_tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        params: {}
      })
    });

    expect(response.status).toBe(400);
    
    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toHaveProperty('code', 'INVALID_TOOL');
  });

  test('invalid requests are handled gracefully - missing params', async () => {
    const response = await fetch(`${serverUrl}/mcp/call_tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tool: 'test_tool'
      })
    });

    expect(response.status).toBe(400);
    
    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toHaveProperty('code', 'INVALID_PARAMS');
  });

  test('invalid requests are handled gracefully - invalid body', async () => {
    const response = await fetch(`${serverUrl}/mcp/call_tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'invalid json'
    });

    expect(response.status).toBe(400);
  });
});
