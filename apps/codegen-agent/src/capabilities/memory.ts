import * as fs from 'fs/promises';
import * as path from 'path';

interface MemoryData {
  [sessionId: string]: {
    [key: string]: unknown;
  };
}

export class ConversationMemory {
  private workspaceRoot: string;
  private memoryFilePath: string;

  constructor(workspaceRoot: string) {
    this.workspaceRoot = path.resolve(workspaceRoot);
    this.memoryFilePath = path.join(this.workspaceRoot, '.agent', 'memory.json');
  }

  private async ensureMemoryFile(): Promise<void> {
    const agentDir = path.dirname(this.memoryFilePath);
    await fs.mkdir(agentDir, { recursive: true });

    try {
      await fs.access(this.memoryFilePath);
    } catch {
      await fs.writeFile(this.memoryFilePath, JSON.stringify({}, null, 2), 'utf-8');
    }
  }

  private async loadMemoryData(): Promise<MemoryData> {
    try {
      const content = await fs.readFile(this.memoryFilePath, 'utf-8');
      return JSON.parse(content) as MemoryData;
    } catch {
      return {};
    }
  }

  private async saveMemoryData(data: MemoryData): Promise<void> {
    await this.ensureMemoryFile();
    await fs.writeFile(this.memoryFilePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async saveMemory(sessionId: string, key: string, value: unknown): Promise<void> {
    const data = await this.loadMemoryData();

    if (!data[sessionId]) {
      data[sessionId] = {};
    }

    data[sessionId][key] = value;
    await this.saveMemoryData(data);
  }

  async loadMemory(sessionId: string, key: string): Promise<unknown | null> {
    try {
      const data = await this.loadMemoryData();
      return data[sessionId]?.[key] ?? null;
    } catch {
      return null;
    }
  }

  async clearMemory(sessionId?: string): Promise<void> {
    if (!sessionId) {
      await this.saveMemoryData({});
      return;
    }

    const data = await this.loadMemoryData();
    delete data[sessionId];
    await this.saveMemoryData(data);
  }
}
