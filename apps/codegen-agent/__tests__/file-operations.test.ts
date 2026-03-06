import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs/promises';
import * as path from 'path';
import { FileOperations } from '../src/capabilities/file-operations.js';
import { SecurityError } from '@ai-agents/core';

describe('FileOperations', () => {
  let fileOps: FileOperations;
  let workspacePath: string;
  let testDir: string;

  beforeEach(async () => {
    // Create a temporary workspace directory for testing
    testDir = path.join(process.cwd(), 'test-workspace-' + Date.now());
    await fs.mkdir(testDir, { recursive: true });
    workspacePath = testDir;
    fileOps = new FileOperations(workspacePath);
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('read_file', () => {
    test('should read file within workspace', async () => {
      const filePath = path.join(workspacePath, 'test.txt');
      const content = 'Hello, World!';
      await fs.writeFile(filePath, content);

      const result = await fileOps.readFile('test.txt');
      expect(result).toBe(content);
    });

    test('should read file from subdirectory', async () => {
      const subDir = path.join(workspacePath, 'subdir');
      await fs.mkdir(subDir, { recursive: true });
      const filePath = path.join(subDir, 'nested.txt');
      const content = 'Nested content';
      await fs.writeFile(filePath, content);

      const result = await fileOps.readFile('subdir/nested.txt');
      expect(result).toBe(content);
    });

    test('should block path traversal attack with ../', async () => {
      const outsideFile = path.join(path.dirname(workspacePath), 'outside.txt');
      await fs.writeFile(outsideFile, 'Outside content');

      try {
        await fileOps.readFile('../outside.txt');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_PATH_TRAVERSAL');
      }

      // Cleanup
      await fs.unlink(outsideFile);
    });

    test('should block absolute path outside workspace', async () => {
      const outsideFile = '/tmp/outside-workspace-' + Date.now() + '.txt';
      await fs.writeFile(outsideFile, 'Outside content');

      try {
        await fileOps.readFile(outsideFile);
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_WORKSPACE_VIOLATION');
      }

      // Cleanup
      await fs.unlink(outsideFile);
    });

    test('should handle file not found gracefully', async () => {
      try {
        await fileOps.readFile('nonexistent.txt');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('File not found');
      }
    });

    test('should handle permission denied gracefully', async () => {
      const filePath = path.join(workspacePath, 'noperm.txt');
      await fs.writeFile(filePath, 'content');
      await fs.chmod(filePath, 0o000);

      try {
        await fileOps.readFile('noperm.txt');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('Permission denied');
      }

      // Cleanup
      await fs.chmod(filePath, 0o644);
    });
  });

  describe('create_file', () => {
    test('should create file in workspace', async () => {
      const content = 'New file content';
      await fileOps.createFile('new.txt', content);

      const filePath = path.join(workspacePath, 'new.txt');
      const result = await fs.readFile(filePath, 'utf-8');
      expect(result).toBe(content);
    });

    test('should create file in subdirectory', async () => {
      const content = 'Nested file';
      await fileOps.createFile('subdir/nested.txt', content);

      const filePath = path.join(workspacePath, 'subdir', 'nested.txt');
      const result = await fs.readFile(filePath, 'utf-8');
      expect(result).toBe(content);
    });

    test('should block path traversal in create', async () => {
      try {
        await fileOps.createFile('../outside.txt', 'content');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_PATH_TRAVERSAL');
      }
    });

    test('should block absolute path in create', async () => {
      try {
        await fileOps.createFile('/tmp/outside.txt', 'content');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_WORKSPACE_VIOLATION');
      }
    });
  });

  describe('edit_file', () => {
    test('should edit file preserving unchanged content', async () => {
      const original = 'Line 1\nLine 2\nLine 3';
      const filePath = path.join(workspacePath, 'edit.txt');
      await fs.writeFile(filePath, original);

      await fileOps.editFile('edit.txt', 'Line 2', 'Line 2 MODIFIED');

      const result = await fs.readFile(filePath, 'utf-8');
      expect(result).toBe('Line 1\nLine 2 MODIFIED\nLine 3');
    });

    test('should handle multiple occurrences', async () => {
      const original = 'foo bar foo baz foo';
      const filePath = path.join(workspacePath, 'multi.txt');
      await fs.writeFile(filePath, original);

      await fileOps.editFile('multi.txt', 'foo', 'QUX');

      const result = await fs.readFile(filePath, 'utf-8');
      expect(result).toBe('QUX bar QUX baz QUX');
    });

    test('should throw error if old string not found', async () => {
      const original = 'Some content';
      const filePath = path.join(workspacePath, 'noedit.txt');
      await fs.writeFile(filePath, original);

      try {
        await fileOps.editFile('noedit.txt', 'NOT_PRESENT', 'new');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('not found in file');
      }
    });

    test('should block path traversal in edit', async () => {
      try {
        await fileOps.editFile('../outside.txt', 'old', 'new');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_PATH_TRAVERSAL');
      }
    });
  });

  describe('delete_file', () => {
    test('should delete file from workspace', async () => {
      const filePath = path.join(workspacePath, 'delete.txt');
      await fs.writeFile(filePath, 'content');

      await fileOps.deleteFile('delete.txt');

      const exists = await fs.access(filePath).then(() => true).catch(() => false);
      expect(exists).toBe(false);
    });

    test('should handle file not found in delete', async () => {
      try {
        await fileOps.deleteFile('nonexistent.txt');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('File not found');
      }
    });

    test('should block path traversal in delete', async () => {
      const outsideFile = path.join(path.dirname(workspacePath), 'outside.txt');
      await fs.writeFile(outsideFile, 'content');

      try {
        await fileOps.deleteFile('../outside.txt');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_PATH_TRAVERSAL');
      }

      // Cleanup
      await fs.unlink(outsideFile);
    });
  });

  describe('workspace validation', () => {
    test('should block symlink pointing outside workspace', async () => {
      const outsideDir = path.join(path.dirname(workspacePath), 'outside-dir');
      await fs.mkdir(outsideDir, { recursive: true });
      const outsideFile = path.join(outsideDir, 'target.txt');
      await fs.writeFile(outsideFile, 'outside');

      const symlinkPath = path.join(workspacePath, 'link');
      await fs.symlink(outsideFile, symlinkPath);

      try {
        await fileOps.readFile('link');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(SecurityError);
        expect((error as SecurityError).code).toBe('SEC_SYMLINK_VIOLATION');
      }

      // Cleanup
      await fs.unlink(symlinkPath);
      await fs.rm(outsideDir, { recursive: true, force: true });
    });

    test('should allow symlink within workspace', async () => {
      const targetFile = path.join(workspacePath, 'target.txt');
      await fs.writeFile(targetFile, 'content');

      const symlinkPath = path.join(workspacePath, 'link');
      await fs.symlink(targetFile, symlinkPath);

      const result = await fileOps.readFile('link');
      expect(result).toBe('content');

      // Cleanup
      await fs.unlink(symlinkPath);
    });

    test('should validate workspace boundary with complex paths', async () => {
      // Try various path traversal attempts
      const maliciousPaths = [
        '../../etc/passwd',
        '../../../etc/passwd',
        './../../etc/passwd',
        './../../../etc/passwd',
      ];

      for (const malPath of maliciousPaths) {
        try {
          await fileOps.readFile(malPath);
          expect(true).toBe(false); // Should not reach here
        } catch (error) {
          expect(error).toBeInstanceOf(SecurityError);
        }
      }
    });
  });
});
