import { z } from 'zod';
import { Tool } from '@ai-agents/core';

export function getAnalysisTools(): Tool[] {
  return [
    {
      name: 'search_code',
      description: 'Search for code patterns in the workspace. Returns matching file paths, line numbers, and content.',
      parameters: z.object({
        pattern: z.string().describe('Search pattern (regex supported)'),
        filePattern: z.string().optional().describe('File pattern to filter (e.g., "*.ts")'),
        maxResults: z.number().optional().describe('Maximum number of results to return'),
        caseInsensitive: z.boolean().optional().describe('Case-insensitive search')
      })
    },
    {
      name: 'find_definition',
      description: 'Find definitions of functions, classes, interfaces, or variables by name. Returns file locations and types.',
      parameters: z.object({
        name: z.string().describe('Name of the symbol to find')
      })
    },
    {
      name: 'list_symbols',
      description: 'List all symbols (functions, classes, interfaces, variables) in a file.',
      parameters: z.object({
        filePath: z.string().describe('Path to the file to analyze')
      })
    }
  ];
}
