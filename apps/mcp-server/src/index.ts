import express, { Request, Response, NextFunction, Application } from 'express';
import { Server } from 'http';
import { loadConfig, MCPRequest, MCPResponse, MCPError } from '@ai-agents/core';
import { getAllTools } from './tools/index.js';
import { handleCallTool } from './handlers/call-tool.js';

const app: Application = express();
const config = loadConfig({ requireApiKey: false });
const tools = getAllTools();

app.use(express.json());

function validateMCPRequest(req: Request, res: Response, next: NextFunction): void {
  if (!req.body || typeof req.body !== 'object') {
    res.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Request body must be a JSON object',
      },
    } as MCPResponse);
    return;
  }
  next();
}

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/mcp/list_tools', validateMCPRequest, (req: Request, res: Response) => {
  const response: MCPResponse = {
    result: {
      tools,
    },
  };

  res.json(response);
});

app.post('/mcp/call_tool', validateMCPRequest, async (req: Request, res: Response) => {
  const mcpRequest = req.body as MCPRequest;
  const response = await handleCallTool(mcpRequest);

  if (response.error) {
    res.status(400).json(response);
  } else {
    res.json(response);
  }
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);

  if (err.type === 'entity.parse.failed') {
    const error: MCPError = {
      code: 'INVALID_JSON',
      message: 'Invalid JSON in request body',
    };
    res.status(400).json({ error } as MCPResponse);
    return;
  }

  const error: MCPError = {
    code: 'INTERNAL_ERROR',
    message: 'An internal server error occurred',
  };

  res.status(500).json({ error } as MCPResponse);
});

const server: Server = app.listen(
  parseInt(process.env.MCP_PORT || '3000', 10),
  process.env.MCP_HOST || 'localhost',
  () => {
    console.log(
      `MCP Server listening on http://${process.env.MCP_HOST || 'localhost'}:${process.env.MCP_PORT || '3000'}`
    );
  }
);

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
