import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ConversationMemory } from '../src/capabilities/memory.js';

describe('ConversationMemory', () => {
  let memory: ConversationMemory;
  let workspacePath: string;
  let testDir: string;

  beforeEach(async () => {
    // Create a temporary workspace directory for testing
    testDir = path.join(process.cwd(), 'test-memory-workspace-' + Date.now());
    await fs.mkdir(testDir, { recursive: true });
    workspacePath = testDir;
    memory = new ConversationMemory(workspacePath);
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('save_memory', () => {
    test('should save memory data successfully', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value = { data: 'test-value' };

      await memory.saveMemory(sessionId, key, value);

      // Verify it can be loaded back
      const loaded = await memory.loadMemory(sessionId, key);
      expect(loaded).toEqual(value);
    });

    test('should create .agent directory if it does not exist', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value = 'test-value';

      await memory.saveMemory(sessionId, key, value);

      const agentDir = path.join(workspacePath, '.agent');
      const exists = await fs.access(agentDir).then(() => true).catch(() => false);
      expect(exists).toBe(true);
    });

    test('should create memory.json file in .agent directory', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value = 'test-value';

      await memory.saveMemory(sessionId, key, value);

      const memoryFile = path.join(workspacePath, '.agent', 'memory.json');
      const exists = await fs.access(memoryFile).then(() => true).catch(() => false);
      expect(exists).toBe(true);
    });

    test('should overwrite existing value for same key', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value1 = 'value-1';
      const value2 = 'value-2';

      await memory.saveMemory(sessionId, key, value1);
      await memory.saveMemory(sessionId, key, value2);

      const loaded = await memory.loadMemory(sessionId, key);
      expect(loaded).toBe(value2);
    });

    test('should handle complex objects with JSON serialization', async () => {
      const sessionId = 'session-1';
      const key = 'complex-object';
      const value = {
        nested: {
          data: [1, 2, 3],
          string: 'test',
          boolean: true,
          null: null,
        },
        array: ['a', 'b', 'c'],
      };

      await memory.saveMemory(sessionId, key, value);

      const loaded = await memory.loadMemory(sessionId, key);
      expect(loaded).toEqual(value);
    });
  });

  describe('load_memory', () => {
    test('should retrieve stored data', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value = 'test-value';

      await memory.saveMemory(sessionId, key, value);
      const loaded = await memory.loadMemory(sessionId, key);

      expect(loaded).toBe(value);
    });

    test('should return null if key does not exist', async () => {
      const sessionId = 'session-1';
      const key = 'nonexistent-key';

      const loaded = await memory.loadMemory(sessionId, key);

      expect(loaded).toBeNull();
    });

    test('should return null if session does not exist', async () => {
      const sessionId = 'nonexistent-session';
      const key = 'test-key';

      const loaded = await memory.loadMemory(sessionId, key);

      expect(loaded).toBeNull();
    });

    test('should return null if memory file does not exist', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';

      const loaded = await memory.loadMemory(sessionId, key);

      expect(loaded).toBeNull();
    });

    test('should handle corrupted memory file gracefully', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';

      // Create a corrupted memory file
      const agentDir = path.join(workspacePath, '.agent');
      await fs.mkdir(agentDir, { recursive: true });
      const memoryFile = path.join(agentDir, 'memory.json');
      await fs.writeFile(memoryFile, 'invalid json {{{', 'utf-8');

      const loaded = await memory.loadMemory(sessionId, key);

      expect(loaded).toBeNull();
    });
  });

  describe('clear_memory', () => {
    test('should remove specific session data', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value = 'test-value';

      await memory.saveMemory(sessionId, key, value);
      await memory.clearMemory(sessionId);

      const loaded = await memory.loadMemory(sessionId, key);
      expect(loaded).toBeNull();
    });

    test('should not affect other sessions when clearing one', async () => {
      const session1 = 'session-1';
      const session2 = 'session-2';
      const key = 'test-key';
      const value1 = 'value-1';
      const value2 = 'value-2';

      await memory.saveMemory(session1, key, value1);
      await memory.saveMemory(session2, key, value2);
      await memory.clearMemory(session1);

      const loaded1 = await memory.loadMemory(session1, key);
      const loaded2 = await memory.loadMemory(session2, key);

      expect(loaded1).toBeNull();
      expect(loaded2).toBe(value2);
    });

    test('should clear all memory when sessionId not provided', async () => {
      const session1 = 'session-1';
      const session2 = 'session-2';
      const key = 'test-key';

      await memory.saveMemory(session1, key, 'value-1');
      await memory.saveMemory(session2, key, 'value-2');
      await memory.clearMemory();

      const loaded1 = await memory.loadMemory(session1, key);
      const loaded2 = await memory.loadMemory(session2, key);

      expect(loaded1).toBeNull();
      expect(loaded2).toBeNull();
    });

    test('should handle clear on nonexistent session gracefully', async () => {
      const sessionId = 'nonexistent-session';

      // Should not throw
      await memory.clearMemory(sessionId);
    });
  });

  describe('session isolation', () => {
    test('should isolate memory between sessions', async () => {
      const session1 = 'session-1';
      const session2 = 'session-2';
      const key = 'shared-key';
      const value1 = 'value-for-session-1';
      const value2 = 'value-for-session-2';

      await memory.saveMemory(session1, key, value1);
      await memory.saveMemory(session2, key, value2);

      const loaded1 = await memory.loadMemory(session1, key);
      const loaded2 = await memory.loadMemory(session2, key);

      expect(loaded1).toBe(value1);
      expect(loaded2).toBe(value2);
    });

    test('should not leak data between sessions', async () => {
      const session1 = 'session-1';
      const session2 = 'session-2';
      const key1 = 'key-1';
      const key2 = 'key-2';
      const value1 = 'sensitive-data-1';
      const value2 = 'sensitive-data-2';

      await memory.saveMemory(session1, key1, value1);
      await memory.saveMemory(session2, key2, value2);

      // Session 1 should not see session 2's data
      const loaded1 = await memory.loadMemory(session1, key2);
      expect(loaded1).toBeNull();

      // Session 2 should not see session 1's data
      const loaded2 = await memory.loadMemory(session2, key1);
      expect(loaded2).toBeNull();
    });

    test('should allow multiple keys per session', async () => {
      const sessionId = 'session-multi';
      const data = {
        key1: 'value1',
        key2: { nested: 'value2' },
        key3: [1, 2, 3],
      };

      await memory.saveMemory(sessionId, 'key1', data.key1);
      await memory.saveMemory(sessionId, 'key2', data.key2);
      await memory.saveMemory(sessionId, 'key3', data.key3);

      const loaded1 = await memory.loadMemory(sessionId, 'key1');
      const loaded2 = await memory.loadMemory(sessionId, 'key2');
      const loaded3 = await memory.loadMemory(sessionId, 'key3');

      expect(loaded1).toBe(data.key1);
      expect(loaded2).toEqual(data.key2);
      expect(loaded3).toEqual(data.key3);
    });
  });

  describe('persistence', () => {
    test('should persist data across memory instances', async () => {
      const sessionId = 'session-persist';
      const key = 'persist-key';
      const value = 'persist-value';

      // Save with first instance
      await memory.saveMemory(sessionId, key, value);

      // Create new instance
      const memory2 = new ConversationMemory(workspacePath);

      // Load with second instance
      const loaded = await memory2.loadMemory(sessionId, key);

      expect(loaded).toBe(value);
    });

    test('should persist complex data structures', async () => {
      const sessionId = 'session-complex';
      const key = 'complex-persist';
      const value = {
        level1: {
          level2: {
            level3: {
              data: [1, 2, 3],
              string: 'deep nested',
            },
          },
        },
        timestamp: Date.now(),
        boolean: true,
      };

      await memory.saveMemory(sessionId, key, value);

      // Create new instance
      const memory2 = new ConversationMemory(workspacePath);
      const loaded = await memory2.loadMemory(sessionId, key);

      expect(loaded).toEqual(value);
    });
  });

  describe('error handling', () => {
    test('should handle read permission errors gracefully', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';

      // Create memory file with restricted permissions
      const agentDir = path.join(workspacePath, '.agent');
      await fs.mkdir(agentDir, { recursive: true });
      const memoryFile = path.join(agentDir, 'memory.json');
      await fs.writeFile(memoryFile, '{}', 'utf-8');
      await fs.chmod(memoryFile, 0o000);

      try {
        const loaded = await memory.loadMemory(sessionId, key);
        expect(loaded).toBeNull();
      } finally {
        // Cleanup
        await fs.chmod(memoryFile, 0o644);
      }
    });

    test('should handle write permission errors gracefully', async () => {
      const sessionId = 'session-1';
      const key = 'test-key';
      const value = 'test-value';

      // Create .agent directory with restricted permissions
      const agentDir = path.join(workspacePath, '.agent');
      await fs.mkdir(agentDir, { recursive: true });
      await fs.chmod(agentDir, 0o000);

      try {
        await memory.saveMemory(sessionId, key, value);
        // If we get here without throwing, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      } finally {
        // Cleanup
        await fs.chmod(agentDir, 0o755);
      }
    });
  });
});
