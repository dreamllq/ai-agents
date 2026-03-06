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
