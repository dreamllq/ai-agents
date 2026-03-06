# opencode Integration Setup

This guide explains how to integrate the AI Agents MCP server with opencode for AI-assisted development.

## Prerequisites

- **opencode** installed (v1.2.19 or later)
- **MCP server built** (run `pnpm build` in project root)
- **API key** (Anthropic or OpenAI)

## Configuration

### 1. Build the MCP Server

```bash
# Navigate to project root
cd ai-agents

# Install dependencies
pnpm install

# Build all packages
pnpm build
```

### 2. Create opencode Configuration

Create or edit the opencode configuration file:

**Location:** `~/.config/opencode/opencode.json`

**Configuration Format:**

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ai-agents": {
      "command": ["node", "/absolute/path/to/ai-agents/apps/mcp-server/dist/index.js"],
      "environment": {
        "ANTHROPIC_API_KEY": "your-anthropic-api-key-here",
        "WORKSPACE_PATH": "/path/to/your/workspace"
      },
      "enabled": true
    }
  }
}
```

**Important Notes:**

- Use **absolute paths** in the command array
- Replace `/absolute/path/to/ai-agents` with your actual project path
- Replace `/path/to/your/workspace` with your desired workspace directory
- Set your actual API key (Anthropic or OpenAI)

### 3. Environment Variables

**Required:**

- `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` - Your LLM provider API key
- `WORKSPACE_PATH` - Directory where the agent can operate

**Optional:**

- `MCP_PORT` - Server port (default: 3000)
- `MCP_HOST` - Server host (default: localhost)
- `LOG_LEVEL` - Logging level: debug, info, warn, error (default: info)
- `COMMAND_WHITELIST` - Comma-separated allowed commands (default: git,npm,node,bun,tsc)

### 4. Using OpenAI Instead of Anthropic

To use OpenAI instead of Anthropic:

```json
{
  "mcp": {
    "ai-agents": {
      "command": ["node", "/absolute/path/to/ai-agents/apps/mcp-server/dist/index.js"],
      "environment": {
        "LLM_PROVIDER": "openai",
        "OPENAI_API_KEY": "your-openai-api-key-here",
        "WORKSPACE_PATH": "/path/to/your/workspace"
      },
      "enabled": true
    }
  }
}
```

## Testing the Integration

### Manual Server Testing

Start the MCP server manually to verify it works:

```bash
cd apps/mcp-server

# Set required environment variables
export WORKSPACE_PATH=/tmp
export ANTHROPIC_API_KEY=your-key-here

# Start the server
pnpm start
```

### Test Endpoints

With the server running, test the endpoints:

**Health Check:**

```bash
curl http://localhost:3000/health
# Expected: {"status":"ok"}
```

**List Available Tools:**

```bash
curl -X POST http://localhost:3000/mcp/list_tools \
  -H "Content-Type: application/json" \
  -d '{}'
# Expected: JSON array with 11 tool definitions
```

**Execute a Tool:**

```bash
curl -X POST http://localhost:3000/mcp/call_tool \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "read_file",
    "params": {
      "filePath": "README.md"
    }
  }'
# Expected: File contents or error message
```

## Available Tools

The MCP server provides 11 tools across 4 capability areas:

### File Operations (4 tools)

1. **read_file** - Read file contents
   - Parameters: `filePath` (string)
   - Returns: File contents as string

2. **create_file** - Create new file
   - Parameters: `filePath` (string), `content` (string)
   - Returns: Success message

3. **edit_file** - Edit existing file
   - Parameters: `filePath` (string), `oldString` (string), `newString` (string)
   - Returns: Success message

4. **delete_file** - Delete file
   - Parameters: `filePath` (string)
   - Returns: Success message

### Command Execution (1 tool)

5. **execute_command** - Execute whitelisted command
   - Parameters: `command` (string)
   - Returns: `{ exitCode, stdout, stderr }`
   - Whitelist: git, npm, node, bun, tsc (configurable)

### Code Analysis (3 tools)

6. **search_code** - Search for code patterns
   - Parameters: `pattern` (string), `options` (object)
   - Options: `filePattern`, `caseInsensitive`, `maxResults`
   - Returns: Array of matches with file, line, column

7. **find_definition** - Find function/class definitions
   - Parameters: `name` (string)
   - Returns: Definition location with file, line, column, type

8. **list_symbols** - List symbols in a file
   - Parameters: `filePath` (string)
   - Returns: Array of symbols with name, type, line

### Memory (3 tools)

9. **save_memory** - Store data for a session
   - Parameters: `sessionId` (string), `key` (string), `value` (any)
   - Returns: Success message

10. **load_memory** - Retrieve stored data
    - Parameters: `sessionId` (string), `key` (string)
    - Returns: Stored value or null

11. **clear_memory** - Clear session data
    - Parameters: `sessionId` (string, optional)
    - Returns: Success message

## Security Features

The MCP server includes multiple security layers:

### Workspace Isolation

- All file operations restricted to `WORKSPACE_PATH`
- Path traversal attacks blocked (`../`, absolute paths)
- Symlink validation prevents escaping workspace

### Command Whitelist

- Only approved commands can execute
- Default: git, npm, node, bun, tsc
- Customizable via `COMMAND_WHITELIST` env var

### Injection Prevention

Blocks common command injection patterns:
- Semicolons (`;`)
- Pipes (`|`)
- Backticks (`` ` ``)
- Command substitution (`$()`)
- Logical operators (`&&`, `||`)
- Newlines (`\n`, `\r`)

### Timeout Enforcement

- All commands have 30-second timeout
- Proper cleanup prevents resource leaks

## Troubleshooting

### Server Won't Start

**Problem:** Server fails to start

**Solutions:**
1. Verify `WORKSPACE_PATH` exists and is accessible
2. Check that port 3000 is not in use (or set `MCP_PORT`)
3. Ensure all dependencies are installed (`pnpm install`)
4. Verify the build completed (`pnpm build`)

### Module Not Found

**Problem:** `Error: Cannot find module`

**Solutions:**
1. Run `pnpm build` to compile TypeScript
2. Verify the path in opencode config is absolute
3. Check that `dist/index.js` exists in `apps/mcp-server/`

### API Errors

**Problem:** Authentication or API errors

**Solutions:**
1. Verify `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` is set
2. Check API key is valid and has credits
3. Ensure correct provider is set (`LLM_PROVIDER`)

### Port Conflicts

**Problem:** Port 3000 already in use

**Solutions:**
1. Change port in environment: `MCP_PORT=3001`
2. Kill existing process on port 3000
3. Update opencode config with new port

### Permission Denied

**Problem:** File permission errors

**Solutions:**
1. Check workspace directory permissions
2. Verify user has read/write access
3. Ensure `.agent/` directory can be created

### Tools Not Working

**Problem:** Tools return errors

**Solutions:**
1. Check workspace path is correct
2. Verify file paths are relative to workspace
3. Review server logs for detailed error messages
4. Set `LOG_LEVEL=debug` for verbose logging

## Debug Mode

Enable debug logging for troubleshooting:

```json
{
  "mcp": {
    "ai-agents": {
      "command": ["node", "/absolute/path/to/ai-agents/apps/mcp-server/dist/index.js"],
      "environment": {
        "ANTHROPIC_API_KEY": "your-key",
        "WORKSPACE_PATH": "/path/to/workspace",
        "LOG_LEVEL": "debug"
      },
      "enabled": true
    }
  }
}
```

Debug logs are written to stderr in JSON format with:
- Timestamp (ISO 8601)
- Log level
- Request ID (for tracing)
- Message and data
- Stack traces (for errors)

## Performance Tips

### Optimize Workspace

- Keep workspace directory clean and organized
- Avoid large `node_modules` directories
- Use `.gitignore` patterns effectively

### Configure Timeout

For long-running commands, consider:
- Breaking into smaller operations
- Using background processes
- Increasing timeout (requires code modification)

### Memory Management

- Clear old session data regularly
- Monitor `.agent/memory.json` size
- Use session-specific keys to avoid collisions

## Next Steps

After successful integration:

1. Test all 11 tools with opencode
2. Configure custom command whitelist if needed
3. Set up logging for production use
4. Review security settings for your environment
5. Explore extending capabilities with custom tools

## Support

For additional help:
- Check the main [README.md](../README.md)
- Review [learnings.md](../.sisyphus/notepads/agent-template/learnings.md)
- Open an issue in the repository
