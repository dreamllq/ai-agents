# AI Agents - Code Generation Agent Template

Production-ready AI agent template for code generation using LangChain and DeepAgents. This monorepo provides a foundation for developing AI coding agents with comprehensive file operations, command execution, code analysis, and conversation memory capabilities.

## Status

Template project ready for developing custom AI coding agents.

## Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0
- **bun** (for testing)
- **Anthropic API key** or **OpenAI API key**

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd ai-agents

# Install dependencies
pnpm install

# Copy environment variables template
cp .env.example .env

# Edit .env with your API keys
# Set ANTHROPIC_API_KEY or OPENAI_API_KEY
# Configure WORKSPACE_PATH (default: ./workspace)

# Build all packages
pnpm build
```

## Project Structure

```
ai-agents/
├── apps/
│   ├── codegen-agent/     # Code generation agent implementation
│   └── mcp-server/        # MCP Server for opencode integration
├── packages/
│   └── core/              # Shared types, utilities, and agent base
├── .env.example           # Environment variables template
└── README.md              # This file
```

## Core Capabilities

### 1. File Operations
Secure file manipulation within workspace boundaries:
- **read_file** - Read file contents
- **create_file** - Create new files (creates directories as needed)
- **edit_file** - Replace text in files
- **delete_file** - Remove files from workspace

### 2. Command Execution
Whitelist-based command execution with security controls:
- Default whitelist: git, npm, node, bun, tsc
- Command injection prevention
- 30-second timeout enforcement
- Proper error handling and cleanup

### 3. Code Analysis
Intelligent code search and analysis:
- **search_code** - Regex-based pattern search
- **find_definition** - Locate function/class/interface definitions
- **list_symbols** - Extract symbols from files

### 4. Conversation Memory
Session-based memory with file persistence:
- **save_memory** - Store data for a session
- **load_memory** - Retrieve stored data
- **clear_memory** - Remove session data
- Persistent storage in `.agent/memory.json`

## Configuration

### Environment Variables

Configure your agent via `.env` file:

```bash
# LLM Provider (choose one: anthropic or openai)
LLM_PROVIDER=anthropic

# Anthropic Configuration
ANTHROPIC_API_KEY=your-anthropic-api-key-here

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here

# Agent Configuration
WORKSPACE_PATH=./workspace

# MCP Server Configuration
MCP_PORT=3000
MCP_HOST=localhost

# Logging Configuration
LOG_LEVEL=info

# Security Configuration
COMMAND_WHITELIST=git,npm,node,bun,tsc
```

### Multi-Provider Support

The agent supports both Anthropic Claude and OpenAI GPT-4:

**Anthropic (default):**
```bash
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-key
```

**OpenAI:**
```bash
LLM_PROVIDER=openai
OPENAI_API_KEY=your-key
```

### Default Models

- Anthropic: `claude-sonnet-4-5-20250929`
- OpenAI: `gpt-4.1`

## Development

### Available Scripts

```bash
# Run tests
pnpm test

# Build packages
pnpm build

# Start MCP server
cd apps/mcp-server && pnpm start

# Development mode with watch
pnpm dev

# Lint code
pnpm lint

# Format code
pnpm format
```

### Testing

The project uses bun test for fast, native TypeScript testing:

```bash
# Run all tests
pnpm test

# Run tests in watch mode
cd apps/codegen-agent && pnpm test:watch

# Run specific test file
bun test path/to/test.ts
```

Test coverage target: ≥80%

## Architecture

### Framework Stack

```
LangChain → LangGraph → DeepAgents
```

- **LangChain** - Foundation layer with primitives, tools, and basic agents
- **LangGraph** - Runtime layer with state management, persistence, and streaming
- **DeepAgents** - Application layer with planning, filesystem access, subagents, and memory

### Integration

- **MCP Server** - Model Context Protocol server for opencode integration
- **11 Tools** - Comprehensive toolset across 4 capability areas
- **REST API** - HTTP endpoints for tool discovery and execution

### Security Design

- **Workspace Isolation** - All file operations validated against workspace root
- **Command Whitelist** - Only approved commands can execute
- **Path Traversal Prevention** - Blocks `../`, absolute paths, and symlinks
- **Injection Prevention** - Multiple patterns detected (semicolons, pipes, etc.)
- **Timeout Enforcement** - 30-second limit on all command execution

## MCP Server

The MCP server provides HTTP access to all agent capabilities:

### Endpoints

```bash
# Health check
GET http://localhost:3000/health

# List available tools
POST http://localhost:3000/mcp/list_tools

# Execute a tool
POST http://localhost:3000/mcp/call_tool
```

### Starting the Server

```bash
cd apps/mcp-server
WORKSPACE_PATH=/path/to/workspace ANTHROPIC_API_KEY=your-key pnpm start
```

### Available Tools (11 total)

**File Operations:**
- read_file
- create_file
- edit_file
- delete_file

**Command Execution:**
- execute_command

**Code Analysis:**
- search_code
- find_definition
- list_symbols

**Memory:**
- save_memory
- load_memory
- clear_memory

## opencode Integration

For detailed instructions on integrating with opencode, see [docs/opencode-setup.md](docs/opencode-setup.md).

## Error Handling

The agent uses a structured error handling system:

- **AgentError** - Base error class with MCP serialization
- **SecurityError** - Sanitizes sensitive information in responses
- **ValidationError** - Includes validation details
- **MCPError** - Includes request ID for tracing

All errors are logged with structured JSON output to stderr.

## Logging

Structured JSON logging with configurable levels:

- **debug** - Detailed debugging information
- **info** - General information (default)
- **warn** - Warning messages
- **error** - Error messages

Sensitive data (API keys, passwords, tokens) is automatically redacted.

## Contributing

This is a template project. To create your own agent:

1. Fork this repository
2. Modify the capabilities in `apps/codegen-agent/src/capabilities/`
3. Update the system prompt in `packages/core/src/agents/base-agent.ts`
4. Add custom tools in `apps/mcp-server/src/tools/`
5. Update tests and documentation

## License

MIT

## Support

For issues and questions:
- Check the [documentation](docs/)
- Review the [learnings](.sisyphus/notepads/agent-template/learnings.md)
- Open an issue in the repository
