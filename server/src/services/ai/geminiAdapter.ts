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
    // 1. Check if history contains a tool response to synthesize
    const toolMsg = [...history].reverse().find((m) => m.role === 'tool');
    if (toolMsg) {
      try {
        const toolData = JSON.parse(toolMsg.content);

        if (toolMsg.name === 'searchAccommodationListings') {
          const listings = (toolData.listings || []) as any[];
          if (listings.length === 0) {
            return {
              content:
                'I checked our verified campus database, but could not find accommodations matching those exact filters. Try broadening your budget or locality preferences in the Accommodations tab!',
            };
          }

          const itemsText = listings
            .slice(0, 3)
            .map(
              (l) =>
                `• **${l.title}** (${l.locality}): Starting around ₹${
                  l.pricing?.tripleOccupancyPrice || l.pricing?.doubleOccupancyPrice || '8,500'
                }/month. Verified amenities: ${(l.amenities || []).slice(0, 3).join(', ')}. Rating: ★ ${
                  l.rating || 4.5
                }/5.`
            )
            .join('\n');

          return {
            content: `Here are the top verified student accommodations near your campus that I found:\n\n${itemsText}\n\n💡 **Senior Buddy Tip**: Always verify whether Wi-Fi and food are included in the base rent, and make sure your security deposit terms specify a maximum 30-day refund window upon move-out.`,
          };
        }

        if (toolMsg.name === 'compareAccommodation') {
          const properties = (toolData.properties || []) as any[];
          if (properties.length < 2) {
            return {
              content:
                'To compare accommodations side-by-side, please select at least two verified PGs from the listings tab!',
            };
          }

          const compText = properties
            .map(
              (p) =>
                `• **${p.title}** (${p.locality}): Rent ₹${p.doubleOccupancyPrice}/mo • Deposit ₹${p.securityDeposit} • Rating ★ ${p.rating}/5`
            )
            .join('\n');

          return {
            content: `Here is the side-by-side comparison for you:\n\n${compText}\n\n💡 **Senior Buddy Tip**: The closer option can save you up to 45 minutes of daily commute in peak morning college rush hours!`,
          };
        }

        if (toolMsg.name === 'findNearbyServices') {
          const services = (toolData.services || []) as any[];
          if (services.length === 0) {
            return {
              content:
                'I could not find services matching that category right now, but verified student dabbas and laundry partners are available under the Daily Services tab!',
            };
          }

          const itemsText = services
            .slice(0, 3)
            .map(
              (s) =>
                `• **${s.name}**: Starts at ₹${s.startingPrice}. ${
                  s.deliveryAvailable ? '✓ Doorstep hostel delivery' : 'Pickup only'
                }. Contact: ${s.contactNumber}.`
            )
            .join('\n');

          return {
            content: `Here are verified student providers near your college campus:\n\n${itemsText}\n\n💡 **Senior Buddy Tip**: Order a 1-day or 3-day trial tiffin first before locking into a monthly subscription!`,
          };
        }

        if (toolMsg.name === 'getTransportGuidance') {
          const routes = (toolData.routes || []) as any[];
          const routesText = routes
            .slice(0, 2)
            .map((r) => `• **${r.originLocality} → ${r.destinationCampus}**: ${r.details}`)
            .join('\n');

          return {
            content: `Here is the verified transit route breakdown for your college commute:\n\n${routesText}\n\n💡 **Night Travel Safety**: BMTC feeder shuttles and metro lines run safely until 10:30 PM. For late night travel, prefer verified prepaid autos or direct Gate 1 campus drop-offs.`,
          };
        }
      } catch {
        // fallback
      }
    }

    // 2. Initial query intent detection
    const lastUserMsg = [...history].reverse().find((m) => m.role === 'user');
    const query = lastUserMsg?.content.toLowerCase() || '';

    // Housing / PG Intent
    if (
      query.includes('pg') ||
      query.includes('hostel') ||
      query.includes('room') ||
      query.includes('flat') ||
      query.includes('stay') ||
      query.includes('accommodation')
    ) {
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

    // Compare Intent
    if (query.includes('compare') || query.includes('versus') || query.includes('vs')) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'compareAccommodation',
            arguments: { listingIds: ['poi-cambridge-pg', 'poi-zolo-scholar'] },
          },
        ],
      };
    }

    // Daily Food / Tiffin / Laundry
    if (
      query.includes('tiffin') ||
      query.includes('food') ||
      query.includes('mess') ||
      query.includes('laundry') ||
      query.includes('meal') ||
      query.includes('dabba')
    ) {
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

    // Transit & Commute
    if (
      query.includes('metro') ||
      query.includes('bus') ||
      query.includes('commute') ||
      query.includes('travel') ||
      query.includes('route') ||
      query.includes('auto')
    ) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'getTransportGuidance',
            arguments: { collegeId: 'college-christ' },
          },
        ],
      };
    }

    // Safety & Late Night Travel
    if (query.includes('safe') || query.includes('safety') || query.includes('night') || query.includes('sos')) {
      return {
        content:
          'Student Safety Checklist around Campus:\n• **Well-lit Corridors**: SG Palya Main Road and Hosur Road have active student presence and CCTV coverage up to 11:30 PM.\n• **Campus Gate Protocols**: Gate 1 has a 24/7 security warden booth and police assistance kiosk.\n• **Emergency Transit**: If traveling after 10 PM, take direct app-based rides or shared auto stands directly at Dairy Circle.\n• **UrbanMate SOS**: Keep campus security (+91 80 4012 9100) and national student helpline (112) on speed dial.',
      };
    }

    // Rent Deposit & Contracts
    if (
      query.includes('deposit') ||
      query.includes('contract') ||
      query.includes('agreement') ||
      query.includes('warden') ||
      query.includes('receipt')
    ) {
      return {
        content:
          'Essential Student Rent & Agreement Guidelines:\n1. **Standard Deposit**: Never pay more than 1 to 2 months rent as security deposit for student PGs.\n2. **Notice Period**: Standard notice period is 30 days. Ensure this is explicitly stated in your written agreement.\n3. **Electricity Charges**: Clarify whether electricity is included or charged per sub-meter unit (typical rate: ₹8-10/unit).\n4. **Food Policy**: Check whether opting out of weekend meals reduces your monthly rent fee.',
      };
    }

    return {
      content:
        'Namaste! I am your UrbanMate AI Buddy. I have mapped your college perimeter, verified PGs, food dabbas, and commute routes. Ask me anything about finding a room, tiffin services, safety after dark, or rent agreements!',
    };
  }
}
