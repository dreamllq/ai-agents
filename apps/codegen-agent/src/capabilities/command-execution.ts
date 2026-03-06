import { spawn } from 'child_process';
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { SecurityError, ValidationError, ErrorCodes } from '@ai-agents/core';

export interface CommandExecutionConfig {
  whitelist?: string[];
  timeout?: number;
}

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

const DEFAULT_WHITELIST = ['git', 'npm', 'node', 'bun', 'tsc'];
const DEFAULT_TIMEOUT = 30000;

const INJECTION_PATTERNS = [
  { pattern: /;/, description: 'semicolon' },
  { pattern: /\|/, description: 'pipe' },
  { pattern: /&&/, description: 'AND operator' },
  { pattern: /\|\|/, description: 'OR operator' },
  { pattern: /`/, description: 'backticks' },
  { pattern: /\$\(/, description: 'command substitution' },
  { pattern: /\n/, description: 'newline' },
];

export class CommandExecution {
  private whitelist: string[];
  private timeout: number;

  constructor(config: CommandExecutionConfig = {}) {
    this.whitelist = config.whitelist ?? DEFAULT_WHITELIST;
    this.timeout = config.timeout ?? DEFAULT_TIMEOUT;
  }

  getWhitelist(): string[] {
    return [...this.whitelist];
  }

  private validateCommandInput(command: string): void {
    const trimmed = command.trim();
    
    if (!trimmed) {
      throw new ValidationError(
        'Command cannot be empty',
        ErrorCodes.INVALID_INPUT,
        { command }
      );
    }
  }

  private detectInjectionAttempt(command: string): void {
    for (const { pattern, description } of INJECTION_PATTERNS) {
      if (pattern.test(command)) {
        throw new ValidationError(
          `Command injection attempt detected: ${description} not allowed`,
          ErrorCodes.INVALID_COMMAND,
          { 
            command: command,
            detectedPattern: description 
          }
        );
      }
    }
  }

  private validateAgainstWhitelist(command: string): void {
    const parts = command.trim().split(/\s+/);
    const baseCommand = parts[0];

    if (!this.whitelist.includes(baseCommand)) {
      throw new SecurityError(
        `Command '${baseCommand}' is not whitelisted. Allowed commands: ${this.whitelist.join(', ')}`,
        ErrorCodes.COMMAND_NOT_WHITELISTED
      );
    }
  }

  private validateCommand(command: string): void {
    this.validateCommandInput(command);
    this.detectInjectionAttempt(command.trim());
    this.validateAgainstWhitelist(command);
  }

  async execute(command: string): Promise<CommandResult> {
    this.validateCommand(command);

    const trimmed = command.trim();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    return new Promise((resolve, reject) => {
      const proc = spawn(cmd, args);

      let stdout = '';
      let stderr = '';
      let timeoutId: NodeJS.Timeout | null = null;
      let completed = false;

      const cleanup = () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      };

      timeoutId = setTimeout(() => {
        if (!completed) {
          completed = true;
          cleanup();
          proc.kill('SIGTERM');
          reject(new Error(`Command timed out after ${this.timeout}ms`));
        }
      }, this.timeout);

      proc.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      proc.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      proc.on('error', (error) => {
        if (!completed) {
          completed = true;
          cleanup();
          reject(error);
        }
      });

      proc.on('close', (code) => {
        if (!completed) {
          completed = true;
          cleanup();
          resolve({
            exitCode: code ?? 1,
            stdout: stdout.trim(),
            stderr: stderr.trim(),
          });
        }
      });
    });
  }

  getTool() {
    return tool(
      async ({ command }: { command: string }) => {
        return this.execute(command);
      },
      {
        name: 'execute_command',
        description: 'Execute whitelisted shell commands (git, npm, node, bun, tsc). Commands are validated against a whitelist for security.',
        schema: z.object({
          command: z.string().describe('The command to execute (e.g., "git status", "npm install")'),
        }),
      }
    );
  }
}
