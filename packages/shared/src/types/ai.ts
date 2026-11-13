export enum AIMessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
  TOOL = 'tool',
}

export interface AIToolCall {
  toolName: string;
  arguments: Record<string, unknown>;
  result?: Record<string, unknown>;
}

export interface AIChatMessage {
  id: string;
  role: AIMessageRole;
  content: string;
  toolCalls?: AIToolCall[];
  timestamp: string;
}

export interface AIChatRequestDTO {
  conversationId?: string;
  message: string;
  language?: 'en' | 'hi' | 'hinglish';
  clientContext?: {
    collegeId?: string;
    cityId?: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface AIChatResponseDTO {
  conversationId: string;
  message: AIChatMessage;
  suggestions?: string[];
}

