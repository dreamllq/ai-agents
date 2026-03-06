import { z } from 'zod';
import { Tool } from '@ai-agents/core';

export function getCommandTools(): Tool[] {
  return [
    {
      name: 'execute_command',
      description: 'Execute whitelisted shell commands (git, npm, node, bun, tsc). Commands are validated against a whitelist for security. Returns exit code, stdout, and stderr.',
      parameters: z.object({
        command: z.string().describe('The command to execute (e.g., "git status", "npm install")')
      })
    }
  ];
}
