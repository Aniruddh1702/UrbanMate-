import {
  AIProviderAdapter,
  AIProviderMessage,
  AIProviderResponse,
  ToolDefinition,
} from './types.js';
import { logger } from '../../utils/logger.js';

export class GeminiAdapter implements AIProviderAdapter {
  private readonly apiKey: string | undefined;
  private readonly modelName: string;

  constructor(apiKey?: string, modelName = 'gemini-2.5-flash') {
    this.apiKey = apiKey || process.env['GEMINI_API_KEY'];
    this.modelName = modelName;
  }

  async generateResponse(
    systemPrompt: string,
    history: AIProviderMessage[],
    tools: ToolDefinition[]
  ): Promise<AIProviderResponse> {
    if (!this.apiKey) {
      logger.warn('Gemini API key is not configured. Falling back to local buddy inference.');
      return this.localFallback(history, tools);
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.modelName}:generateContent?key=${this.apiKey}`;

      // Convert tools to Gemini functionDeclarations format
      const functionDeclarations = tools.map((t) => ({
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      }));

      // Convert history to Gemini contents format
      const contents = history.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const body = {
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        tools: [{ functionDeclarations }],
        generationConfig: {
          temperature: 0.2, // Low temperature for high factual accuracy
          maxOutputTokens: 1000,
        },
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errText = await res.text();
        logger.error({ status: res.status, errText }, 'Gemini API call failed');
        return this.localFallback(history, tools);
      }

      const json = (await res.json()) as any;
      const candidate = json.candidates?.[0]?.content?.parts || [];

      // Check for function calls
      const functionCallPart = candidate.find((p: any) => p.functionCall);
      if (functionCallPart) {
        return {
          content: '',
          toolCalls: [
            {
              toolName: functionCallPart.functionCall.name,
              arguments: functionCallPart.functionCall.args || {},
            },
          ],
        };
      }

      const textPart = candidate.find((p: any) => p.text);
      return {
        content: textPart ? textPart.text : 'I am here to help you navigate your college city.',
      };
    } catch (error) {
      logger.error({ error }, 'Exception calling Gemini API');
      return this.localFallback(history, tools);
    }
  }

  private localFallback(
    history: AIProviderMessage[],
    _tools: ToolDefinition[]
  ): AIProviderResponse {
    const lastUserMsg = [...history].reverse().find((m) => m.role === 'user');
    const query = lastUserMsg?.content.toLowerCase() || '';

    // Smart intent detector when offline or API key absent
    if (query.includes('pg') || query.includes('hostel') || query.includes('room') || query.includes('flat')) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'searchAccommodationListings',
            arguments: {},
          },
        ],
      };
    }

    if (query.includes('tiffin') || query.includes('food') || query.includes('laundry') || query.includes('meal')) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: {},
          },
        ],
      };
    }

    if (query.includes('metro') || query.includes('bus') || query.includes('commute') || query.includes('travel')) {
      return {
        content: 'I can help you navigate transit options. Please mention your college name to get specific route guidance!',
      };
    }

    return {
      content:
        'Namaste! I am your UrbanMate Buddy. I can help you discover verified student PGs, compare student hostels, find tiffin meal services, or get campus transit guidance. How can I help you settle in?',
    };
  }
}
