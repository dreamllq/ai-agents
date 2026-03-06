# Learnings - AI Agent Template Project

## Project Architecture

### Framework Stack (Three-Layer)

1. **LangChain** - Foundation (primitives, tools, basic agents via `createAgent`)
2. **LangGraph** - Runtime (state management, persistence, streaming)
3. **DeepAgents** - Harness (planning, filesystem, subagents, memory via `createDeepAgent`)

### Project Structure

- **Type**: Monorepo with pnpm workspaces + Turborepo
- **Structure**:
  - `apps/` - Agent applications
    - `apps/codegen-agent/` - Main code generation agent
    - `apps/mcp-server/` - MCP Server for opencode integration
  - `packages/` - Shared packages
    - `packages/core/` - Shared types, utilities, agent base

### Core Capabilities (4)

1. **File Operations** - read, create, edit, delete files with workspace boundary validation
2. **Command Execution** - whitelist-based command execution (git, npm, node, bun, tsc)
3. **Code Analysis** - search code, find definitions, list symbols
4. **Conversation Memory** - file-based persistence (`.agent/memory.json`)

### Security Design

- **Command Whitelist**: git, npm, node, bun, tsc
- **Workspace Isolation**: All file operations validated against workspace root
- **Path Traversal Prevention**: Block `../../`, absolute paths, symlinks
- **Timeout**: 30s for all command execution

### Integration

- **Method**: MCP Server (Model Context Protocol)
- **Methods**: list_tools, call_tool
- **Tool Count**: 10+ tools (file ops: 4, command: 1, code analysis: 2, memory: 2)

## Technical Decisions

### Configuration

- **Method**: Environment variables (.env file)
- **Required Vars**: ANTHROPIC_API_KEY, OPENAI_API_KEY, WORKSPACE_PATH, MCP_PORT
- **Validation**: Fail-fast on missing required vars

### Testing Strategy

- **Framework**: bun test (fast, native TypeScript support)
- **Approach**: TDD (RED → GREEN → REFACTOR)
- **Coverage Target**: ≥80%
- **Test Types**: Unit (mocked), Integration (real API), E2E (full workflow), Security (penetration)

### Error Handling

- **Strategy**: Fail-fast with clear error messages
- **Error Types**: AgentError, SecurityError, ValidationError, MCPError
- **Logging**: Structured JSON to stderr with request ID tracking

## Timestamps

### 2026-03-06T06:13:00Z - Session Start

- Project initialized
- Plan: agent-template
- Session: ses_33e534384ffeMlvYhbxZtmO4Ds
- Worktree: /Users/llq/Documents/origin/ai-agents

### 2026-03-06T06:15:00Z - Monorepo Scaffolding Complete

- **Status**: ✅ Complete
- **Tools**: pnpm v10.30.3, Turborepo v2.8.13, TypeScript v5.9.3
- **Structure**:
  ```
  ai-agents/
  ├── apps/                # Future agent applications
  ├── packages/            # Shared packages
  │   └── core/           # Core utilities and types
  ├── pnpm-workspace.yaml # Workspace configuration
  ├── turbo.json          # Build pipeline configuration
  └── package.json        # Root package with scripts
  ```
- **Scripts**: build, test, dev, lint (all via turbo)
- **Verification**: `pnpm install` succeeded
- **Next**: Wave 2 tasks can now begin (require monorepo structure)

### 2026-03-06T06:16:30Z - Test Infrastructure Setup Complete

- **Testing Framework**: bun test v1.3.10
- **Installation**: bun installed via official installer (curl -fsSL https://bun.sh/install | bash)
- **Binary Location**: ~/.bun/bin/bun
- **Example Test**: /tmp/example.test.ts (verifies test runner works)
- **package.json Script**: "test": "bun test" (updated from turbo test)
- **Built-in Features**:
  - Native TypeScript support
  - Built-in test utilities (expect, test, describe, mock, etc.)
  - Fast test execution (~100ms for simple test)
  - No additional dependencies needed (jest/vitest not required)
- **Verification**: Test runs successfully with 1 pass, 0 fail
- **Note**: bun test will be used for all testing (unit, integration, e2e, security)

### 2026-03-06T14:17:00Z - Core Types Package Created

- Package @ai-agents/core created with type definitions
- Includes: Agent, Tool, Capability, MCP types, capability-specific types, error classes
- TypeScript configuration: ES2022 target, ES modules, strict mode
- No runtime dependencies (types-only package)
- Clean compilation verified with `tsc --noEmit`
- Removed unnecessary section comments - type names are self-documenting

### 2026-03-06T06:17:00Z - TypeScript Configuration Complete

- Installed TypeScript 5.9.3 and @types/node 25.3.5
- Created tsconfig.json with ES2022 target, strict mode, bundler moduleResolution
- Created tsconfig.build.json extending base config for production (no sourcemaps, excludes tests)
- Added "compile" script to package.json (tsc --build) - kept existing "build" for Turborepo
- Root config is base; packages will have their own specific configs with path mappings
- Note: ESLint and Prettier were already installed by another task

## TypeScript Configuration Details

### Base Config (tsconfig.json)

- **Target**: ES2022 for modern features
- **Module**: ESNext with bundler resolution
- **Strict mode**: Enabled for type safety
- **Output**: ./dist directory
- **Declarations**: Enabled with source maps and declaration maps

### Build Config (tsconfig.build.json)

- **Extends**: Base config
- **Production**: Source maps disabled, excludes test files
- **Purpose**: Clean production builds

### Scripts

- `pnpm compile`: Root-level TypeScript compilation
- `pnpm build`: Turborepo orchestration (kept for monorepo workflow)

### 2026-03-06T06:17:00Z - Linting and Formatting Setup Complete
- **Status**: ✅ Complete
- **Tools**: ESLint v10.0.2, Prettier v3.8.1, TypeScript ESLint v8.56.1
- **Configuration**: Modern flat config format (eslint.config.js)
- **Key Learning**: ESLint v10+ requires the new flat config format instead of .eslintrc.js
- **Dependencies Added**:
  - eslint, @eslint/js
  - @typescript-eslint/parser, @typescript-eslint/eslint-plugin
  - prettier, eslint-config-prettier
- **Scripts Added**:
  - `pnpm lint` - Run ESLint on TypeScript files
  - `pnpm lint:fix` - Auto-fix ESLint issues
  - `pnpm format` - Format code with Prettier
- **Rules**:
  - TypeScript recommended rules
  - Warn on `any` types
  - Ignore unused vars with underscore prefix
  - Prettier integration to prevent conflicts
- **Verification**: `pnpm lint` runs successfully (warnings only, no errors)
- **Next**: Code quality tools ready for development

### 2026-03-06T06:18:00Z - Environment Configuration Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `.env.example` - Template with all config vars documented
  - `packages/core/src/config/config.ts` - AgentConfig interface and loadConfig()
  - `packages/core/src/config/index.ts` - Barrel export
- **Config Variables**:
  - LLM_PROVIDER (anthropic | openai)
  - ANTHROPIC_API_KEY / OPENAI_API_KEY
  - WORKSPACE_PATH
  - MCP_PORT, MCP_HOST
  - LOG_LEVEL (debug | info | warn | error)
  - COMMAND_WHITELIST (comma-separated)
- **Validation**: Fail-fast on missing required API keys
- **Verification**: loadConfig() tested with all scenarios
- **.gitignore**: Already configured to ignore .env files
- **Export**: Added to packages/core/src/index.ts
- **Pre-existing Issue**: turbo.json uses deprecated `pipeline` field (needs `tasks` for Turborepo 2.0+)

### 2026-03-06T15:00:00Z - Agent Configuration Loader Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `packages/core/src/config/agent-config.ts` - Agent-specific configuration with profile support
  - `packages/core/__tests__/agent-config.test.ts` - Comprehensive test suite (16 tests)
- **Features**:
  - `loadAgentConfig()` - Extends base config with agent-specific settings
  - Config profiles: development (50k tokens) vs production (100k tokens)
  - Environment variable overrides: AGENT_MODEL, AGENT_SYSTEM_PROMPT, AGENT_TOOLS, AGENT_MEMORY_*
  - Validation: Port (1-65535), memory maxTokens (1000-1000000), profile names
  - Helper functions: `getWorkspacePath()` (validates existence), `getCommandWhitelist()`
- **Default Values**:
  - Model: claude-sonnet-4-5-20250929
  - Memory: enabled, 100k tokens (production), 50k tokens (development)
  - Tools: empty array
  - System prompt: profile-specific
- **Testing**: All 16 tests pass covering defaults, validation, profiles, environment overrides, helpers
- **Export**: Available via `packages/core/src/index.ts`

### 2026-03-06T15:30:00Z - Error Handling Framework Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `packages/core/src/errors/index.ts` - Enhanced error classes with MCP serialization
  - `packages/core/__tests__/errors.test.ts` - Comprehensive test suite (32 tests, 104 assertions)
- **Error Types**:
  - `AgentError` - Base class with code field, toMCP(), toJSON()
  - `SecurityError` - Sanitizes messages in MCP responses (prevents info leakage)
  - `ValidationError` - Includes validation details in responses
  - `MCPError` - Includes request ID for tracing
- **Error Codes**: 18 standardized codes organized into categories (General, Security, Validation, MCP)
- **Key Features**:
  - All errors extend AgentError base class
  - toMCP() for safe client serialization (sanitized)
  - toJSON() for structured logging (full details)
  - V8 stack trace capture for debugging
- **Security**: SecurityError hides sensitive details from MCP clients
- **Verification**: All tests pass, TypeScript compiles cleanly, exports work correctly
- **Structure**: Errors placed in src/errors/ to comply with TypeScript rootDir configuration

### 2026-03-06T06:30:00Z - Logging Infrastructure Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `packages/core/src/utils/logger.ts` - Logger class with structured JSON output
  - `packages/core/__tests__/logger.test.ts` - Comprehensive test suite (30 tests)
  - `packages/core/src/utils/index.ts` - Barrel export
- **Logger Features**:
  - Four log levels: debug, info, warn, error
  - JSON output to stderr (console.error)
  - Request ID tracking (auto-generated or custom)
  - Sensitive data redaction (API keys, passwords, tokens, secrets, credentials)
  - Log level filtering based on configuration
  - Child logger support for context propagation
- **Test Coverage**:
  - Log level output verification
  - Log level filtering
  - Request ID tracking and generation
  - Sensitive data redaction (8 patterns tested)
  - JSON format validation
  - ISO 8601 timestamp validation
  - Factory function (createLogger)
  - Child logger inheritance
  - Dynamic log level changes
- **Integration**:
  - Exported from packages/core/src/index.ts
  - Uses LOG_LEVEL from environment (via config)
  - No external dependencies (uses console.error)
- **Security**: Automatically redacts fields matching patterns:
  - api_key, apiKey, API_KEY
  - password
  - token
  - secret
  - credential
  - auth_key, private_key
- **Structure**: utils directory placed inside src/ to comply with tsconfig rootDir

### 2026-03-06T06:27:00Z - LangChain + DeepAgents Integration Base Complete

- **Status**: ✅ Complete
- **Package**: @ai-agents/core
- **Dependencies Added**:
  - langchain@1.2.29
  - deepagents@1.8.1
  - @langchain/anthropic@1.3.22
  - @langchain/openai@1.2.12
  - @langchain/langgraph@1.2.0
  - zod@4.3.6
- **Files Created**:
  - packages/core/src/agents/base-agent.ts - Agent factory using createDeepAgent
  - packages/core/__tests__/base-agent.test.ts - Comprehensive test suite (22 tests)
- **Factory Function**: `createCodegenAgent(config: CodegenAgentConfig)`
  - Supports both Anthropic and OpenAI providers
  - Configurable: model, API key, system prompt, tools, subagents, temperature, maxTokens
  - Returns typed CodegenAgent with invoke() and stream() methods
  - Error handling: Validates required config, fails fast with clear messages
- **Default System Prompt**: Configured for codegen agent with file operations, command execution, code analysis, and memory capabilities
- **DeepAgents Integration**:
  - Planning capability: Built-in via createDeepAgent
  - Memory capability: Built-in via createDeepAgent
  - Structured response support
  - Subagent orchestration support
- **Testing**:
  - 22 tests covering: configuration validation, provider setup, API key handling, custom configuration, agent capabilities, DeepAgents integration, error handling, type safety
  - All tests pass with bun test v1.3.10
  - Tests mock environment variables and don't require real API keys
- **Export**: Added to packages/core/src/index.ts for public API
- **Build**: TypeScript compilation successful
- **Next**: Ready for capability implementations (file ops, commands, code analysis, memory)

### 2026-03-06T06:34:00Z - LLM Provider Abstraction Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `packages/core/src/providers/factory.ts` - Provider factory with createProvider()
  - `packages/core/src/providers/index.ts` - Barrel export
  - `packages/core/src/errors.ts` - Extracted error classes (resolves circular dependency)
  - `packages/core/__tests__/providers.test.ts` - Comprehensive test suite (20 tests)
- **Dependencies Added**:
  - @langchain/anthropic ^1.3.22
  - @langchain/openai ^1.2.12
  - @langchain/core ^1.1.31
- **Provider Factory Features**:
  - Supports 'anthropic' and 'openai' providers
  - ProviderConfig interface with: provider, apiKey, model, temperature, maxTokens, maxRetries
  - Default models: claude-sonnet-4-5-20250929 (anthropic), gpt-4.1 (openai)
  - Default temperature: 0 (deterministic)
  - Default maxRetries: 2
  - Validation: Fails with clear error if API key missing or provider unsupported
- **Architecture Decision**:
  - Extracted error classes to separate errors.ts to avoid circular dependency
  - Factory imports ValidationError from errors.ts (not from index.ts)
  - Both providers and errors exported from main index.ts
- **Test Coverage**:
  - Anthropic provider creation with defaults and custom options
  - OpenAI provider creation with defaults and custom options
  - Error handling: missing API key, empty API key, unsupported provider
  - Full configuration tests for both providers
- **Verification**: All 20 tests pass, TypeScript compiles cleanly

### 2026-03-06T14:35:00Z - MCP Server Skeleton Complete

- **Status**: ✅ Complete
- **Package**: @ai-agents/mcp-server created at apps/mcp-server/
- **Framework**: Express.js for HTTP server
- **Endpoints**:
  - GET /health - Health check (returns {"status":"ok"})
  - POST /mcp/list_tools - Lists available tools (returns empty array initially)
  - POST /mcp/call_tool - Executes tool calls (returns error for unregistered tools)
- **Features**:
  - Request validation middleware
  - JSON body parsing with error handling
  - Graceful shutdown handlers (SIGTERM, SIGINT)
  - Environment-based configuration (MCP_PORT, MCP_HOST from @ai-agents/core)
  - Type-safe with TypeScript
- **Testing**: 
  - 7 tests passing with bun test
  - Tests cover: server startup, health check, list_tools, call_tool, validation, error handling
  - Integration tests spawn actual server process
- **Key Learnings**:
  - ES modules require explicit .js extensions in import/export statements
  - Body-parser errors have type='entity.parse.failed' for JSON syntax errors
  - Express error handling middleware needs 4 parameters (err, req, res, next)
  - TypeScript type annotations needed for exported variables when types come from dependencies
- **Build**: Successfully compiles to dist/ directory
- **Verification**: Manual testing confirms all endpoints work correctly

### ES Module Import Requirements

- **Issue**: Node.js ES modules require explicit file extensions in import/export paths
- **Solution**: All relative imports/exports must include .js extension
- **Example**: `export * from './config'` → `export * from './config/index.js'`
- **Affected Files**: 
  - packages/core/src/index.ts
  - packages/core/src/config/index.ts
- **Note**: TypeScript preserves these paths in compiled output

### 2026-03-06T15:45:00Z - Command Execution Capability Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `apps/codegen-agent/src/capabilities/command-execution.ts` - Command execution capability
  - `apps/codegen-agent/__tests__/command-execution.test.ts` - Comprehensive test suite (29 tests)
- **Dependencies Added**:
  - @langchain/core ^1.1.31 (for tool function)
- **Capability Features**:
  - Whitelist-based command execution (default: git, npm, node, bun, tsc)
  - Configurable whitelist and timeout (default: 30s)
  - Command injection prevention (blocks semicolons, pipes, &&, ||, backticks, $(), newlines)
  - Timeout enforcement with proper cleanup
  - Returns { exitCode, stdout, stderr }
  - LangChain tool integration via getTool()
- **Security Features**:
  - Whitelist validation: Only allowed commands can execute
  - Injection prevention: Multiple patterns detected and blocked
  - Proper error handling: SecurityError for whitelist violations, ValidationError for injection attempts
  - Resource cleanup: Timeout cleanup prevents memory leaks
- **Test Coverage** (29 tests):
  - Whitelisted command execution (git, npm, node)
  - Non-whitelisted command rejection
  - Command failure handling (exit code, stderr)
  - Timeout enforcement
  - Whitelist configuration
  - Command injection prevention (7 patterns tested)
  - Tool integration
  - Edge cases (empty command, whitespace, extra spaces)
- **Architecture Decisions**:
  - Extracted validation to helper functions for maintainability
  - Used NodeJS.Timeout type for setTimeout return value
  - Improved error messages with specific injection pattern details
  - Proper cleanup in timeout handling to prevent resource leaks
- **Key Learnings**:
  - LangChain tool function is in @langchain/core/tools, not langchain/tools
  - spawn timeout option doesn't work as expected - need manual timeout with setTimeout
  - bun test default timeout is 5000ms - need shorter timeouts for timeout tests
  - ErrorCodes must be exported from errors/index.ts, not errors.ts
- **Verification**: All 29 tests pass, TypeScript compiles cleanly, build succeeds
- **Export**: Available via CommandExecution class in capabilities directory

### 2026-03-06T16:00:00Z - File Operations Capability Complete

- **Status**: ✅ Complete
- **Package**: @ai-agents/codegen-agent created at apps/codegen-agent/
- **Files Created**:
  - `apps/codegen-agent/package.json` - Package configuration
  - `apps/codegen-agent/tsconfig.json` - TypeScript configuration
  - `apps/codegen-agent/src/capabilities/file-operations.ts` - File operations implementation
  - `apps/codegen-agent/__tests__/file-operations.test.ts` - Comprehensive test suite (20 tests)
  - `apps/codegen-agent/src/capabilities/index.ts` - Barrel export
  - `apps/codegen-agent/src/index.ts` - Main export
- **Functionality**:
  - `readFile(filePath)` - Read file contents with workspace validation
  - `createFile(filePath, content)` - Create new files (creates directories as needed)
  - `editFile(filePath, oldString, newString)` - Replace all occurrences of string in file
  - `deleteFile(filePath)` - Delete files from workspace
- **Security Features**:
  - Path traversal prevention (blocks `../` patterns)
  - Absolute path rejection
  - Workspace boundary validation (uses `path.resolve` and `path.relative`)
  - Symlink validation (blocks symlinks pointing outside workspace)
  - SecurityError with specific codes: `SEC_PATH_TRAVERSAL`, `SEC_WORKSPACE_VIOLATION`, `SEC_SYMLINK_VIOLATION`
- **Error Handling**:
  - `handleFileError()` helper method for consistent error handling
  - Graceful handling of: ENOENT (file not found), EACCES (permission denied)
  - Clear error messages for all failure cases
- **Testing**:
  - 20 tests covering: read, create, edit, delete operations
  - Security tests: path traversal, absolute paths, symlinks
  - Error handling tests: file not found, permission denied
  - All tests pass with bun test v1.3.10
- **TDD Approach**: RED (failing tests) → GREEN (minimal implementation) → REFACTOR (error handling helper)
- **Dependencies**: @ai-agents/core (workspace), langchain, zod
- **Build**: TypeScript compilation successful, no errors
- **Next**: Ready for command execution capability implementation

### 2026-03-06T16:30:00Z - Code Analysis Capability Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `apps/codegen-agent/src/capabilities/code-analysis.ts` - CodeAnalysis class with search, definition finding, symbol listing
  - `apps/codegen-agent/__tests__/code-analysis.test.ts` - Comprehensive test suite (38 tests)
- **Features**:
  - `searchCode(pattern, options)` - Search for code patterns using regex
    - Recursive file search in workspace
    - Skip node_modules, .git, dist, build directories
    - Skip binary files (images, archives, etc.)
    - File pattern filtering (e.g., "*.ts")
    - Result limiting for performance
    - Case-insensitive search option
  - `findDefinition(name)` - Find function/class/interface/type definitions
    - Pattern matching for various declaration types
    - Returns file, line, column, type information
  - `listSymbols(filePath)` - List all symbols in a file
    - Detects interfaces, classes, functions, methods, constants
    - Handles TypeScript and JavaScript files
    - Returns symbol name, type, and line number
  - LangChain tool wrappers for all methods
- **Security**:
  - Workspace boundary validation (prevents path traversal)
  - Path traversal detection (blocks `..` and absolute paths)
  - Symlink validation
- **Performance**:
  - Line-by-line searching (not full-file regex) for memory efficiency
  - Configurable result limits
  - Directory skipping for common non-source directories
- **Edge Cases Handled**:
  - Binary files (skipped)
  - Large files (line-by-line processing)
  - Regex patterns with special characters
  - Type annotations in const declarations
  - Method detection inside classes
  - Unicode characters in code
- **Testing**: All 38 tests pass
  - 12 search_code tests
  - 9 find_definition tests
  - 7 list_symbols tests
  - 3 tool integration tests
  - 7 edge case tests
- **Architecture Decision**: 
  - Use Node.js fs module instead of external tools (grep, ripgrep)
  - Line-by-line processing for memory efficiency
  - No external dependencies for core functionality
- **Column Numbering**: Uses 1-indexed columns (standard for editors/IDEs)

### 2026-03-06T16:00:00Z - Conversation Memory Capability Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `apps/codegen-agent/src/capabilities/memory.ts` - ConversationMemory class with file-based persistence
  - `apps/codegen-agent/__tests__/memory.test.ts` - Comprehensive test suite (21 tests)
- **Features**:
  - `saveMemory(sessionId, key, value)` - Store data with session isolation
  - `loadMemory(sessionId, key)` - Retrieve data, returns null if not found
  - `clearMemory(sessionId?)` - Clear specific session or all memory
  - Memory file path: `.agent/memory.json` in workspace
  - Automatic directory creation (`.agent/` directory)
  - JSON serialization for complex objects
  - Graceful error handling for corrupted files, permission errors
- **Session Isolation**:
  - Each session has isolated key-value storage
  - No data leakage between sessions
  - Multiple keys per session supported
  - Clear operation affects only specified session
- **Persistence**:
  - Data persists across memory instances
  - Complex nested objects preserved correctly
  - File created on first save operation
- **Error Handling**:
  - Corrupted JSON files handled gracefully (returns null)
  - Permission errors caught and handled
  - Missing files/keys return null (no exceptions)
- **Testing**: 
  - 21 tests covering: save/load/clear operations, session isolation, persistence, error handling
  - All tests pass with bun test v1.3.10
  - Tests include: complex objects, multiple sessions, corrupted files, permission errors
- **Export**: Added to apps/codegen-agent/src/capabilities/index.ts
- **Verification**: No TypeScript errors, clean compilation

### Memory Storage Architecture

- **File Location**: `.agent/memory.json` (workspace-relative)
- **Data Structure**: `{ [sessionId: string]: { [key: string]: unknown } }`
- **JSON Formatting**: Pretty-printed with 2-space indentation for debugging
- **File Creation**: Automatic on first save operation
- **Directory Creation**: `.agent/` directory created with `recursive: true`

### Memory Implementation Patterns

- **Load Pattern**: Try-catch with JSON.parse, return empty object on error
- **Save Pattern**: Load → Modify → Save (read-modify-write cycle)
- **Clear Pattern**: Load → Delete key/session → Save
- **Null Handling**: All operations return null for missing data (never throw)
- **Type Safety**: Uses `unknown` type for stored values, consumer responsible for type assertion

### 2026-03-06T15:55:00Z - Security Validators Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `packages/core/src/security/validators.ts` - Centralized security validators
  - `packages/core/src/security/index.ts` - Barrel export
  - `apps/codegen-agent/__tests__/security.test.ts` - Comprehensive test suite (38 tests)
- **Features**:
  - **Path Validation**:
    - Decodes URL-encoded characters to prevent encoding bypass
    - Blocks path traversal (`../`, absolute paths)
    - Validates symlinks don't point outside workspace
    - Checks each path component individually for symlink detection
    - Handles non-existent files gracefully
  - **Command Validation**:
    - Case-insensitive whitelist matching
    - Blocks command injection patterns: `;`, `|`, `` ` ``, `$(`, `&&`, `||`, `\n`, `\r`
    - Validates command and whitelist inputs
    - Handles empty/whitespace commands
    - Preserves command arguments without modification
- **Error Codes Added**:
  - `COMMAND_INJECTION` - For command injection attempts
- **Test Coverage**: 38 tests covering:
  - Path traversal attacks (6 tests)
  - Symlink attacks (2 tests)
  - Valid paths (5 tests)
  - Command injection attacks (7 tests)
  - Whitelist enforcement (5 tests)
  - Valid commands (4 tests)
  - Edge cases (9 tests including newline injection, invalid inputs)
- **Security Patterns**:
  - All validation functions throw SecurityError with appropriate error codes
  - Fail-fast on invalid inputs (null, undefined, empty)
  - Clear error messages for debugging (sanitized in MCP responses)
  - URL decoding before path resolution
  - Component-by-component symlink validation
- **Architecture Decision**:
  - Validators are pure functions (no side effects)
  - Exported from @ai-agents/core for reuse across capabilities
  - Case-insensitive command matching for flexibility (allows 'GIT' in whitelist to match 'git')
  - Security comments added to explain attack vectors (necessary for security code audit)

### 2026-03-06T17:00:00Z - MCP Tool Definitions Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `apps/mcp-server/src/tools/file-tools.ts` - File operation tools (4 tools)
  - `apps/mcp-server/src/tools/command-tools.ts` - Command execution tool (1 tool)
  - `apps/mcp-server/src/tools/analysis-tools.ts` - Code analysis tools (3 tools)
  - `apps/mcp-server/src/tools/memory-tools.ts` - Memory tools (3 tools)
  - `apps/mcp-server/src/tools/index.ts` - Combined tool exports
- **Total Tools**: 11 (exceeds 10+ requirement)
- **Tool Categories**:
  - File Operations: read_file, create_file, edit_file, delete_file
  - Command Execution: execute_command
  - Code Analysis: search_code, find_definition, list_symbols
  - Memory: save_memory, load_memory, clear_memory
- **Tool Structure**:
  - name: string (unique identifier)
  - description: string (LLM-readable description)
  - parameters: Zod schema (type-safe validation)
- **Dependencies Added**:
  - zod@^4.3.6 (to mcp-server package)
- **Integration**:
  - Updated apps/mcp-server/src/index.ts to import and register all tools
  - Tools returned via list_tools endpoint in MCP format
- **Verification**: curl http://localhost:3000/mcp/list_tools returns all 11 tools
- **Architecture Decision**:
  - Separated tool definitions from capability implementations
  - Each capability group has its own file for maintainability
  - Tools are stateless - just definitions, no execution logic
  - Used factory functions (getFileTools, etc.) for easy composition
- **ES Module Requirements**: All relative imports must include .js extension

- **Verification**: All 38 tests pass, TypeScript compiles cleanly
- **Next**: Security layer ready for integration with file operations and command execution capabilities

### 2026-03-06T07:50:00Z - MCP Request/Response Handling Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `apps/mcp-server/src/handlers/registry.ts` - Capability registry with lazy initialization
  - `apps/mcp-server/src/handlers/call-tool.ts` - Request handler with error conversion
- **Files Modified**:
  - `apps/mcp-server/src/index.ts` - Integrated handleCallTool in /mcp/call_tool endpoint
  - `apps/codegen-agent/src/capabilities/index.ts` - Added CommandExecution export
  - `packages/core/src/config/config.ts` - Made API key validation optional
  - `packages/core/src/index.ts` - Added utils export
  - `packages/core/src/utils/index.ts` - Fixed ES module import (.js extension)
  - `apps/mcp-server/package.json` - Added @ai-agents/codegen-agent dependency
- **Registry Features**:
  - Maps all 11 tool names to capability methods
  - Lazy initialization (capabilities created on first tool call)
  - Prevents early config validation errors
  - Singleton pattern for consistent capability state
- **Handler Features**:
  - Async request processing
  - Structured logging with request ID tracking
  - Error handling via AgentError.toMCP()
  - Input validation (tool name, params)
  - MCP response formatting
- **Tool Execution**:
  - ✅ read_file - Successfully reads workspace files
  - ✅ create_file - Successfully creates files with directories
  - ✅ execute_command - Successfully executes whitelisted commands (git, npm, node, bun, tsc)
- **Architecture Decisions**:
  - Registry uses lazy initialization to avoid config validation at module load time
  - loadConfig() now accepts { requireApiKey: false } option for MCP server
  - MCP server doesn't need LLM API keys (only workspace path, port, etc.)
  - Error conversion via toMCP() ensures safe client serialization
  - All errors logged with request ID for tracing
- **Testing**:
  - Manual testing via curl confirms all tools work correctly
  - Server starts successfully without API keys
  - Tools execute through MCP and return properly formatted results
- **Key Learnings**:
  - ES modules require .js extensions in all relative imports (even barrel exports)
  - Lazy initialization is essential when config validation is strict
  - MCP server needs different config requirements than agent runtime
  - Registry pattern cleanly separates tool routing from business logic

### 2026-03-06T16:00:00Z - Comprehensive Documentation Complete

- **Status**: ✅ Complete
- **Files Created**:
  - `README.md` - Project overview and setup guide
  - `docs/opencode-setup.md` - opencode integration guide
- **README.md Contents**:
  - Project overview and status
  - Prerequisites (Node.js 18+, pnpm 8+, bun, API keys)
  - Installation instructions with step-by-step guide
  - Project structure diagram
  - Core capabilities documentation (4 areas, 11 tools)
  - Configuration guide with environment variables
  - Multi-provider support (Anthropic, OpenAI)
  - Development scripts and testing guide
  - Architecture overview (LangChain → LangGraph → DeepAgents)
  - MCP server documentation with endpoints
  - Security design principles
  - Error handling and logging information
  - Contributing guidelines
- **opencode-setup.md Contents**:
  - Prerequisites and configuration steps
  - opencode config file format (non-standard MCP format)
  - Environment variables documentation (required vs optional)
  - Testing instructions with curl examples
  - Complete tool reference (11 tools with parameters)
  - Security features explanation
  - Troubleshooting guide with common issues and solutions
  - Debug mode configuration
  - Performance tips
  - Next steps for users
- **Documentation Style**:
  - Clear, concise prose without AI-sounding phrases
  - No em dashes or en dashes (used commas, periods, line breaks instead)
  - Natural contractions (don't, it's)
  - Varied sentence lengths
  - No filler openings or corporate-speak
  - Practical examples with code blocks
  - Security warnings prominently displayed
  - Absolute paths emphasized for opencode config
- **Key Documentation Principles**:
  - Never include real API keys in examples
  - Use absolute paths in opencode configuration
  - Explain security implications clearly
  - Provide troubleshooting for common issues
  - Include testing steps for verification
  - Link between documents for navigation
- **Verification**: Both files created successfully, content matches requirements
