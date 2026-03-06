import { z } from 'zod';
import { Tool } from '@ai-agents/core';

export function getFileTools(): Tool[] {
  return [
    {
      name: 'read_file',
      description: 'Read the contents of a file from the workspace. Returns file content as a string.',
      parameters: z.object({
        filePath: z.string().describe('Relative path to the file within the workspace')
      })
    },
    {
      name: 'create_file',
      description: 'Create a new file with the specified content. Creates parent directories if they don\'t exist.',
      parameters: z.object({
        filePath: z.string().describe('Relative path where the file should be created'),
        content: z.string().describe('Content to write to the file')
      })
    },
    {
      name: 'edit_file',
      description: 'Edit a file by replacing all occurrences of a string with another string.',
      parameters: z.object({
        filePath: z.string().describe('Relative path to the file to edit'),
        oldString: z.string().describe('String to replace (all occurrences)'),
        newString: z.string().describe('New string to insert')
      })
    },
    {
      name: 'delete_file',
      description: 'Delete a file from the workspace.',
      parameters: z.object({
        filePath: z.string().describe('Relative path to the file to delete')
      })
    }
  ];
}
