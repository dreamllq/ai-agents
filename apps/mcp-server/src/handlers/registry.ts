import {
  FileOperations,
  CommandExecution,
  CodeAnalysis,
  ConversationMemory,
} from '@ai-agents/codegen-agent';
import { loadConfig } from '@ai-agents/core';

class CapabilityRegistryImpl {
  private fileOps?: FileOperations;
  private commandExec?: CommandExecution;
  private codeAnalysis?: CodeAnalysis;
  private memory?: ConversationMemory;
  private workspaceRoot?: string;
  private initialized = false;

  private ensureInitialized() {
    if (!this.initialized) {
      const config = loadConfig({ requireApiKey: false });
      this.workspaceRoot = config.workspacePath;

      this.fileOps = new FileOperations(this.workspaceRoot);
      this.commandExec = new CommandExecution();
      this.codeAnalysis = new CodeAnalysis(this.workspaceRoot);
      this.memory = new ConversationMemory(this.workspaceRoot);
      this.initialized = true;
    }
  }

  async executeTool(toolName: string, params: Record<string, any>): Promise<any> {
    this.ensureInitialized();

    switch (toolName) {
      case 'read_file':
        return await this.fileOps!.readFile(params.filePath);

      case 'create_file':
        return await this.fileOps!.createFile(params.filePath, params.content);

      case 'edit_file':
        return await this.fileOps!.editFile(
          params.filePath,
          params.oldString,
          params.newString
        );

      case 'delete_file':
        return await this.fileOps!.deleteFile(params.filePath);

      case 'execute_command':
        return await this.commandExec!.execute(params.command);

      case 'search_code':
        return await this.codeAnalysis!.searchCode(params.pattern, {
          filePattern: params.filePattern,
          maxResults: params.maxResults,
          caseInsensitive: params.caseInsensitive,
          searchPath: params.searchPath,
        });

      case 'find_definition':
        return await this.codeAnalysis!.findDefinition(params.name);

      case 'list_symbols':
        return await this.codeAnalysis!.listSymbols(params.filePath);

      case 'save_memory':
        return await this.memory!.saveMemory(
          params.sessionId,
          params.key,
          params.value
        );

      case 'load_memory':
        return await this.memory!.loadMemory(params.sessionId, params.key);

      case 'clear_memory':
        return await this.memory!.clearMemory(params.sessionId);

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }
}

export const registry = new CapabilityRegistryImpl();
