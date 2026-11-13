import {
  AIProviderAdapter,
  AIProviderMessage,
  AIProviderResponse,
  ToolDefinition,
} from './types.js';

export class MockAIAdapter implements AIProviderAdapter {
  private customResponse?: AIProviderResponse;

  setResponse(resp: AIProviderResponse): void {
    this.customResponse = resp;
  }

  async generateResponse(
    _systemPrompt: string,
    history: AIProviderMessage[],
    _tools: ToolDefinition[]
  ): Promise<AIProviderResponse> {
    if (this.customResponse) {
      const resp = this.customResponse;
      this.customResponse = undefined;
      return resp;
    }

    const lastMsg = history[history.length - 1];

    if (lastMsg && lastMsg.role === 'tool') {
      return {
        content: `Based on verified UrbanMate records, I found these details: ${lastMsg.content.substring(0, 100)}...`,
      };
    }

    const userText = lastMsg?.content.toLowerCase() || '';

    if (userText.includes('pg') || userText.includes('hostel')) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'searchAccommodationListings',
            arguments: { maxPrice: 12000 },
          },
        ],
      };
    }

    return {
      content: 'Hello! I am your UrbanMate Buddy. How can I help you settle into college today?',
    };
  }
}

