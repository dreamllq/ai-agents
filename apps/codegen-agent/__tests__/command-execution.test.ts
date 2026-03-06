/**
 * Tests for Command Execution Capability
 * 
 * Tests whitelist-based command execution with timeout enforcement
 */

import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { CommandExecution } from '../src/capabilities/command-execution.js';
import { SecurityError, ValidationError } from '@ai-agents/core';

describe('CommandExecution Capability', () => {
  let commandExecution: CommandExecution;

  beforeEach(() => {
    commandExecution = new CommandExecution();
  });

  describe('whitelisted commands', () => {
    test('should execute git --version successfully', async () => {
      const result = await commandExecution.execute('git --version');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/git version/);
      expect(result.stderr).toBe('');
    });

    test('should execute npm --version successfully', async () => {
      const result = await commandExecution.execute('npm --version');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/\d+\.\d+\.\d+/);
      expect(result.stderr).toBe('');
    });

    test('should execute node --version successfully', async () => {
      const result = await commandExecution.execute('node --version');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/v\d+\.\d+\.\d+/);
      expect(result.stderr).toBe('');
    });

    test('should execute git status with arguments', async () => {
      const result = await commandExecution.execute('git status');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toBeDefined();
    });
  });

  describe('non-whitelisted commands', () => {
    test('should reject non-whitelisted command with SecurityError', async () => {
      expect(async () => {
        await commandExecution.execute('rm -rf /');
      }).toThrow(SecurityError);
    });

    test('should include command name in error message', async () => {
      try {
        await commandExecution.execute('python --version');
        expect.unreachable();
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).message).toContain('python');
        expect((error as SecurityError).message).toContain('not whitelisted');
      }
    });

    test('should reject curl command', async () => {
      expect(async () => {
        await commandExecution.execute('curl https://example.com');
      }).toThrow(SecurityError);
    });
  });

  describe('command failures', () => {
    test('should return exit code and stderr for failed git command', async () => {
      const result = await commandExecution.execute('git nonexistent-command');
      
      expect(result.exitCode).not.toBe(0);
      expect(result.stderr).toBeDefined();
      expect(result.stderr.length).toBeGreaterThan(0);
    });

    test('should return exit code 1 for invalid npm command', async () => {
      const result = await commandExecution.execute('npm invalid-command-xyz');
      
      expect(result.exitCode).toBe(1);
      expect(result.stderr).toBeDefined();
    });
  });

  describe('timeout enforcement', () => {
    test('should timeout command exceeding timeout limit', async () => {
      const customExecution = new CommandExecution({ 
        whitelist: ['sleep'],
        timeout: 2000 
      });
      const startTime = Date.now();
      
      try {
        await customExecution.execute('sleep 5');
        expect.unreachable();
      } catch (error) {
        const elapsed = Date.now() - startTime;
        
        expect(elapsed).toBeLessThan(5000);
        expect(elapsed).toBeGreaterThanOrEqual(1900);
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('timed out');
      }
    });

    test('should complete command within timeout', async () => {
      const customExecution = new CommandExecution({ whitelist: ['sleep'] });
      const result = await customExecution.execute('sleep 0.1');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toBe('');
      expect(result.stderr).toBe('');
    });
  });

  describe('whitelist configuration', () => {
    test('should use default whitelist when not configured', () => {
      const defaultWhitelist = commandExecution.getWhitelist();
      
      expect(defaultWhitelist).toContain('git');
      expect(defaultWhitelist).toContain('npm');
      expect(defaultWhitelist).toContain('node');
      expect(defaultWhitelist).toContain('bun');
      expect(defaultWhitelist).toContain('tsc');
    });

    test('should allow custom whitelist configuration', () => {
      const customWhitelist = ['git', 'npm', 'custom-tool'];
      const customExecution = new CommandExecution({ whitelist: customWhitelist });
      
      expect(customExecution.getWhitelist()).toEqual(customWhitelist);
    });

    test('should use custom whitelist for validation', async () => {
      const customExecution = new CommandExecution({ 
        whitelist: ['echo'] 
      });
      
      const result = await customExecution.execute('echo "test"');
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toBe('"test"');
      
      expect(async () => {
        await customExecution.execute('git --version');
      }).toThrow(SecurityError);
    });
  });

  describe('command injection prevention', () => {
    test('should reject command with semicolon injection', async () => {
      expect(async () => {
        await commandExecution.execute('git; rm -rf /');
      }).toThrow(ValidationError);
    });

    test('should reject command with pipe injection', async () => {
      expect(async () => {
        await commandExecution.execute('git | rm -rf /');
      }).toThrow(ValidationError);
    });

    test('should reject command with && injection', async () => {
      expect(async () => {
        await commandExecution.execute('git && rm -rf /');
      }).toThrow(ValidationError);
    });

    test('should reject command with || injection', async () => {
      expect(async () => {
        await commandExecution.execute('git || rm -rf /');
      }).toThrow(ValidationError);
    });

    test('should reject command with backticks', async () => {
      expect(async () => {
        await commandExecution.execute('git `rm -rf /`');
      }).toThrow(ValidationError);
    });

    test('should reject command with $() substitution', async () => {
      expect(async () => {
        await commandExecution.execute('git $(rm -rf /)');
      }).toThrow(ValidationError);
    });

    test('should reject command with newline injection', async () => {
      expect(async () => {
        await commandExecution.execute('git\nrm -rf /');
      }).toThrow(ValidationError);
    });

    test('should include injection attempt details in error', async () => {
      try {
        await commandExecution.execute('git; rm -rf /');
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect((error as ValidationError).message).toContain('injection');
        expect((error as ValidationError).details).toBeDefined();
      }
    });
  });

  describe('tool integration', () => {
    test('should provide LangChain tool', () => {
      const tool = commandExecution.getTool();
      
      expect(tool).toBeDefined();
      expect(tool.name).toBe('execute_command');
      expect(tool.description).toContain('Execute whitelisted');
    });

    test('tool should have proper schema', () => {
      const tool = commandExecution.getTool();
      
      expect(tool.schema).toBeDefined();
    });

    test('tool should execute command when invoked', async () => {
      const tool = commandExecution.getTool();
      
      const result = await tool.invoke({ command: 'git --version' });
      
      expect(result).toBeDefined();
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/git version/);
    });
  });

  describe('edge cases', () => {
    test('should handle empty command', async () => {
      expect(async () => {
        await commandExecution.execute('');
      }).toThrow(ValidationError);
    });

    test('should handle whitespace-only command', async () => {
      expect(async () => {
        await commandExecution.execute('   ');
      }).toThrow(ValidationError);
    });

    test('should trim command before processing', async () => {
      const result = await commandExecution.execute('  git --version  ');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/git version/);
    });

    test('should handle command with extra whitespace between args', async () => {
      const result = await commandExecution.execute('git  --version');
      
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/git version/);
    });
  });
});
