import { z } from 'zod';

export const MCPClientConfigSchema = z
  .object({
    MCP_SERVER_URL: z.string().url().default('http://localhost:3000'),
    LLM_PROVIDER: z.enum(['anthropic', 'openai']).default('anthropic'),
    ANTHROPIC_API_KEY: z.string().optional(),
    OPENAI_API_KEY: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.LLM_PROVIDER === 'anthropic' && !data.ANTHROPIC_API_KEY) {
        return false;
      }
      if (data.LLM_PROVIDER === 'openai' && !data.OPENAI_API_KEY) {
        return false;
      }
      return true;
    },
    {
      message: 'API key is required for the selected provider',
    }
  );

export type MCPClientConfig = z.infer<typeof MCPClientConfigSchema>;

export function loadMCPClientConfig(): MCPClientConfig {
  const rawConfig = {
    MCP_SERVER_URL: process.env.MCP_SERVER_URL,
    LLM_PROVIDER: process.env.LLM_PROVIDER,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  };

  const result = MCPClientConfigSchema.safeParse(rawConfig);

  if (!result.success) {
    const errorMessage = result.error.issues.map((issue) => issue.message).join(', ');
    throw new Error(errorMessage);
  }

  return result.data;
}
