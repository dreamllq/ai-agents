/**
 * Tests for Code Analysis Capability
 * 
 * Tests code search, definition finding, and symbol listing
 */

import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs/promises';
import * as path from 'path';
import { CodeAnalysis } from '../src/capabilities/code-analysis.js';
import { SecurityError } from '@ai-agents/core';

describe('CodeAnalysis Capability', () => {
  let codeAnalysis: CodeAnalysis;
  let workspacePath: string;
  let testDir: string;

  beforeEach(async () => {
    // Create a temporary workspace directory for testing
    testDir = path.join(process.cwd(), 'test-workspace-code-' + Date.now());
    await fs.mkdir(testDir, { recursive: true });
    workspacePath = testDir;
    codeAnalysis = new CodeAnalysis(workspacePath);
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('search_code', () => {
    test('should find matching code in files', async () => {
      // Create test files
      const filePath = path.join(workspacePath, 'test.ts');
      await fs.writeFile(filePath, `
function hello() {
  console.log('Hello, World!');
}

function goodbye() {
  console.log('Goodbye!');
}
`);

      const results = await codeAnalysis.searchCode('console.log');
      
      expect(results.length).toBe(2);
      expect(results[0].file).toBe('test.ts');
      expect(results[0].line).toBe(3);
      expect(results[0].content).toContain("console.log('Hello, World!')");
      expect(results[1].file).toBe('test.ts');
      expect(results[1].line).toBe(7);
      expect(results[1].content).toContain("console.log('Goodbye!')");
    });

    test('should search with regex pattern', async () => {
      const filePath = path.join(workspacePath, 'example.ts');
      await fs.writeFile(filePath, `
const apiKey = '12345';
const password = 'secret';
const token = 'abc123';
`);

      const results = await codeAnalysis.searchCode('const\\s+\\w+\\s*=');
      
      expect(results.length).toBe(3);
      expect(results[0].content).toContain('apiKey');
      expect(results[1].content).toContain('password');
      expect(results[2].content).toContain('token');
    });

    test('should return empty array when no matches found', async () => {
      const filePath = path.join(workspacePath, 'empty.ts');
      await fs.writeFile(filePath, '// No matches here');

      const results = await codeAnalysis.searchCode('nonexistentPattern12345');
      
      expect(results).toEqual([]);
    });

    test('should search recursively in subdirectories', async () => {
      const subDir = path.join(workspacePath, 'src', 'utils');
      await fs.mkdir(subDir, { recursive: true });
      
      await fs.writeFile(path.join(workspacePath, 'root.ts'), 'import { foo } from "./src";');
      await fs.writeFile(path.join(workspacePath, 'src', 'index.ts'), 'export const foo = 42;');
      await fs.writeFile(path.join(subDir, 'helper.ts'), 'export const bar = "test";');

      const results = await codeAnalysis.searchCode('export');
      
      expect(results.length).toBe(2);
      expect(results.some(r => r.file === 'src/index.ts')).toBe(true);
      expect(results.some(r => r.file === 'src/utils/helper.ts')).toBe(true);
    });

    test('should skip node_modules directory', async () => {
      const nodeModules = path.join(workspacePath, 'node_modules', 'package');
      await fs.mkdir(nodeModules, { recursive: true });
      
      await fs.writeFile(path.join(workspacePath, 'app.ts'), 'import lodash from "lodash";');
      await fs.writeFile(path.join(nodeModules, 'index.js'), 'module.exports = {};');

      const results = await codeAnalysis.searchCode('import');
      
      expect(results.length).toBe(1);
      expect(results[0].file).toBe('app.ts');
    });

    test('should skip .git directory', async () => {
      const gitDir = path.join(workspacePath, '.git', 'objects');
      await fs.mkdir(gitDir, { recursive: true });
      
      await fs.writeFile(path.join(workspacePath, 'code.ts'), 'function main() {}');
      await fs.writeFile(path.join(workspacePath, '.git', 'config'), '[core]');

      const results = await codeAnalysis.searchCode('function');
      
      expect(results.length).toBe(1);
      expect(results[0].file).toBe('code.ts');
    });

    test('should handle binary files gracefully', async () => {
      const binaryPath = path.join(workspacePath, 'image.png');
      const buffer = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
      await fs.writeFile(binaryPath, buffer);
      
      await fs.writeFile(path.join(workspacePath, 'text.ts'), 'const x = 1;');

      const results = await codeAnalysis.searchCode('const');
      
      expect(results.length).toBe(1);
      expect(results[0].file).toBe('text.ts');
    });

    test('should handle large files with search depth limit', async () => {
      // Create a file with many lines
      const lines = Array(10000).fill(null).map((_, i) => `// Line ${i}`);
      lines[5000] = 'FIND_ME_TARGET';
      const content = lines.join('\n');
      
      await fs.writeFile(path.join(workspacePath, 'large.ts'), content);

      const results = await codeAnalysis.searchCode('FIND_ME_TARGET');
      
      expect(results.length).toBe(1);
      expect(results[0].line).toBe(5001); // 1-indexed
    });

    test('should filter by file type', async () => {
      await fs.writeFile(path.join(workspacePath, 'script.ts'), 'function test() {}');
      await fs.writeFile(path.join(workspacePath, 'style.css'), '.test { color: red; }');
      await fs.writeFile(path.join(workspacePath, 'data.json'), '{"test": true}');

      const results = await codeAnalysis.searchCode('test', { 
        filePattern: '*.ts' 
      });
      
      expect(results.length).toBe(1);
      expect(results[0].file).toBe('script.ts');
    });

    test('should limit number of results', async () => {
      for (let i = 0; i < 20; i++) {
        await fs.writeFile(path.join(workspacePath, `file${i}.ts`), 'const match = true;');
      }

      const results = await codeAnalysis.searchCode('match', { 
        maxResults: 5 
      });
      
      expect(results.length).toBe(5);
    });

    test('should respect workspace boundaries', async () => {
      const outsideDir = path.join(path.dirname(workspacePath), 'outside-code');
      await fs.mkdir(outsideDir, { recursive: true });
      await fs.writeFile(path.join(outsideDir, 'external.ts'), 'const outside = true;');

      try {
        await codeAnalysis.searchCode('outside', { 
          searchPath: '../outside-code' 
        });
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_PATH_TRAVERSAL');
      }

      // Cleanup
      await fs.rm(outsideDir, { recursive: true, force: true });
    });
  });

  describe('find_definition', () => {
    test('should find function definition', async () => {
      await fs.writeFile(path.join(workspacePath, 'functions.ts'), `
export function calculateSum(a: number, b: number): number {
  return a + b;
}

export async function fetchData(url: string): Promise<any> {
  return fetch(url);
}
`);

      const results = await codeAnalysis.findDefinition('calculateSum');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].file).toBe('functions.ts');
      expect(results[0].line).toBe(2);
      expect(results[0].column).toBe(17);
      expect(results[0].type).toBe('function');
      expect(results[0].name).toBe('calculateSum');
    });

    test('should find class definition', async () => {
      await fs.writeFile(path.join(workspacePath, 'classes.ts'), `
export class UserService {
  private apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
}

export class DatabaseConnection {
  // Implementation
}
`);

      const results = await codeAnalysis.findDefinition('UserService');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].file).toBe('classes.ts');
      expect(results[0].line).toBe(2);
      expect(results[0].type).toBe('class');
      expect(results[0].name).toBe('UserService');
    });

    test('should find interface definition', async () => {
      await fs.writeFile(path.join(workspacePath, 'types.ts'), `
export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Config {
  apiUrl: string;
  timeout: number;
}
`);

      const results = await codeAnalysis.findDefinition('Config');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].file).toBe('types.ts');
      expect(results[0].type).toBe('interface');
      expect(results[0].name).toBe('Config');
    });

    test('should find const variable definition', async () => {
      await fs.writeFile(path.join(workspacePath, 'constants.ts'), `
export const API_BASE_URL = 'https://api.example.com';
export const MAX_RETRIES = 3;
export const DEFAULT_TIMEOUT = 5000;
`);

      const results = await codeAnalysis.findDefinition('MAX_RETRIES');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].file).toBe('constants.ts');
      expect(results[0].type).toBe('const');
      expect(results[0].name).toBe('MAX_RETRIES');
    });

    test('should find multiple definitions with same name', async () => {
      await fs.writeFile(path.join(workspacePath, 'a.ts'), 'export function process() {}');
      await fs.writeFile(path.join(workspacePath, 'b.ts'), 'export class process {}');

      const results = await codeAnalysis.findDefinition('process');
      
      expect(results.length).toBe(2);
      expect(results.some(r => r.file === 'a.ts' && r.type === 'function')).toBe(true);
      expect(results.some(r => r.file === 'b.ts' && r.type === 'class')).toBe(true);
    });

    test('should return empty array when definition not found', async () => {
      await fs.writeFile(path.join(workspacePath, 'code.ts'), 'function test() {}');

      const results = await codeAnalysis.findDefinition('nonexistent');
      
      expect(results).toEqual([]);
    });

    test('should find arrow function definitions', async () => {
      await fs.writeFile(path.join(workspacePath, 'arrows.ts'), `
export const fetchData = async () => {
  return fetch('/api/data');
};

export const calculateTotal = (items: any[]) => {
  return items.reduce((sum, item) => sum + item.value, 0);
};
`);

      const results = await codeAnalysis.findDefinition('fetchData');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].type).toBe('const');
      expect(results[0].name).toBe('fetchData');
    });

    test('should find type alias definitions', async () => {
      await fs.writeFile(path.join(workspacePath, 'types.ts'), `
export type UserId = number;
export type UserStatus = 'active' | 'inactive' | 'pending';
`);

      const results = await codeAnalysis.findDefinition('UserStatus');
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].type).toBe('type');
      expect(results[0].name).toBe('UserStatus');
    });
  });

  describe('list_symbols', () => {
    test('should list all symbols in a file', async () => {
      await fs.writeFile(path.join(workspacePath, 'module.ts'), `
import { something } from 'lib';

export interface Config {
  apiKey: string;
}

export class Service {
  private config: Config;
  
  constructor(config: Config) {
    this.config = config;
  }
  
  public getData(): string {
    return 'data';
  }
  
  private helper(): void {
    // helper
  }
}

export function initialize(config: Config): Service {
  return new Service(config);
}

const DEFAULT_CONFIG: Config = {
  apiKey: 'default'
};
`);

      const symbols = await codeAnalysis.listSymbols('module.ts');
      
      expect(symbols.length).toBeGreaterThan(0);
      
      // Check for interface
      expect(symbols.some(s => s.name === 'Config' && s.type === 'interface')).toBe(true);
      
      // Check for class
      expect(symbols.some(s => s.name === 'Service' && s.type === 'class')).toBe(true);
      
      // Check for methods
      expect(symbols.some(s => s.name === 'getData' && s.type === 'method')).toBe(true);
      expect(symbols.some(s => s.name === 'helper' && s.type === 'method')).toBe(true);
      
      // Check for function
      expect(symbols.some(s => s.name === 'initialize' && s.type === 'function')).toBe(true);
      
      // Check for const
      expect(symbols.some(s => s.name === 'DEFAULT_CONFIG' && s.type === 'const')).toBe(true);
    });

    test('should return symbol line numbers', async () => {
      await fs.writeFile(path.join(workspacePath, 'simple.ts'), `
// Line 2
export function first() {}

// Line 5
export function second() {}

// Line 8
export const value = 42;
`);

      const symbols = await codeAnalysis.listSymbols('simple.ts');
      
      const firstFunc = symbols.find(s => s.name === 'first');
      expect(firstFunc).toBeDefined();
      expect(firstFunc!.line).toBe(3);
      
      const secondFunc = symbols.find(s => s.name === 'second');
      expect(secondFunc).toBeDefined();
      expect(secondFunc!.line).toBe(6);
      
      const valueConst = symbols.find(s => s.name === 'value');
      expect(valueConst).toBeDefined();
      expect(valueConst!.line).toBe(9);
    });

    test('should handle empty file', async () => {
      await fs.writeFile(path.join(workspacePath, 'empty.ts'), '');

      const symbols = await codeAnalysis.listSymbols('empty.ts');
      
      expect(symbols).toEqual([]);
    });

    test('should handle file with no symbols', async () => {
      await fs.writeFile(path.join(workspacePath, 'comments.ts'), `
// Just comments
/* More comments */
// No actual code here
`);

      const symbols = await codeAnalysis.listSymbols('comments.ts');
      
      expect(symbols).toEqual([]);
    });

    test('should handle file not found', async () => {
      try {
        await codeAnalysis.listSymbols('nonexistent.ts');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('File not found');
      }
    });

    test('should handle path traversal attempts', async () => {
      try {
        await codeAnalysis.listSymbols('../outside.ts');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_PATH_TRAVERSAL');
      }
    });

    test('should parse JavaScript files', async () => {
      await fs.writeFile(path.join(workspacePath, 'script.js'), `
function oldStyle() {
  return 'old';
}

const arrowFunc = () => 'arrow';

class ES6Class {
  method() {
    return 'method';
  }
}
`);

      const symbols = await codeAnalysis.listSymbols('script.js');
      
      expect(symbols.length).toBeGreaterThan(0);
      expect(symbols.some(s => s.name === 'oldStyle' && s.type === 'function')).toBe(true);
      expect(symbols.some(s => s.name === 'arrowFunc' && s.type === 'const')).toBe(true);
      expect(symbols.some(s => s.name === 'ES6Class' && s.type === 'class')).toBe(true);
    });
  });

  describe('tool integration', () => {
    test('should provide search_code tool', () => {
      const tool = codeAnalysis.getSearchCodeTool();
      
      expect(tool).toBeDefined();
      expect(tool.name).toBe('search_code');
      expect(tool.description).toContain('Search');
    });

    test('should provide find_definition tool', () => {
      const tool = codeAnalysis.getFindDefinitionTool();
      
      expect(tool).toBeDefined();
      expect(tool.name).toBe('find_definition');
      expect(tool.description).toContain('definition');
    });

    test('should provide list_symbols tool', () => {
      const tool = codeAnalysis.getListSymbolsTool();
      
      expect(tool).toBeDefined();
      expect(tool.name).toBe('list_symbols');
      expect(tool.description).toContain('symbol');
    });

    test('search_code tool should execute search', async () => {
      await fs.writeFile(path.join(workspacePath, 'test.ts'), 'const x = 1;');
      
      const tool = codeAnalysis.getSearchCodeTool();
      const results = await tool.invoke({ pattern: 'const' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
    });

    test('find_definition tool should find definitions', async () => {
      await fs.writeFile(path.join(workspacePath, 'code.ts'), 'function test() {}');
      
      const tool = codeAnalysis.getFindDefinitionTool();
      const results = await tool.invoke({ name: 'test' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
    });

    test('list_symbols tool should list symbols', async () => {
      await fs.writeFile(path.join(workspacePath, 'mod.ts'), 'export const x = 1;');
      
      const tool = codeAnalysis.getListSymbolsTool();
      const results = await tool.invoke({ filePath: 'mod.ts' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('edge cases', () => {
    test('should handle special regex characters in search', async () => {
      await fs.writeFile(path.join(workspacePath, 'regex.ts'), 'const str = "test[0-9]+"');

      const results = await codeAnalysis.searchCode('test\\[0-9\\]+');
      
      expect(results.length).toBe(1);
      expect(results[0].content).toContain('test[0-9]+');
    });

    test('should handle multiline search patterns', async () => {
      await fs.writeFile(path.join(workspacePath, 'multi.ts'), `
function one() {
  return 1;
}

function two() {
  return 2;
}
`);

      const results = await codeAnalysis.searchCode('function');
      
      expect(results.length).toBe(2);
      expect(results.some(r => r.content.includes('function one()'))).toBe(true);
      expect(results.some(r => r.content.includes('function two()'))).toBe(true);
    });

    test('should handle case-insensitive search', async () => {
      await fs.writeFile(path.join(workspacePath, 'case.ts'), `
const API_KEY = 'key';
const api_url = 'url';
const ApiClient = {};
`);

      const results = await codeAnalysis.searchCode('api', { 
        caseInsensitive: true 
      });
      
      expect(results.length).toBe(3);
    });

    test('should handle Unicode in code', async () => {
      await fs.writeFile(path.join(workspacePath, 'unicode.ts'), `
// 用户信息
export const 用户 = 'user';
export const café = 'coffee';
`);

      const results = await codeAnalysis.searchCode('用户');
      
      expect(results.length).toBeGreaterThan(0);
    });

    test('should handle very long lines', async () => {
      const longLine = 'const x = "'.repeat(1000) + 'FIND_ME' + '"'.repeat(1000);
      await fs.writeFile(path.join(workspacePath, 'long.ts'), longLine);

      const results = await codeAnalysis.searchCode('FIND_ME');
      
      expect(results.length).toBe(1);
    });

    test('should handle symlinked files within workspace', async () => {
      const targetPath = path.join(workspacePath, 'target.ts');
      await fs.writeFile(targetPath, 'export const target = true;');
      
      const linkPath = path.join(workspacePath, 'link.ts');
      await fs.symlink(targetPath, linkPath);

      const results = await codeAnalysis.searchCode('target');
      
      expect(results.length).toBeGreaterThan(0);
      
      // Cleanup
      await fs.unlink(linkPath);
    });
  });
});
