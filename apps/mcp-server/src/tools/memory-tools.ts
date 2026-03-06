import { z } from 'zod';
import { Tool } from '@ai-agents/core';

export function getMemoryTools(): Tool[] {
  return [
    {
      name: 'save_memory',
      description: 'Save data to persistent memory storage with session isolation. Data persists across conversation sessions.',
      parameters: z.object({
        sessionId: z.string().describe('Unique session identifier for data isolation'),
        key: z.string().describe('Key to store the data under'),
        value: z.any().describe('Value to store (can be any JSON-serializable data)')
      })
    },
    {
      name: 'load_memory',
      description: 'Load data from persistent memory storage. Returns null if key or session not found.',
      parameters: z.object({
        sessionId: z.string().describe('Session identifier to load data from'),
        key: z.string().describe('Key to retrieve')
      })
    },
    {
      name: 'clear_memory',
      description: 'Clear memory data. Can clear a specific session or all memory.',
      parameters: z.object({
        sessionId: z.string().optional().describe('Session ID to clear (if omitted, clears all memory)')
      })
    }
  ];
}
