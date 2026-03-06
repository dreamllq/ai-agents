import { Tool } from '@ai-agents/core';
import { getFileTools } from './file-tools.js';
import { getCommandTools } from './command-tools.js';
import { getAnalysisTools } from './analysis-tools.js';
import { getMemoryTools } from './memory-tools.js';

export function getAllTools(): Tool[] {
  return [
    ...getFileTools(),
    ...getCommandTools(),
    ...getAnalysisTools(),
    ...getMemoryTools()
  ];
}

export { getFileTools } from './file-tools.js';
export { getCommandTools } from './command-tools.js';
export { getAnalysisTools } from './analysis-tools.js';
export { getMemoryTools } from './memory-tools.js';
