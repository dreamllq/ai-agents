import path from 'path';
import fs from 'fs';
import { SecurityError } from '../errors/index.js';
import { ErrorCodes } from '../errors/index.js';

const DANGEROUS_COMMAND_PATTERNS = [
  ';',   // Command separator
  '|',   // Pipe
  '`',   // Command substitution
  '$(',  // Command substitution
  '&&',  // Conditional execution
  '||',  // Conditional execution
  '\n',  // Newline injection
  '\r',  // Carriage return injection
];

export function validatePath(requestedPath: string, workspaceRoot: string): string {
  if (!requestedPath || !workspaceRoot) {
    throw new SecurityError('Invalid path or workspace root', ErrorCodes.INVALID_PATH);
  }
  
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(requestedPath);
  } catch {
    throw new SecurityError('Invalid path encoding', ErrorCodes.INVALID_PATH);
  }
  
  const resolved = path.resolve(workspaceRoot, decodedPath);
  const relative = path.relative(workspaceRoot, resolved);
  
  if (relative.startsWith('..') || path.isAbsolute(decodedPath)) {
    throw new SecurityError(
      `Path traversal attempt detected: path resolves outside workspace`,
      ErrorCodes.PATH_TRAVERSAL
    );
  }
  
  let currentPath = workspaceRoot;
  const pathParts = relative.split(path.sep);
  
  for (const part of pathParts) {
    if (!part) continue;
    
    currentPath = path.join(currentPath, part);
    
    if (fs.existsSync(currentPath)) {
      const realPath = fs.realpathSync(currentPath);
      const realRelative = path.relative(workspaceRoot, realPath);
      if (realRelative.startsWith('..')) {
        throw new SecurityError(
          `Symlink points outside workspace: ${part}`,
          ErrorCodes.PATH_TRAVERSAL
        );
      }
    }
  }
  
  return resolved;
}

export function validateCommand(command: string, whitelist: string[]): void {
  if (!command || typeof command !== 'string') {
    throw new SecurityError('Invalid command', ErrorCodes.INVALID_COMMAND);
  }
  
  if (!Array.isArray(whitelist) || whitelist.length === 0) {
    throw new SecurityError('Invalid command whitelist', ErrorCodes.INVALID_COMMAND);
  }
  
  const trimmedCommand = command.trim();
  
  if (!trimmedCommand) {
    throw new SecurityError('Empty command', ErrorCodes.INVALID_COMMAND);
  }
  
  if (DANGEROUS_COMMAND_PATTERNS.some(pattern => command.includes(pattern))) {
    throw new SecurityError(
      'Command injection attempt detected',
      ErrorCodes.COMMAND_INJECTION
    );
  }
  
  const baseCommand = trimmedCommand.split(/\s+/)[0];
  const normalizedWhitelist = whitelist.map(c => c.toLowerCase());
  
  if (!normalizedWhitelist.includes(baseCommand.toLowerCase())) {
    throw new SecurityError(
      `Command '${baseCommand}' not in whitelist`,
      ErrorCodes.COMMAND_NOT_WHITELISTED
    );
  }
}
