import * as readline from 'readline';
import { HumanMessage } from '@langchain/core/messages';
import { MCPClient } from '../client/mcp-client';
import { createMCPClientAgent } from '../agent';
import { loadMCPClientConfig } from '../config';
import type { BaseAgent } from '@ai-agents/core';
import type { StructuredToolInterface } from '@langchain/core/tools';

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  blue: '\x1b[36m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  white: '\x1b[37m',
};

const spinnerChars = ['◐', '◓', '◑', '◒'];

const VERSION = '0.0.1';

function print(message: string, color: string = colors.reset): void {
  console.log(`${color}${message}${colors.reset}`);
}

function printSuccess(message: string): void {
  print(`✓ ${message}`, colors.green);
}

function printError(message: string): void {
  print(`✗ ${message}`, colors.red);
}

function printInfo(message: string): void {
  print(`ℹ ${message}`, colors.blue);
}

function printWarning(message: string): void {
  print(`⚠ ${message}`, colors.yellow);
}

function displayBanner(serverUrl: string, connected: boolean, toolCount: number): void {
  console.log('');
  print('╔═══════════════════════════════════════════╗', colors.bold + colors.cyan);
  print('║         MCP Client - Interactive          ║', colors.bold + colors.cyan);
  print('╚═══════════════════════════════════════════╝', colors.bold + colors.cyan);
  console.log('');
  printInfo(`Version: ${VERSION}`);

  const status = connected
    ? `${colors.green}Connected${colors.reset}`
    : `${colors.red}Disconnected${colors.reset}`;
  printInfo(`Server: ${serverUrl} [${status}]`);

  if (connected) {
    printInfo(`Tools available: ${toolCount}`);
  } else {
    print('⚠ Warning: MCP server is unavailable', colors.yellow);
  }

  console.log('');
  print(`Type ${colors.bold}'help'${colors.reset} for available commands`, colors.dim);
  console.log('');
}

function displayHelp(tools: StructuredToolInterface[] = []): void {
  console.log('');
  print('═══════════════════════════════════════════', colors.bold + colors.blue);
  print('              Available Commands             ', colors.bold + colors.blue);
  print('═══════════════════════════════════════════', colors.bold + colors.blue);
  console.log('');

  print('Commands:', colors.bold);
  console.log(`  ${colors.green}help${colors.reset}    - Show this help message`);
  console.log(`  ${colors.green}exit${colors.reset}    - Exit the client`);
  console.log(`  ${colors.green}quit${colors.reset}    - Exit the client`);
  console.log('');

  if (tools.length > 0) {
    print('Available MCP Tools:', colors.bold);
    console.log('');

    const toolList = tools.map((tool) => {
      const desc = tool.description.split('\n')[0];
      return `  ${colors.cyan}${tool.name.padEnd(20)}${colors.reset} - ${desc}`;
    });

    toolList.forEach((line) => console.log(line));
    console.log('');
    printInfo(`Total: ${tools.length} tools available from MCP server`);
  } else {
    printWarning('No tools currently available (server may be disconnected)');
  }

  console.log('');
  print('Usage:', colors.bold);
  console.log('  Simply type your message to interact with the AI agent.');
  console.log('  The agent will use available MCP tools to assist you.');
  console.log('');
  print('Examples:', colors.bold);
  console.log(`  ${colors.dim}> Read the file src/index.ts${colors.reset}`);
  console.log(`  ${colors.dim}> Create a new file called test.txt${colors.reset}`);
  console.log(`  ${colors.dim}> List all files in the workspace${colors.reset}`);
  console.log('');
}

class LoadingSpinner {
  private interval: NodeJS.Timeout | null = null;
  private message: string;
  private charIndex: number = 0;

  constructor(message: string = 'Processing') {
    this.message = message;
  }

  start(): void {
    process.stdout.write('\x1b[?25l');

    this.interval = setInterval(() => {
      const char = spinnerChars[this.charIndex];
      process.stdout.write(`\r${colors.cyan}${char}${colors.reset} ${this.message}...`);
      this.charIndex = (this.charIndex + 1) % spinnerChars.length;
    }, 100);
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      process.stdout.write('\r' + ' '.repeat(this.message.length + 10) + '\r');
      process.stdout.write('\x1b[?25h');
    }
  }
}

async function main() {
  let agent: BaseAgent | null = null;
  let tools: StructuredToolInterface[] = [];

  const config = loadMCPClientConfig();

  const mcpClient = new MCPClient(config.MCP_SERVER_URL, 5000);

  const serverAvailable = await mcpClient.healthCheck();

  displayBanner(config.MCP_SERVER_URL, serverAvailable, 0);

  try {
    agent = await createMCPClientAgent(config);

    if (serverAvailable && agent && 'tools' in agent) {
      tools = (agent as any).tools || [];
    }
  } catch (error) {
    printError('Failed to initialize agent');
    if (error instanceof Error) {
      printError(error.message);
    }
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: `${colors.green}MCP Client >${colors.reset} `,
  });

  const gracefulShutdown = () => {
    console.log('');
    printSuccess('Goodbye!');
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

    if (trimmedInput.toLowerCase() === 'help') {
      displayHelp(tools);
      rl.prompt();
      return;
    }

    if (!trimmedInput) {
      printWarning('Please enter a message or command');
      rl.prompt();
      return;
    }

    if (!agent) {
      printError('Agent not initialized. Please restart the client.');
      rl.prompt();
      return;
    }

    const spinner = new LoadingSpinner('Thinking');
    spinner.start();

    try {
      const response = await agent.invoke({
        messages: [new HumanMessage(trimmedInput)],
      });

      spinner.stop();

      const content =
        typeof response === 'string'
          ? response
          : (response as any).content || JSON.stringify(response);

      console.log('');
      console.log(content);
      console.log('');
    } catch (error) {
      spinner.stop();
      console.log('');

      if (error instanceof Error) {
        printError(error.message);

        if (error.message.includes('timeout')) {
          printInfo('The request took too long. Try simplifying your query.');
        } else if (error.message.includes('API key')) {
          printInfo('Please check your API key configuration.');
        } else if (error.message.includes('connection')) {
          printInfo('The MCP server may be unavailable.');
        }
      } else {
        printError('An unexpected error occurred');
      }
      console.log('');
    }

    rl.prompt();
  });

  rl.on('close', () => {
    process.exit(0);
  });
}

main().catch((error) => {
  printError('Fatal error during startup');
  if (error instanceof Error) {
    printError(error.message);
  }
  process.exit(1);
});
