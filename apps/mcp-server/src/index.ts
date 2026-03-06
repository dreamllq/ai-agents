import express, { Request, Response, NextFunction, Application } from 'express';
import { Server } from 'http';
import { loadConfig, MCPRequest, MCPResponse, MCPError, Tool } from '@ai-agents/core';

const app: Application = express();
const config = loadConfig();

app.use(express.json());

function validateMCPRequest(req: Request, res: Response, next: NextFunction): void {
  if (!req.body || typeof req.body !== 'object') {
    res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Request body must be a JSON object'
      }
    } as MCPResponse);
    return;
  }
  next();
}

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/mcp/list_tools', validateMCPRequest, (req: Request, res: Response) => {
  // Return empty array initially - tools will be registered later
  const tools: Tool[] = [];
  
  const response: MCPResponse = {
    result: {
      tools
    }
  };
  
  res.json(response);
});

app.post('/mcp/call_tool', validateMCPRequest, (req: Request, res: Response) => {
  const mcpRequest = req.body as MCPRequest;
  
  if (!mcpRequest.tool || typeof mcpRequest.tool !== 'string') {
    const error: MCPError = {
      code: 'INVALID_TOOL',
      message: 'Tool name is required and must be a string'
    };
    res.status(400).json({ error } as MCPResponse);
    return;
  }
  
  if (!mcpRequest.params || typeof mcpRequest.params !== 'object') {
    const error: MCPError = {
      code: 'INVALID_PARAMS',
      message: 'Params are required and must be an object'
    };
    res.status(400).json({ error } as MCPResponse);
    return;
  }
  
  // Return error for unregistered tool (skeleton implementation)
  const error: MCPError = {
    code: 'TOOL_NOT_FOUND',
    message: `Tool '${mcpRequest.tool}' is not registered`
  };
  
  res.status(404).json({ error } as MCPResponse);
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  
  if (err.type === 'entity.parse.failed') {
    const error: MCPError = {
      code: 'INVALID_JSON',
      message: 'Invalid JSON in request body'
    };
    res.status(400).json({ error } as MCPResponse);
    return;
  }
  
  const error: MCPError = {
    code: 'INTERNAL_ERROR',
    message: 'An internal server error occurred'
  };
  
  res.status(500).json({ error } as MCPResponse);
});

const server: Server = app.listen(config.mcpPort, config.mcpHost, () => {
  console.log(`MCP Server listening on http://${config.mcpHost}:${config.mcpPort}`);
});

// Graceful shutdown handlers for clean termination
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export { app, server };
