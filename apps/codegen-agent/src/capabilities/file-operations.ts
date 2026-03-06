import * as fs from 'fs/promises';
import * as path from 'path';
import { SecurityError } from '@ai-agents/core';

export class FileOperations {
  private workspaceRoot: string;

  constructor(workspaceRoot: string) {
    this.workspaceRoot = path.resolve(workspaceRoot);
  }

  private validatePath(filePath: string): string {
    const absolutePath = path.resolve(this.workspaceRoot, filePath);
    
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

    if (!absolutePath.startsWith(this.workspaceRoot)) {
      throw new SecurityError(
        'Path escapes workspace',
        'SEC_WORKSPACE_VIOLATION'
      );
    }

    return absolutePath;
  }

  private async validateSymlink(absolutePath: string): Promise<void> {
    let stats;
    try {
      stats = await fs.lstat(absolutePath);
    } catch {
      return;
    }

    if (stats.isSymbolicLink()) {
      const realPath = await fs.realpath(absolutePath);
      if (!realPath.startsWith(this.workspaceRoot)) {
        throw new SecurityError(
          'Symlink points outside workspace',
          'SEC_SYMLINK_VIOLATION'
        );
      }
    }
  }

  private handleFileError(error: unknown, filePath: string, operation: string): never {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === 'ENOENT') {
      throw new Error(`File not found: ${filePath}`);
    }
    if (nodeError.code === 'EACCES') {
      throw new Error(`Permission denied: ${filePath}`);
    }
    throw error;
  }

  async readFile(filePath: string): Promise<string> {
    const absolutePath = this.validatePath(filePath);
    await this.validateSymlink(absolutePath);

    try {
      return await fs.readFile(absolutePath, 'utf-8');
    } catch (error) {
      this.handleFileError(error, filePath, 'read');
    }
  }

  async createFile(filePath: string, content: string): Promise<void> {
    const absolutePath = this.validatePath(filePath);
    
    const dir = path.dirname(absolutePath);
    await fs.mkdir(dir, { recursive: true });
    
    await fs.writeFile(absolutePath, content, 'utf-8');
  }

  async editFile(filePath: string, oldString: string, newString: string): Promise<void> {
    const absolutePath = this.validatePath(filePath);
    await this.validateSymlink(absolutePath);

    let content: string;
    try {
      content = await fs.readFile(absolutePath, 'utf-8');
    } catch (error) {
      this.handleFileError(error, filePath, 'read');
    }

    if (!content.includes(oldString)) {
      throw new Error(`String not found in file: "${oldString}"`);
    }

    const newContent = content.split(oldString).join(newString);
    await fs.writeFile(absolutePath, newContent, 'utf-8');
  }

  async deleteFile(filePath: string): Promise<void> {
    const absolutePath = this.validatePath(filePath);
    await this.validateSymlink(absolutePath);

    try {
      await fs.unlink(absolutePath);
    } catch (error) {
      this.handleFileError(error, filePath, 'delete');
    }
  }
}
