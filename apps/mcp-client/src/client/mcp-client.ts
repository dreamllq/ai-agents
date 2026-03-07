import type { Tool, MCPRequest, MCPResponse } from '@ai-agents/core';

export class MCPClient {
  private serverUrl: string;
  private timeout: number;

  constructor(serverUrl: string, timeout: number = 30000) {
    this.serverUrl = serverUrl.replace(/\/$/, '');
    this.timeout = timeout;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.serverUrl}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        return false;
      }

      const data = (await response.json()) as { status?: string };
      return data.status === 'ok';
    } catch (error) {
      return false;
    }
  }

  async listTools(): Promise<Tool[]> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.serverUrl}/mcp/list_tools`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        return [];
      }

      const data = (await response.json()) as MCPResponse;

      if (data.error || !data.result || !data.result.tools) {
        return [];
      }

      return data.result.tools;
    } catch (error) {
      return [];
    }
  }

  async callTool(name: string, params: Record<string, any>): Promise<any> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const requestBody: MCPRequest = {
        tool: name,
        params: params,
      };

      const response = await fetch(`${this.serverUrl}/mcp/call_tool`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as MCPResponse;

      if (data.error) {
        throw new Error(`MCP Error [${data.error.code}]: ${data.error.message}`);
      }

      if (data.result === undefined) {
        throw new Error('Invalid response: missing result');
      }

      return data.result;
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error(`Request timeout after ${this.timeout}ms`);
        }
        throw error;
      }
      throw new Error(`Unknown error: ${String(error)}`);
    }
  }
}
