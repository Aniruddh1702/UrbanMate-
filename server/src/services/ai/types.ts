export interface ToolParameterProperty {
  type: string;
  description: string;
  enum?: string[];
  items?: { type: string };
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, ToolParameterProperty>;
    required?: string[];
  };
}

export interface ToolCallRequest {
  toolName: string;
  arguments: Record<string, unknown>;
}

export interface ToolCallExecution {
  toolName: string;
  arguments: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface AIProviderMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  name?: string;
  toolCalls?: ToolCallRequest[];
}

export interface AIProviderResponse {
  content: string;
  toolCalls?: ToolCallRequest[];
}

export interface AIProviderAdapter {
  generateResponse(
    systemPrompt: string,
    history: AIProviderMessage[],
    tools: ToolDefinition[]
  ): Promise<AIProviderResponse>;
}

