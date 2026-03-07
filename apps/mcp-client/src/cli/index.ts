import * as readline from 'readline';
import { HumanMessage } from '@langchain/core/messages';
import { MCPClient } from '../client/mcp-client';
import { createMCPClientAgent } from '../agent';
import { loadMCPClientConfig } from '../config';
import type { BaseAgent } from '@ai-agents/core';

async function main() {
  let agent: BaseAgent | null = null;

  const config = loadMCPClientConfig();

  const mcpClient = new MCPClient(config.MCP_SERVER_URL, 5000);

  const serverAvailable = await mcpClient.healthCheck();

  if (!serverAvailable) {
    console.log('Warning: MCP server is unavailable. Starting with limited functionality.');
    console.log(`Server URL: ${config.MCP_SERVER_URL}`);
  } else {
    console.log('Connected to MCP server successfully.');
    console.log(`Server URL: ${config.MCP_SERVER_URL}`);
  }

  try {
    agent = await createMCPClientAgent(config);
    console.log('Agent initialized successfully.\n');
  } catch (error) {
    console.error('Failed to initialize agent:', error);
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'MCP Client > ',
  });

  const gracefulShutdown = () => {
    console.log('\nGoodbye!');
    rl.close();
    process.exit(0);
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);

  rl.prompt();

  rl.on('line', async (input) => {
    const trimmedInput = input.trim();

    if (trimmedInput.toLowerCase() === 'exit' || trimmedInput.toLowerCase() === 'quit') {
      gracefulShutdown();
      return;
    }

    if (!trimmedInput) {
      rl.prompt();
      return;
    }

    if (!agent) {
      console.log('Error: Agent not initialized.');
      rl.prompt();
      return;
    }

    try {
      const response = await agent.invoke({
        messages: [new HumanMessage(trimmedInput)],
      });
      const content =
        typeof response === 'string'
          ? response
          : (response as any).content || JSON.stringify(response);
      console.log(content);
    } catch (error) {
      if (error instanceof Error) {
        console.log(`Error: ${error.message}`);
      } else {
        console.log('An unexpected error occurred.');
      }
    }

    rl.prompt();
  });

  rl.on('close', () => {
    process.exit(0);
  });
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
