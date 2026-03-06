import * as fs from 'fs/promises';
import * as path from 'path';
import { tool } from 'langchain';
import { z } from 'zod';
import { SecurityError } from '@ai-agents/core';

interface SearchResult {
  file: string;
  line: number;
  content: string;
}

interface DefinitionResult {
  file: string;
  line: number;
  column: number;
  type: string;
  name: string;
}

interface SymbolInfo {
  name: string;
  type: string;
  line: number;
}

interface SearchOptions {
  filePattern?: string;
  maxResults?: number;
  caseInsensitive?: boolean;
  searchPath?: string;
}

const SKIP_DIRS = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt'];
const BINARY_EXTENSIONS = [
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg',
  '.pdf', '.zip', '.tar', '.gz',
  '.mp3', '.mp4', '.avi', '.mov',
  '.exe', '.dll', '.so', '.dylib',
  '.class', '.jar', '.war'
];

export class CodeAnalysis {
  private workspaceRoot: string;

  constructor(workspaceRoot: string) {
    this.workspaceRoot = path.resolve(workspaceRoot);
  }

  private validatePath(filePath: string): string {
    if (filePath.includes('..')) {
      throw new SecurityError(
        'Path traversal detected',
        'SEC_PATH_TRAVERSAL'
      );
    }

    if (path.isAbsolute(filePath)) {
      throw new SecurityError(
        'Absolute paths not allowed',
        'SEC_WORKSPACE_VIOLATION'
      );
    }

    const absolutePath = path.resolve(this.workspaceRoot, filePath);

    if (!absolutePath.startsWith(this.workspaceRoot)) {
      throw new SecurityError(
        'Path escapes workspace',
        'SEC_WORKSPACE_VIOLATION'
      );
    }

    return absolutePath;
  }

  private isBinaryFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return BINARY_EXTENSIONS.includes(ext);
  }

  private matchesPattern(filePath: string, pattern: string): boolean {
    if (!pattern || pattern === '*') return true;
    
    const regexPattern = pattern
      .replace(/\./g, '\\.')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    
    const regex = new RegExp(`^${regexPattern}$`);
    return regex.test(path.basename(filePath));
  }

  private async readDirectory(
    dirPath: string,
    relativePath: string = ''
  ): Promise<string[]> {
    const files: string[] = [];
    
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        const relPath = path.join(relativePath, entry.name);
        
        if (entry.isDirectory()) {
          if (!SKIP_DIRS.includes(entry.name)) {
            const subFiles = await this.readDirectory(fullPath, relPath);
            files.push(...subFiles);
          }
        } else if (entry.isFile() && !this.isBinaryFile(entry.name)) {
          files.push(relPath);
        }
      }
    } catch (error) {
      // Skip directories we can't read
    }
    
    return files;
  }

  async searchCode(pattern: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const {
      filePattern = '*',
      maxResults = 100,
      caseInsensitive = false,
      searchPath = ''
    } = options;

    const results: SearchResult[] = [];
    
    let searchRoot: string;
    if (searchPath) {
      const validatedPath = this.validatePath(searchPath);
      searchRoot = validatedPath;
    } else {
      searchRoot = this.workspaceRoot;
    }

    const regexFlags = caseInsensitive ? 'gi' : 'g';
    let regex: RegExp;
    
    try {
      regex = new RegExp(pattern, regexFlags);
    } catch (error) {
      throw new Error(`Invalid regex pattern: ${pattern}`);
    }

    const files = await this.readDirectory(searchRoot);
    
    for (const relPath of files) {
      if (!this.matchesPattern(relPath, filePattern)) continue;
      if (results.length >= maxResults) break;

      const absolutePath = path.resolve(searchRoot, relPath);
      
      try {
        const content = await fs.readFile(absolutePath, 'utf-8');
        const lines = content.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          if (results.length >= maxResults) break;
          
          const line = lines[i];
          const matches = line.match(regex);
          
          if (matches) {
            results.push({
              file: searchPath ? path.join(searchPath, relPath) : relPath,
              line: i + 1,
              content: line.trim()
            });
          }
        }
      } catch (error) {
        // Skip files we can't read
      }
    }
    
    return results;
  }

  async findDefinition(name: string): Promise<DefinitionResult[]> {
    const results: DefinitionResult[] = [];
    
    const patterns = [
      { regex: new RegExp(`(?:export\\s+)?function\\s+(${name})\\s*[<(]`), type: 'function' },
      { regex: new RegExp(`(?:export\\s+)?async\\s+function\\s+(${name})\\s*[<(]`), type: 'function' },
      { regex: new RegExp(`(?:export\\s+)?class\\s+(${name})\\s*[{<(]`), type: 'class' },
      { regex: new RegExp(`(?:export\\s+)?interface\\s+(${name})\\s*[{]`), type: 'interface' },
      { regex: new RegExp(`(?:export\\s+)?type\\s+(${name})\\s*=`), type: 'type' },
      { regex: new RegExp(`(?:export\\s+)?const\\s+(${name})\\s*=`), type: 'const' },
      { regex: new RegExp(`(?:export\\s+)?let\\s+(${name})\\s*=`), type: 'let' },
      { regex: new RegExp(`(?:export\\s+)?var\\s+(${name})\\s*=`), type: 'var' },
    ];

    const files = await this.readDirectory(this.workspaceRoot);
    
    for (const relPath of files) {
      const absolutePath = path.resolve(this.workspaceRoot, relPath);
      
      try {
        const content = await fs.readFile(absolutePath, 'utf-8');
        const lines = content.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          
          for (const { regex, type } of patterns) {
            const match = line.match(regex);
            
            if (match && match[1] === name) {
              const nameIndex = line.indexOf(name);
              const column = nameIndex >= 0 ? nameIndex + 1 : 1;
              
              results.push({
                file: relPath,
                line: i + 1,
                column,
                type,
                name
              });
              
              break;
            }
          }
        }
      } catch (error) {
        // Skip files we can't read
      }
    }
    
    return results;
  }

  async listSymbols(filePath: string): Promise<SymbolInfo[]> {
    const absolutePath = this.validatePath(filePath);
    const symbols: SymbolInfo[] = [];
    
    let content: string;
    try {
      content = await fs.readFile(absolutePath, 'utf-8');
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new Error(`File not found: ${filePath}`);
      }
      throw error;
    }
    
    const lines = content.split('\n');
    
    const patterns = [
      { regex: /(?:export\s+)?interface\s+(\w+)/, type: 'interface' },
      { regex: /(?:export\s+)?class\s+(\w+)/, type: 'class' },
      { regex: /(?:export\s+)?function\s+(\w+)/, type: 'function' },
      { regex: /(?:export\s+)?async\s+function\s+(\w+)/, type: 'function' },
      { regex: /(?:public|private|protected)?\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*(?::\s*\w+)?\s*{/g, type: 'method' },
      { regex: /(?:export\s+)?const\s+(\w+)\s*[=:]/, type: 'const' },
      { regex: /(?:export\s+)?let\s+(\w+)\s*[=:]/, type: 'let' },
      { regex: /(?:export\s+)?var\s+(\w+)\s*[=:]/, type: 'var' },
      { regex: /(?:export\s+)?type\s+(\w+)\s*=/, type: 'type' },
    ];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      for (const { regex, type } of patterns) {
        const globalRegex = new RegExp(regex.source, 'g');
        let match;
        
        while ((match = globalRegex.exec(line)) !== null) {
          const name = match[1];
          
          // Filter out common false positives
          if (['if', 'for', 'while', 'switch', 'catch', 'constructor'].includes(name)) {
            continue;
          }
          
          // For methods, make sure we're inside a class
          if (type === 'method') {
            const hasClassContext = this.isInsideClass(lines, i);
            if (!hasClassContext) continue;
          }
          
          symbols.push({
            name,
            type,
            line: i + 1
          });
        }
      }
    }
    
    const uniqueSymbols = symbols.filter((symbol, index, self) =>
      index === self.findIndex(s => s.name === symbol.name && s.line === symbol.line)
    );
    
    return uniqueSymbols.sort((a, b) => a.line - b.line);
  }

  private isInsideClass(lines: string[], lineIndex: number): boolean {
    let braceCount = 0;
    
    for (let i = 0; i <= lineIndex; i++) {
      const line = lines[i];
      
      for (const char of line) {
        if (char === '{') braceCount++;
        if (char === '}') braceCount--;
      }
      
      // Check if we've seen a class declaration and we're inside its braces
      if (line.match(/(?:export\s+)?class\s+\w+/) && braceCount > 0) {
        return true;
      }
    }
    
    return false;
  }

  getSearchCodeTool() {
    return tool(
      async (input: { pattern: string; filePattern?: string; maxResults?: number; caseInsensitive?: boolean }) => {
        return await this.searchCode(input.pattern, {
          filePattern: input.filePattern,
          maxResults: input.maxResults,
          caseInsensitive: input.caseInsensitive
        });
      },
      {
        name: 'search_code',
        description: 'Search for code patterns in the workspace. Returns matching file paths, line numbers, and content.',
        schema: z.object({
          pattern: z.string().describe('Search pattern (regex supported)'),
          filePattern: z.string().optional().describe('File pattern to filter (e.g., "*.ts")'),
          maxResults: z.number().optional().describe('Maximum number of results to return'),
          caseInsensitive: z.boolean().optional().describe('Case-insensitive search')
        })
      }
    );
  }

  getFindDefinitionTool() {
    return tool(
      async (input: { name: string }) => {
        return await this.findDefinition(input.name);
      },
      {
        name: 'find_definition',
        description: 'Find definitions of functions, classes, interfaces, or variables by name. Returns file locations and types.',
        schema: z.object({
          name: z.string().describe('Name of the symbol to find')
        })
      }
    );
  }

  getListSymbolsTool() {
    return tool(
      async (input: { filePath: string }) => {
        return await this.listSymbols(input.filePath);
      },
      {
        name: 'list_symbols',
        description: 'List all symbols (functions, classes, interfaces, variables) in a file.',
        schema: z.object({
          filePath: z.string().describe('Path to the file to analyze')
        })
      }
    );
  }
}
