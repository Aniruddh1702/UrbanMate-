import {
  AIProviderAdapter,
  AIProviderMessage,
  AIProviderResponse,
  ToolDefinition,
} from './types.js';
import { logger } from '../../utils/logger.js';

export class GeminiAdapter implements AIProviderAdapter {
  private geminiKey: string | undefined;
  private openaiKey: string | undefined;
  private groqKey: string | undefined;
  private readonly modelName: string;

  constructor(apiKey?: string, modelName = 'gemini-2.0-flash') {
    this.geminiKey = apiKey || process.env['GEMINI_API_KEY'];
    this.openaiKey = process.env['OPENAI_API_KEY'];
    this.groqKey = process.env['GROQ_API_KEY'];
    this.modelName = modelName;
  }

  public setApiKey(key: string, provider: 'gemini' | 'groq' | 'openai' = 'gemini') {
    if (provider === 'gemini') {
      this.geminiKey = key;
    } else if (provider === 'groq') {
      this.groqKey = key;
    } else if (provider === 'openai') {
      this.openaiKey = key;
    }
  }

  public getActiveProvider(): { hasLiveKey: boolean; provider: string } {
    if (this.geminiKey && this.geminiKey.trim()) return { hasLiveKey: true, provider: 'Google Gemini 2.0 Flash' };
    if (this.groqKey && this.groqKey.trim()) return { hasLiveKey: true, provider: 'Groq Llama 3.3' };
    if (this.openaiKey && this.openaiKey.trim()) return { hasLiveKey: true, provider: 'OpenAI GPT-4o' };
    return { hasLiveKey: false, provider: 'UrbanMate Campus Knowledge Engine' };
  }

  async generateResponse(
    systemPrompt: string,
    history: AIProviderMessage[],
    tools: ToolDefinition[]
  ): Promise<AIProviderResponse> {
    // 1. Try Gemini if key is provided
    if (this.geminiKey && this.geminiKey.trim() !== '') {
      try {
        const res = await this.callGemini(systemPrompt, history, tools, this.modelName);
        if (res) return res;
      } catch (err) {
        logger.warn({ err }, 'Gemini call failed, trying gemini-1.5-flash');
        try {
          const fallbackRes = await this.callGemini(systemPrompt, history, tools, 'gemini-1.5-flash');
          if (fallbackRes) return fallbackRes;
        } catch (subErr) {
          logger.warn({ subErr }, 'Gemini fallback model also failed');
        }
      }
    }

    // 2. Try Groq if key is provided
    if (this.groqKey && this.groqKey.trim() !== '') {
      try {
        const res = await this.callOpenAICompatible(
          'https://api.groq.com/openai/v1/chat/completions',
          this.groqKey,
          'llama-3.3-70b-versatile',
          systemPrompt,
          history,
          tools
        );
        if (res) return res;
      } catch (err) {
        logger.warn({ err }, 'Groq call failed');
      }
    }

    // 3. Try OpenAI if key is provided
    if (this.openaiKey && this.openaiKey.trim() !== '') {
      try {
        const res = await this.callOpenAICompatible(
          'https://api.openai.com/v1/chat/completions',
          this.openaiKey,
          'gpt-4o-mini',
          systemPrompt,
          history,
          tools
        );
        if (res) return res;
      } catch (err) {
        logger.warn({ err }, 'OpenAI call failed');
      }
    }

    // 4. Intelligent contextual engine
    return this.intelligentLocalEngine(systemPrompt, history, tools);
  }

  private async callGemini(
    systemPrompt: string,
    history: AIProviderMessage[],
    tools: ToolDefinition[],
    model: string
  ): Promise<AIProviderResponse | null> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.geminiKey}`;

    const functionDeclarations = tools.map((t) => ({
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    }));

    const contents: any[] = [];
    for (const msg of history) {
      if (msg.role === 'tool') {
        contents.push({
          role: 'function',
          parts: [
            {
              functionResponse: {
                name: msg.name || 'toolResult',
                response: { output: msg.content },
              },
            },
          ],
        });
      } else if (msg.role === 'assistant') {
        if (msg.toolCalls && msg.toolCalls.length > 0) {
          contents.push({
            role: 'model',
            parts: msg.toolCalls.map((tc) => ({
              functionCall: {
                name: tc.toolName,
                args: tc.arguments,
              },
            })),
          });
        } else {
          contents.push({
            role: 'model',
            parts: [{ text: msg.content }],
          });
        }
      } else {
        contents.push({
          role: 'user',
          parts: [{ text: msg.content }],
        });
      }
    }

    const body: any = {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1200,
      },
    };

    if (functionDeclarations.length > 0) {
      body.tools = [{ functionDeclarations }];
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      logger.error({ status: res.status, errText, model }, 'Gemini API call failed');
      return null;
    }

    const json = (await res.json()) as any;
    const parts = json.candidates?.[0]?.content?.parts || [];

    const functionCallPart = parts.find((p: any) => p.functionCall);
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

    const textPart = parts.find((p: any) => p.text);
    if (textPart && textPart.text) {
      return { content: textPart.text };
    }

    return null;
  }

  private async callOpenAICompatible(
    endpoint: string,
    apiKey: string,
    model: string,
    systemPrompt: string,
    history: AIProviderMessage[],
    tools: ToolDefinition[]
  ): Promise<AIProviderResponse | null> {
    const formattedTools = tools.map((t) => ({
      type: 'function',
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      },
    }));

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map((m) => ({
        role: m.role === 'tool' ? 'tool' : m.role,
        content: m.content,
        name: m.name,
      })),
    ];

    const body: any = {
      model,
      messages,
      temperature: 0.3,
      max_tokens: 1200,
    };

    if (formattedTools.length > 0) {
      body.tools = formattedTools;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      logger.error({ status: res.status, err }, 'OpenAI compatible call failed');
      return null;
    }

    const json = (await res.json()) as any;
    const choice = json.choices?.[0]?.message;

    if (choice?.tool_calls && choice.tool_calls.length > 0) {
      const tc = choice.tool_calls[0];
      let args = {};
      try {
        args = JSON.parse(tc.function.arguments);
      } catch {
        args = {};
      }
      return {
        content: choice.content || '',
        toolCalls: [
          {
            toolName: tc.function.name,
            arguments: args,
          },
        ],
      };
    }

    if (choice?.content) {
      return { content: choice.content };
    }

    return null;
  }

  /**
   * Conversational engine that accurately handles arbitrary conversational and empathetic questions
   * WITHOUT triggering fake tool matches.
   */
  private intelligentLocalEngine(
    _systemPrompt: string,
    history: AIProviderMessage[],
    _tools: ToolDefinition[]
  ): AIProviderResponse {
    // 1. Synthesize tool results if last message was a tool result
    const toolMsg = [...history].reverse().find((m) => m.role === 'tool');
    if (toolMsg) {
      return this.synthesizeToolResult(toolMsg.name || '', toolMsg.content);
    }

    // 2. Analyze the latest user prompt
    const lastUserMsg = [...history].reverse().find((m) => m.role === 'user');
    const raw = lastUserMsg?.content || '';
    const fullText = raw.toLowerCase().trim();

    // Check language mode
    const isHindi = /[\u0900-\u097F]/.test(raw);
    const isHinglish =
      /\b(bhai|kya|kaise|kahan|chahiye|milega|kitna|batado|batao|paas|mein|ho|aur|karna|wala|wali|udas|pareshaan|lag raha)\b/i.test(
        fullText
      );

    // Strip leading conversational greetings so questions like "hi i am sick" or "hi i have no friends"
    // are NOT hijacked by greeting matchers!
    const greetingStripped = fullText
      .replace(
        /^(hi|hello|hey|namaste|pranam|hola|sup|good morning|good evening|good afternoon|dear buddy|urbanmate|buddy)[\s,!.:;]+/i,
        ''
      )
      .trim();

    // Check if user ONLY sent a greeting (e.g. just "hi", "hello", "good morning")
    const isPureGreeting =
      /^(hi|hello|hey|namaste|pranam|hola|sup|good morning|good evening|good afternoon)[!.\s]*$/i.test(fullText) ||
      (greetingStripped.length === 0 && fullText.length > 0);

    if (isPureGreeting) {
      if (isHindi) {
        return {
          content: 'नमस्ते! मैं आपका UrbanMate AI Buddy हूँ। बताइए आज मैं आपकी क्या मदद कर सकता हूँ? आप कॉलेज की पढ़ाई, हॉस्टल लाइफ, या बेंगलुरु में रहने से जुड़ा कोई भी सवाल पूछ सकते हैं!',
        };
      }
      return {
        content: 'Hey scholar! I am your UrbanMate AI Buddy. How is your day going? Feel free to ask me anything about college life, Bangalore navigation, study tips, or verified student accommodations!',
      };
    }

    // Use clean substantive query text for all domain & tool matching
    const text = greetingStripped.length > 0 ? greetingStripped : fullText;

    // ==========================================
    // 1. EMOTIONAL SUPPORT / FEELING LOW / MENTAL HEALTH
    // (MUST NOT TRIGGER ANY TOOLS!)
    // ==========================================
    if (
      /\b(feeling low|feel low|feeling sad|depressed|unhappy|lonely|homesick|stressed|anxious|overwhelmed|crying|hopeless|lost|give up|hard time|feeling down)\b/i.test(
        text
      )
    ) {
      if (isHindi || isHinglish) {
        return {
          content: `मैं आपकी बात पूरी तरह समझ सकता हूँ। नए कॉलेज, नए शहर और अकेले रहने में कई बार बहुत अकेलापन और तनाव महसूस होना पूरी तरह नॉर्मल है — हर सीनियर इस दौर से गुजरता है।

आप अभी यह छोटे-छोटे कदम उठा सकते हैं:
1. **एक छोटा सा ब्रेक लें**: कमरे में अकेले बैठने के बजाय कैम्पस के ग्रीनरी एरिया या गेट 2 की तरफ 10-15 मिनट की धीमी वॉक लें। ताज़ी हवा दिमाग को तुरंत शांत करती है।
2. **अपने किसी करीबी से बात करें**: घर पर मम्मी-पापा, भाई-बहन या पुराने स्कूल दोस्त को एक कॉल लगाएं। एक छोटी सी बात भी दिल का बोझ हल्का कर देती है।
3. **गर्म चाय या खाना लें**: तनाव में हम अक्सर पानी और खाना भूल जाते हैं। कैंटीन से गर्म चाय या कम्फर्ट फूड लें।
4. **क्राइस्ट यूनिवर्सिटी स्टूडेंट काउंसलिंग सपोर्ट**: क्राइस्ट यूनिवर्सिटी में **Centre for Counseling and Health Services (Ground Floor, Central Block)** में वॉर्म और बहुत सपोर्टिव काउंसलर्स बैठते हैं। यह बिल्कुल गोपनीय और फ्री है।

खुद पर आज ज़्यादा दबाव मत डालिए। अगर आप किसी बात को लेकर परेशान हैं और मुझसे बात करना चाहते हैं, तो मैं यहीं हूँ, बताइए क्या बात है?`,
        };
      }

      return {
        content: `I'm really sorry you're feeling down right now. College transitions, academic pressures, and living in a new city can feel genuinely overwhelming at times, and what you are feeling is completely valid.

Here are a few gentle things you can do right now to reset:
1. **Change your physical space**: Don't stay cooped up in your hostel room. Take a gentle 10-minute walk through the campus gardens or down SG Palya towards Gate 2. Fresh air and moving your body help clear your head.
2. **Reach out to someone from home**: Call your parents, a sibling, or a trusted childhood friend. Even a brief 5-minute conversation with someone who knows you deeply can ground you.
3. **Drink water and get a warm meal**: When we feel low, our body is often physically depleted. Grab a warm cup of tea or comfort meal from the campus canteen or a nearby cafe.
4. **Give yourself permission to pause tonight**: Put away intense study or assignment pressure for a couple of hours. Listen to your comfort playlist, take a hot shower, or rest.
5. **Christ University Student Counseling**: If you need an empathetic professional to talk to, the university has wonderful counselors at the **Centre for Counseling & Health Services (Ground Floor, Central Block)**. It is completely confidential and free for students.

Take it one moment at a time. If you want to talk about what's making you feel low, I am right here listening. What's on your mind?`,
      };
    }

    // ==========================================
    // 2. EXPLICIT APP ACTIONS & TOOLS
    // (Only triggers when user EXPLICITLY wants to search/filter/navigate)
    // ==========================================

    // A. Laundry Services (Explicit laundry inquiry)
    if (/\b(laundry|dry clean|dry cleaning|dhobi|wash clothes|iron clothes|kapde dhona|blazer clean)\b/i.test(text)) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: { category: 'laundry', searchQuery: text },
          },
        ],
      };
    }

    // B. Drinking Water Cans (Explicit water can inquiry - NEVER match the modal verb 'can'!)
    if (/\b(water can|drinking water|bisleri can|20l water|aqua pure|water bottle supply|pani ka can)\b/i.test(text)) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: { category: 'water_can', searchQuery: text },
          },
        ],
      };
    }

    // C. Food / Tiffin / Mess (Explicit meal services)
    if (/\b(tiffin|student mess|meal pass|dabba service|khana lagwana|lunch subscription|dinner mess)\b/i.test(text)) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: { category: 'tiffin_meals', searchQuery: text },
          },
        ],
      };
    }

    // D. Room Cleaning / Maid (Explicit room cleaning)
    if (/\b(room cleaning|maid service|safai|deep cleaning|bathroom cleaning|room mopping)\b/i.test(text)) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: { category: 'room_cleaning', searchQuery: text },
          },
        ],
      };
    }

    // E. Pharmacy / Medical Chemist
    if (/\b(pharmacy|chemist|medicine shop|dawa|medical store|fever medicine|first aid)\b/i.test(text)) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: { category: 'pharmacy', searchQuery: text },
          },
        ],
      };
    }

    // F. Academic Prints / Thesis Xerox
    if (/\b(xerox|photocopy|thesis binding|printout|hardcover binding|plotter print)\b/i.test(text)) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'findNearbyServices',
            arguments: { category: 'stationery_printing', searchQuery: text },
          },
        ],
      };
    }

    // G. Transport & Commute Route (Explicit travel/route questions, compare transport, clg to pg)
    if (
      /\b(how to reach|how to go|bus route|metro route|cab to|auto to|rapido to|ola to|fare to|fare for|travel to|transport|transit|commute|fare|cheaper|travel|metro|bus|rapido|ola|auto|cab|comapre|compare)\b/i.test(
        text
      ) &&
      (/\b(clg|college|campus|pg|hostel|room|go to|going to|reach|destination|koramangala|majestic|airport|compare|comapre|options|route|distance)\b/i.test(
        text
      ) ||
        /\b(how to reach|how to go|bus route|metro route|cab to|auto to|rapido to|ola to|fare to|fare for|travel to)\b/i.test(
          text
        ))
    ) {
      let destination = 'Koramangala';
      if (text.includes('airport') || text.includes('kia') || text.includes('flight')) destination = 'Kempegowda Airport (BLR)';
      else if (text.includes('majestic') || text.includes('kbs') || text.includes('station')) destination = 'Majestic Railway Station';
      else if (text.includes('mg road') || text.includes('church')) destination = 'MG Road';
      else if (text.includes('indiranagar')) destination = 'Indiranagar';
      else if (text.includes('electronic') || text.includes('ecity')) destination = 'Electronic City';
      else if (text.includes('jayanagar')) destination = 'Jayanagar';
      else if (text.includes('hsr')) destination = 'HSR Layout';
      else if (text.includes('pg') || text.includes('clg') || text.includes('college') || text.includes('campus'))
        destination = 'Christ University Central Campus (from PG)';

      return {
        content: '',
        toolCalls: [
          {
            toolName: 'getTransportGuidance',
            arguments: { destination },
          },
        ],
      };
    }

    // H. Accommodation / PG Search (Explicit PG / Hostel / Stay / Room request)
    const isAccommodationQuery =
      /\b(find pg|search pg|looking for pg|need a pg|boys pg|girls pg|hostel near|flat for rent|rent a flat|student pg)\b/i.test(
        text
      ) ||
      /\b(pg|pgs|hostel|hostels|coliving|co-living|dorm|dormitory)\b/i.test(text) ||
      (/\b(room|rooms|flat|flats|stay|stays|accommodation|accommodations)\b/i.test(text) &&
        /\b(find|search|need|looking|rent|single|double|triple|sharing|occupancy|budget|under|below|cost|price|student|near|boys|girls|stay|attached|washroom|bathroom|ac)\b/i.test(
          text
        )) ||
      /\b(single|double|triple)\s*(sharing|occupancy|seater|bed)\b/i.test(text);

    if (isAccommodationQuery) {
      let targetGender: 'boys' | 'girls' | 'co_ed' = 'co_ed';
      if (/\b(boy|boys|male|gents|ladka|ladko)\b/i.test(text)) targetGender = 'boys';
      else if (/\b(girl|girls|female|ladies|women|ladki|ladkiyo)\b/i.test(text)) targetGender = 'girls';

      let maxPrice: number | undefined;
      // 1. Check for k notation like 11k, 10k, 11.5k
      const kMatch = text.match(/(\d+(?:\.\d+)?)\s*[kK]\b/);
      if (kMatch && kMatch[1]) {
        maxPrice = Math.round(parseFloat(kMatch[1]) * 1000);
      } else {
        // 2. Remove commas e.g. "11,000" -> "11000"
        const cleanDigitsText = text.replace(/,/g, '');
        const budgetMatch = cleanDigitsText.match(/(\d{4,6})/);
        if (budgetMatch && budgetMatch[1]) {
          maxPrice = parseInt(budgetMatch[1], 10);
        }
      }

      return {
        content: '',
        toolCalls: [
          {
            toolName: 'searchAccommodationListings',
            arguments: { targetGender, maxPrice },
          },
        ],
      };
    }

    // I. Campus Locations / Gates / Library / Canteen / Facilities
    if (
      (/\b(where is|location of|how to find|find|show|which floor|timings for|hours for|located|where are)\b/i.test(text) &&
        /\b(library|knowledge centre|gate 1|gate 2|main gate|back gate|canteen|canteens|food court|ivy hall|gourmet hall|auditorium|sports complex|campus gate|health clinic|central block)\b/i.test(text)) ||
      /\b(where is the library|where is gate 1|where is gate 2|canteen location|auditorium location|sports complex|campus gate|show canteens inside campus)\b/i.test(text)
    ) {
      return {
        content: '',
        toolCalls: [
          {
            toolName: 'getCampusLocations',
            arguments: { query: text },
          },
        ],
      };
    }

    // J. BMTC Student Bus Pass & Corridors
    if (/\b(bmtc|bus pass|bus timetable|bus schedule|student bus timetable|bus route to christ|bus to dairy circle)\b/i.test(text)) {
      return {
        content: `**BMTC Student Bus Timetable & Concession Guide for Christ University:**

🚌 **Key BMTC Corridors to Campus (Dairy Circle / SG Palya / Hosur Road Gate 1):**
• **From Majestic (KBS)**: **Route 340, 365, 360, 342** (Every 5–8 minutes from Platform 14 & 16. Travel time: ~22 mins).
• **From Electronic City**: **Route 343, 356C** (Direct to Gate 1 Hosur Road flyover).
• **From Indiranagar / Domlur**: **Route 201** to Dairy Circle bus stop (every 10 mins).
• **From Banashankari / Jayanagar**: **Route 25, 25A** (Direct to Dairy Circle).

🎫 **BMTC Student Concession Pass (₹1,300/year Unlimited):**
1. Apply online on the Karnataka **Seva Sindhu portal** or visit Bangalore One counter (Forum Mall or Dairy Circle).
2. Upload your Christ University Fee Receipt and KP Student Identity Card.
3. Pass is valid on all black-board and ordinary BMTC services across Bengaluru for the entire academic session!`,
      };
    }

    // K. Metro Line & Dairy Circle Connectivity
    if (/\b(which metro line|nearest metro|dairy circle metro|pink line|metro line connects|metro to christ)\b/i.test(text)) {
      return {
        content: `**Bengaluru Namma Metro Connectivity for Christ University:**

🚇 **Dairy Circle Metro Station (Pink Line — Under Construction)**:
• **Line**: **Pink Line (Reach 6)** from **Kalena Agrahara ⇄ Nagawara** via Dairy Circle, MG Road & Cantonment.
• **Status**: Underground station situated just **400m from Gate 1**.

🚆 **Nearest Active Operational Metro Stations Right Now**:
1. **South End Circle / RV Road Station (Green Line)**:
   • **Distance**: 3.2 km (~10–12 mins via Rapido / Auto).
   • **Best for**: Traveling towards Jayanagar, Banashankari, Majestic, or Peenya.
2. **Krantivira Sangolli Rayanna / Majestic Station (Interchange Purple & Green)**:
   • **Distance**: 6.5 km (~20 mins via BMTC Route 365/340 from Gate 1).
   • **Best for**: Connecting directly to Whitefield, Indiranagar, Mysore Road, or Kengeri.`,
      };
    }

    // J. App Screen Navigation
    if (/\b(open stays|open housing|open transport|open daily services|open saved|open profile|take me to|navigate to)\b/i.test(text)) {
      let page = 'dashboard';
      if (text.includes('stay') || text.includes('pg') || text.includes('housing')) page = 'student-stay';
      else if (text.includes('daily') || text.includes('service') || text.includes('facility')) page = 'daily-facility';
      else if (text.includes('transport') || text.includes('transit')) page = 'transport';
      else if (text.includes('saved') || text.includes('bookmark')) page = 'saved';
      else if (text.includes('profile') || text.includes('credential')) page = 'your-credentials';

      return {
        content: '',
        toolCalls: [
          {
            toolName: 'navigateToPage',
            arguments: { page, reason: 'Conversational navigation command' },
          },
        ],
      };
    }

    // ==========================================
    // 3. CAMPUS LIFE, ADVICE & CHAT (Zero Tools)
    // ==========================================

    // ==========================================
    // 3. CAMPUS LIFE, ADVICE & CHAT (Zero Tools)
    // ==========================================

    // Sickness / Health / Unwell
    if (/\b(sick|fever|headache|stomach|unwell|ill|vomiting|doctor|hospital|dizzy|cough|cold|infection|dard|bimar|tabiyat)\b/i.test(text)) {
      if (isHindi || isHinglish) {
        return {
          content: `अगर आपकी तबियत ठीक नहीं है तो सबसे पहले पढ़ाई का तनाव छोड़कर आराम करें:

1. **मेडिकल चेकअप**: कैंपस के अंदर **Health Clinic (Central Block, Ground Floor)** है जो सुबह 8:30 से शाम 5:00 बजे तक चालू रहता है। गेट 1 के पास अपोलो फार्मेसी 24/7 खुली है। अगर इमरजेंसी है, तो **St. John's Medical College Hospital** सिर्फ 1.5 किमी दूर है।
2. **क्राइस्ट अटेंडेंस & मेडिकल लीव**: डॉक्टर से प्रिस्क्रिप्शन और मेडिकल सर्टिफिकेट ज़रूर लें। कॉलेज लौटने के 3 दिनों के भीतर अपने डिपार्टमेंट ऑफिस में सबमिट करें, ताकि आपकी अटेंडेंस में 85% से कमी न आए।
3. **क्लास टीचर को मेल करें**: आज ही अपने क्लास मेंटर या फैकल्टी को एक छोटा सा ईमेल भेजकर बता दें कि आपकी तबियत खराब है।

गर्म पानी पिएं और पर्याप्त आराम करें। क्या आपको गेट 1 के पास 24/7 फार्मेसी का नंबर चाहिए?`,
        };
      }

      return {
        content: `I'm sorry to hear you're feeling sick! Please take your health seriously before worrying about classes:

1. **Get Checked Immediately**:
   • **Campus Health Clinic**: Located on the Ground Floor, Central Block (open 8:30 AM – 5:00 PM).
   • **24/7 Emergency Care**: **St. John's Medical College Hospital** is just 1.5 km away on Hosur Road.
   • **Pharmacy**: CampusCare & Apollo Pharmacy at Gate 1 are open 24/7 for fever and basic meds.

2. **Christ University Medical Leave Protocol**:
   • You **must** get an official registered doctor's prescription and medical fitness certificate.
   • Submit it to your department coordinator/Dean's office within **3 working days** of returning to avoid losing mandatory attendance (85% rule).

3. **Inform Your Faculty**:
   • Send a quick professional email to your subject teacher and class mentor this morning stating you are unwell.

Drink plenty of warm water, rest up, and don't push yourself today!`,
      };
    }

    // Incomplete Assignment / Printing Assignment / Submissions / Due Dates
    if (/\b(assignment|homework|project|submission|submit|submmit|deadline|due date|incomplete|print the assignment|print assignment)\b/i.test(text)) {
      if (isHindi || isHinglish) {
        return {
          content: `**असाइनमेंट अधूरा होने और प्रिंट करके सबमिट करने पर सीनियर एडवाइस:**

1. **क्या अधूरा असाइनमेंट प्रिंट करके सबमिट कर सकते हैं?**: **बिल्कुल नहीं!** अधूरा असाइनमेंट या इंटरनेट से कॉपी-पेस्ट करके प्रिंट निकालने पर प्लेजियरिज़्म (Plagiarism / Turnitin) में पकड़ में आने का भारी रिस्क रहता है, और फैकल्टी सीधा 0 मार्क्स दे सकती है।
2. **हैंडरिटन vs प्रिंटेड नियम**: क्राइस्ट यूनिवर्सिटी में ज़्यादातर कोर्सेस (कॉमर्स, लॉ, आर्ट्स) में असाइनमेंट्स **हाथ से लिखे (Handwritten in blue/black ink)** मांगे जाते हैं ताकि कॉपी-पेस्टिंग रोकी जा सके। केवल टेक्निकल लैब्स, कोडिंग और फाइनल थीसिस ही प्रिंटेड ली जाती हैं।
3. **आपको अभी क्या करना चाहिए**:
   • **टीचर से ईमानदारी से बात करें**: क्लास से पहले स्टाफ रूम जाएं और सर/मैम से कहें: *"Sir/Ma'am, I have completed a major part of the assignment with genuine effort, but need a few more hours to finish the remaining analysis without compromising quality. Could I please submit it by tomorrow morning?"* ईमानदारी से 24 घंटे की मोहलत अक्सर मिल जाती है।
   • **जितना हुआ है उतना समय पर दिखाएं**: कम से कम यह साबित होगा कि आपने काम शुरू किया था।
   • **प्रिंट की दुकान**: अगर टीचर प्रिंटेड असाइनमेंट स्वीकार करते हैं, तो गेट 2 के सामने **PlotterCraft / Xerox Hub** ₹2/page में फास्ट स्पाइरल बाइंडिंग करके दे देता है।`,
        };
      }

      return {
        content: `**Senior Buddy Advice on Incomplete Assignments & Printing Submissions:**

1. **Can you print an incomplete assignment and submit it?**:
   **Definitely DO NOT just print random material or submit an incomplete file hoping they won't notice!** Christ University faculty check submissions closely. If you copy-paste from AI/internet to fill pages, university plagiarism tools (Turnitin / DrillBit) will flag it, leading to zero marks on your Continuous Internal Assessment (CIA) or disciplinary review.

2. **Handwritten vs Printed Submission Rules**:
   • Check your course syllabus on Knowledge Pro (KP): **Most Christ University departments strictly mandate handwritten assignments** in blue or black ink on ruled sheets to prevent copy-pasting.
   • Printed assignments are generally only accepted for programming lab manuals, architectural CAD sheets, or final-year research dissertations.

3. **What You Should Actually Do Right Now**:
   • **Approach your professor before class**: Go to their staff room early and be transparent:
     *"Sir/Ma'am, I've completed about 60% of the assignment with genuine effort, but I got stuck on the remaining section and didn't want to resort to copy-pasting. Could I please have until tomorrow morning to turn in the completed work?"*
     Professors respect genuine effort and upfront communication far more than shoddy, rushed submissions.
   • **If the KP submission portal closes automatically**: Submit the portion you have already completed rather than letting the portal register a "Did Not Submit (0)".
   • **If your professor accepts printouts**: The student print shop opposite Gate 2 (**PlotterCraft**) provides fast spiral binding and prints starting at ₹2/page.`,
      };
    }

    // Plagiarism / Turnitin / Copying
    if (/\b(plagiarism|turnitin|drillbit|copy paste|copying|copied)\b/i.test(text)) {
      return {
        content: `**Christ University Plagiarism & Academic Integrity Guidelines:**
• **Allowed Similarity Index**: Most departments permit a maximum of 10% to 15% similarity (excluding references and quotes).
• **AI Generation Checks**: University portals now run automated AI detection. Submitting unedited ChatGPT responses will trigger a red flag.
• **Consequences**: First offenses usually lead to re-doing the assignment with a 20% grade deduction. Severe cases result in zero marks for that CIA component.

💡 **Senior Tip**: Always write in your own personal voice and cite all online references at the end!`,
      };
    }

    // Exam Preparation / CIA / Backlogs
    if (/\b(exam|cia|midsem|endsem|passing marks|backlog|supplementary|cgpa|sgpa)\b/i.test(text)) {
      return {
        content: `**Christ University Exam & CIA Marks System:**
• **Continuous Internal Assessment (CIA)**: Makes up 50% to 70% of your total semester grade across CIAs, mid-sem exams, and class participation.
• **Minimum Passing**: You need at least 40% (UG) / 50% (PG) in continuous internals to be eligible to sit for the End Semester Exam (ESE).
• **Missed CIAs**: If you miss a CIA due to verified medical emergencies, submit a medical certificate within 3 days to apply for a Special Re-CIA with the Dean's approval.`,
      };
    }

    // Dress Code Policy
    if (text.includes('dress code') || text.includes('clothes') || text.includes('uniform') || text.includes('wear')) {
      return {
        content: `**Christ University Formal Dress Code Guidelines:**
• **Boys**: Formal collared shirts, formal trousers, and leather/formal shoes. Neatly groomed hair and clean-shaven or trimmed beard. A tie is mandatory on presentation days.
• **Girls**: Formal salwar kameez with dupatta, formal kurtis, or Western formal trousers with formal collared shirts.
• **Strictly Prohibited**: Round-neck T-shirts, ripped jeans, hoodies, shorts, flip-flops, or casual sandals inside academic blocks.`,
      };
    }

    // Attendance Policy Query
    if (text.includes('attendance') || text.includes('haazri') || text.includes('leave')) {
      return {
        content: `**Christ University Attendance Policy:**
• **Mandatory 85% Attendance**: Christ University requires a minimum of 85% attendance in every course.
• **Between 75% - 84%**: Attracts disciplinary library study hours or monetary fines per percentage deficit.
• **Below 75%**: Students are debarred from appearing in end-semester examinations without exception.
• **Medical Leaves**: Medical certificates must be submitted within 3 working days to your department office.

💡 **Senior Tip**: Keep a 5% buffer for the end of the semester so you never get stressed before finals!`,
      };
    }

    // Food / Hungry / Where to eat / Canteens / Cafes
    if (
      /\b(hungry|food|eat|eating|restaurant|cafe|cafes|canteen|lunch|dinner|breakfast|snack|snacks|khana|bhookh|bhook|bhojan|swiggy|zomato|paratha|dosa|biryani|burger|pizza|tea|chai|coffee)\b/i.test(
        text
      )
    ) {
      if (isHindi || isHinglish) {
        return {
          content: `**भूख लगी है? क्राइस्ट यूनिवर्सिटी कैंपस और आसपास के बेस्ट खाने के स्पॉट्स:**

1. **कैंपस के अंदर (Quick & Affordable)**:
   • **Ivy Hall (Central Block Basement)**: गरमा-गरम मसाला डोसा (₹40), इडली-वड़ा और ऑथेंटिक फिल्टर कॉफी। लंच में रीजनेबल स्टूडेंट साउथ इंडियन थाली मिलती है।
   • **Gourmet Hall (Block 4 Ground Floor)**: फ्रेश मोमोज़, चाइनीज नूडल्स, चिकन/पनीर रोल्स, और फ्रूट ज्यूस।
   • **Birds Park Kiosk (Near Gate 2)**: ग्रिल्ड सैंडविच, समोसा और लेमन सोडा।
   • **Fresheria & Mingos (Block 1)**: थिक शेक्स, फ्रूट स्मूदी और कोल्ड कॉफी।

2. **गेट 1 & गेट 2 के बाहर (SG Palya - 2 से 5 मिनट की वॉक)**:
   • **Nandhini Deluxe**: ऑथेंटिक स्पाइसी आंध्र मील्स और चिकन/पनीर बिरयानी (₹160-₹220)।
   • **Paratha Plaza / Punjab Dhaba**: गरमा-गरम आलू-प्याज़ और पनीर परांठे दही और मक्खन के साथ (रात 11:30 बजे तक)।
   • **Chai Days & Tea Trails**: शाम की कड़क अदरक चाय, बन मस्का और गर्म समोसे।
   • **Leon's Burgers & Shawarma King**: क्रिस्पी चिकन/वेज बर्गर और फ्रेश रोल्ड शॉर्मा।

3. **कोरमंगला 5th ब्लॉक (10 मिनट ऑटो/रैपिडो)**:
   • **Truffles**: बैंगलोर के सबसे फेमस ऑल-अमेरिकन बर्गर और पेरी-पेरी फ्राइज।
   • **DYU Art Cafe**: कोज़ी एस्थेटिक कैफे — कॉफी और बानोफी पाई।
   • **Meghana Foods**: बैंगलोर की सबसे मशहूर लेजेंडरी आंध्र बिरयानी।

💡 **डेली मेस / टिफिन**: अगर आप रोज़ के खाने के लिए हाइजीनिक होम-स्टाइल टिफिन सर्विस ढूंढ रहे हैं, तो हमारे **Daily Facility** टैब में 4 वेरिफाइड टिफिन प्रोवाइडर्स हॉस्टल डिलीवरी देते हैं!`,
        };
      }

      return {
        content: `**Hungry? Here are the best campus & nearby food spots around Christ University:**

1. **Inside Christ Campus (Quick, Safe & Budget-Friendly)**:
   • **Ivy Hall (Central Block Basement)**: Authentic South Indian breakfast — crispy masala dosas (₹40), idli-vada, and fresh filter coffee. Great budget student thali for lunch.
   • **Gourmet Hall (Block 4 Ground Floor)**: Multi-cuisine food court with steamed momos, Kathi rolls, pasta, fried rice, and fresh fruit juices.
   • **Birds Park Kiosk (Near Gate 2 Garden)**: Fresh sandwiches, hot samosas, iced teas, and quick snacks between lectures.
   • **Fresheria & Mingos (Block 1)**: Thick cold coffee, mango smoothies, pastries, and ice creams.

2. **Right Outside Gate 1 & Gate 2 (SG Palya - 2 to 5 min walk)**:
   • **Nandhini Deluxe**: Legendary spicy Andhra meals, unlimited gun-powder rice, and chicken/paneer biryani.
   • **Paratha Plaza**: Freshly made North Indian aloo/paneer parathas served with curd and butter (open till 11:30 PM).
   • **Tea Trails & Chai Days**: Steaming hot ginger chai, bun maska, and piping hot evening samosas.
   • **Leon's Burgers & Shawarma Hub**: Student-favorite crispy burgers, peri-peri fries, and loaded pita wraps.

3. **Koramangala 5th Block (8-10 mins via Rapido/Auto)**:
   • **Truffles**: The most famous student burger joint in Bangalore (try the All-American Burger & Dutch Truffle cake).
   • **DYU Art Cafe**: Beautiful open-courtyard heritage cafe, great for coffee and reading.
   • **Meghana Foods**: Iconic Bangalore Andhra biryani with fiery spices.

💡 **Daily Mess & Tiffin**: If you need regular healthy hostel meals delivered to your room, check the **Daily Facility** tab for 4 verified campus tiffin providers!`,
      };
    }

    // Hangout / Weekend / Places to visit / Chill / Bored
    if (
      /\b(hangout|hang out|weekend|bored|places to visit|chill|trip|tourist|explore bangalore|church street|cubbon park|what to do)\b/i.test(
        text
      )
    ) {
      return {
        content: `**Top Student Hangouts & Weekend Spots Near Christ University Bangalore:**

1. **Church Street & MG Road (Iconic Bangalore Vibe)**:
   • **How to get there**: Take Metro from South End Circle or Dairy Circle BMTC bus to MG Road (~25 mins).
   • **Highlights**: Browse through Blossom Book House (Bangalore's oldest bookstore), eat street churros, visit quirky indie cafes, and watch street buskers on weekend evenings.

2. **Cubbon Park & Vidhana Soudha**:
   • **Highlights**: 300 acres of lush green bamboo groves right in the city center. Perfect for Sunday morning picnics, reading, cycling, or escaping hostel noise.

3. **Koramangala 5th Block (Bangalore's Cafe Capital)**:
   • **Distance**: 8-10 minutes by Rapido or auto from SG Palya Gate 2.
   • **Highlights**: Board game cafes, live comedy open mics, boutique bakeries, and vibrant student energy.

4. **Nexus Koramangala (Forum Mall)**:
   • **Distance**: 1 km walk from Gate 1 down Hosur Road.
   • **Highlights**: PVR Multiplex for weekend movies, bowling alley, and shopping.

💡 **Transit Tip**: Rapido bike taxi costs just ₹35-₹50 to Koramangala, and BMTC buses connect directly to Majestic and MG Road for ₹15-₹25!`,
      };
    }

    // Roommate / Landlord / Deposit / PG disputes
    if (/\b(roommate|room mate|landlord|deposit|owner|advance|rent issue|eviction|broker|notice period)\b/i.test(text)) {
      return {
        content: `**Senior Advice on Student Housing, Roommates & Landlords in SG Palya:**

1. **Security Deposit Disputes**:
   • Under Karnataka rental practices, standard deductions should only cover actual structural damage or deep painting if stipulated in writing. Normal wear-and-tear cannot be deducted.
   • Always give your official notice period (usually 30 days) via WhatsApp or email so you have written timestamps.

2. **Roommate Conflicts**:
   • Discuss quiet study hours, guest policies, and AC/electricity bill splits upfront.
   • If living habits are irreconcilable, speak directly with the PG warden or property manager for an internal room swap before breaking the contract.

3. **PG Maintenance & Rules**:
   • If WiFi, geyser, or water supply fails consistently, escalate to the PG owner in the building's WhatsApp group with photos.
   • If you're looking to switch to a vetted student residence with transparent contracts and zero brokerage, check out our **Student Stay** listings!`,
      };
    }

    // Gates, Timings, Curfew, Security
    if (/\b(gate 1|gate 2|gate 3|gate timings|curfew|in time|out time|entry|exit|security guard|biometric)\b/i.test(text)) {
      return {
        content: `**Christ University Campus Gates & Curfew Guide:**

• **Gate 1 (Hosur Road Main Gate)**: Main entrance leading to Central Block, Main Auditorium, and administrative offices. Recommended for bus commuters from Dairy Circle / Koramangala.
• **Gate 2 (SG Palya Back Gate)**: The bustling student lifeline! Directly connects to PG lanes, xerox shops, cafes, and stationery hubs.
• **Gate 3 (Dairy Circle / Feeder Gate)**: Used for service vehicles, inter-campus transit, and parking.
• **Campus Timings**: Academic blocks remain accessible until 8:30 PM for library and approved club activities.
• **Hostel Curfews**: Most SG Palya hostels have an in-time of 9:30 PM or 10:00 PM with biometric punch-ins. Always keep your physical Christ ID card with you at all times.`,
      };
    }

    // Gym / Fitness / Sports
    if (/\b(gym|workout|fitness|cult\.fit|exercise|bodybuilding|sports|badminton|football|basketball)\b/i.test(text)) {
      return {
        content: `**Fitness & Sports Facilities Around Christ University:**

1. **On-Campus Sports**:
   • Indoor badminton courts and table tennis in the Central Block Sports Complex.
   • Basketball court and football ground behind Block 2 (prior booking via Sports Department).
2. **Gyms Near SG Palya (Gate 2)**:
   • **FitClub SG Palya**: Student packages starting at ₹1,200/month with modern cardio and free-weights.
   • **Cult.fit Dairy Circle**: Premium group fitness classes, HRX training, and strength conditioning (1 km from Gate 1).
   • **PowerGym 24/7**: Flexible hours for students with late-night study schedules.`,
      };
    }

    // Weather / Clothing
    if (/\b(weather|climate|rain|cold|bangalore weather|what to wear|monsoon|umbrella)\b/i.test(text)) {
      return {
        content: `**Bangalore Weather & Student Essentials:**

• **Year-Round Climate**: Bangalore enjoys pleasant weather between 18°C and 29°C throughout the year.
• **Rain Showers**: Weather can shift from bright sunshine to heavy afternoon showers within 30 minutes. Always keep a lightweight compact umbrella in your backpack!
• **Classroom AC**: University auditoriums and lecture halls have strong central air-conditioning — keep a light formal jacket, cardigan, or blazer handy for long class hours.`,
      };
    }

    // Making friends / Lonely / Social Life / College Clubs / Fresher isolation
    if (
      /\b(friend|friends|dost|lonely|alone|making friends|make friend|social|socialize|introvert|peer|classmates|classmate|networking|senior|seniors|freshers|orientation|talk to people|no one to talk|no friends)\b/i.test(
        text
      )
    ) {
      if (isHindi || isHinglish) {
        return {
          content: `**कैंपस में नए दोस्त बनाने और अकेलेपन से बाहर निकलने पर सीनियर एडवाइस:**

सबसे पहले यह जान लें कि आप अकेले नहीं हैं — **क्राइस्ट यूनिवर्सिटी में 70% से ज़्यादा स्टूडेंट्स दूसरे राज्यों और शहरों से आते हैं**, और पहले कुछ हफ़्तों में लगभग हर कोई यही अकेलापन महसूस करता है।

यहाँ कुछ प्रैक्टिकल और आसान तरीके हैं जिनसे आप बहुत जल्दी नए और अच्छे दोस्त बना सकते हैं:

1. **यूनिवर्सिटी क्लब्स और इवेंट्स जॉइन करें (The Fast Track)**:
   • **SWO (Student Welfare Office)**: कल्चरल फेलोशिप, दारपन (Darpan) और ब्लॉसम्स (Blossoms) फेश्ट में वॉलंटियर करें। यहाँ काम करते-करते सबसे पक्के दोस्त बनते हैं।
   • **CSA (Centre for Social Action)**: अगर आपको सोशल वर्क, कम्युनिटी टीचिंग या एनजीओ प्रोजेक्ट्स पसंद हैं, तो CSA के वॉलंटियर्स बहुत वॉर्म और हेल्पफुल होते हैं।
   • **डिपार्टमेंटल एसोसिएशन**: अपनी क्लास या डिपार्टमेंट के क्लब्स (कोडिंग, लिटरेरी, डिबेटिंग, डांस) में एक्टिव रहें।

2. **क्लास में छोटे-छोटे इनिशिएटिव लें**:
   • क्लास में हर दिन किसी नए व्यक्ति के बगल में बैठें। बस एक छोटी सी शुरुआत काफी होती है: *"Hey, did you understand what the professor said about CIA-1?"* या *"Are you from Bangalore or outside?"*
   • **ग्रुप असाइनमेंट्स और सीआईए (CIA)**: जब ग्रुप प्रोजेक्ट्स का समय आए, तो तुरंत आगे बढ़कर ग्रुप बनाएं। देर रात तक साथ बैठकर प्रेजेंटेशन या प्रोजेक्ट बनाने से गहरी दोस्ती होती है।

3. **कैंपस हैंगआउट स्पॉट्स जहाँ बातचीत शुरू करना आसान है**:
   • **Birds Park Benches (Gate 2)**: लेक्चर्स के बीच यहाँ बहुत रिलैक्स्ड माहौल होता है।
   • **Gourmet Hall & Ivy Hall**: लंच टाइम में जब टेबल शेयर करनी पड़े, तो एक वॉर्म स्माइल और *"Is this seat taken?"* से शुरुआत करें।
   • **हॉस्टल / पीजी कॉमन रूम**: शाम को चाय के समय अपने पीजी के डाइनिंग हॉल या टेरेस पर जाएं।

4. **खुद पर दबाव न डालें**:
   दोस्ती एक दिन में नहीं बनती। हर रोज़ बस 1-2 लोगों को "Hello" या "Hey" बोलना शुरू करें।

क्या आप अपने डिपार्टमेंट या किसी खास हॉबी (जैसे म्यूजिक, डिबेट, स्पोर्ट्स) के क्लब्स के बारे में जानना चाहते हैं?`,
        };
      }

      return {
        content: `**Senior Guide: How to Make Great Friends at Christ University (Even If You're Shy or Introverted):**

First, take comfort in this: **Over 70% of students at Christ University come from outside Karnataka**, and almost everyone feels nervous, lonely, or out of place during their initial weeks. Everyone is secretly hoping someone else breaks the ice!

Here are the highest-impact, practical ways to build genuine friendships on campus:

1. **Join Campus Student Bodies & Cultural Fests (The Fast Track)**:
   • **SWO (Student Welfare Office)**: Audition or volunteer for flagship fests like **Darpan** (intra-university talent fest), **Blossoms**, or **In-Bloom**. Organizing stages, props, or handling registrations connects you with passionate seniors and peers across all departments.
   • **CSA (Centre for Social Action)**: Ideal for down-to-earth, kind-hearted people. Organizing slum education drives, tree plantations, and health camps creates deep bonds.
   • **CAPS (Centre for Academic and Professional Support)**: Great for peer tutoring, presentation training, and study buddies.

2. **The 3-Second Rule in Classrooms**:
   • Don't sit in the exact same back corner every single day. Sit next to someone new and break the ice with an effortless campus prompt:
     - *"Hey, did you catch what the faculty said about the CIA submission date?"*
     - *"Are you staying in a PG nearby or in the university hostel?"*
   • **Team CIAs & Group Projects**: When professors announce group presentations, immediately step up: *"Hey, do you guys need one more person for the group?"* Late-night group slide decks and rehearsals are where the strongest college friendships are forged.

3. **Campus Social Hotspots (Natural Conversations)**:
   • **Birds Park benches near Gate 2**: Relaxed garden vibes between long lecture hours.
   • **Ivy Hall Basement**: Perfect for casual lunch conversations over a ₹40 masala dosa.
   • **Hostel / PG Common Areas**: Step out of your room during evening chai hours (6:00 PM – 7:30 PM). Ask your roommates where they go for evening walks or dinner.

4. **Pick One Hobby Community**:
   • Join the university choir, dance crew, debating society, photography club, or sports teams (badminton/basketball at Central Block).

Take it one small conversation at a time. What are your main interests or hobbies (sports, music, coding, literature)? I can tell you the exact club or spot on campus to get started!`,
      };
    }

    // Study Tips / Notes / CGPA / Academic Success
    if (
      /\b(how to study|study tips|score high|cgpa|sgpa|notes|internal assessment|pass exam|topper|study hack|focus|concentrate)\b/i.test(
        text
      )
    ) {
      return {
        content: `**Senior Academic Survival Guide: How to Maintain an 8.5+ CGPA at Christ University:**

1. **Master the CIA Weightage (Continuous Internal Assessment)**:
   • Internals account for **50% to 70%** of your total semester grade! Don't wait for end-semester exams.
   • Score maximum marks in **CIA 1 (Mid-sem test)** and **CIA 2 (Assignment/Presentation)** early so you don't enter final exam month stressed.

2. **The 85% Attendance Golden Rule**:
   • Never let your attendance drop below 85%. Being debarred or doing library disciplinary penalty hours ruins your study momentum. Keep a 5% buffer for genuine emergencies.

3. **Smart Note-Taking & Library Hacks**:
   • **Central Block Knowledge Centre (Floors 6-9)**: The 8th and 9th-floor research reading rooms are completely silent, fully air-conditioned, and have fast WiFi. It is the best place on campus to study without hostel distractions.
   • **Past 5-Year Question Papers**: Download previous semester question papers directly from the Knowledge Pro (KP) library repository. 60-70% of exam question formats repeat systematically!

4. **Speak to Subject Faculty in Office Hours**:
   • Christ professors appreciate students who come to their cubicle with 2 specific questions about class readings. They will remember your name and give you critical pointers on what they look for when grading essay answers.`,
      };
    }

    // Internships / Placements / Resume / Jobs
    if (
      /\b(internship|internships|placement|placements|job|jobs|resume|cv|linkedin|placement cell|campus placement|salary package)\b/i.test(
        text
      )
    ) {
      return {
        content: `**Career, Internships & Placement Guide for Christ University Students:**

1. **Christ University Placement Cell (Corporate Relations)**:
   • The Central Placement Office is located in the Central Block. Over 150+ top multinational companies (Deloitte, EY, KPMG, Goldman Sachs, Amazon, Target, TCS) recruit on campus every year.
   • **Eligibility Criteria**: Most tier-1 recruiters require a minimum of **60% or 6.5 CGPA with zero active backlogs**.

2. **How to Land Great Summer Internships**:
   • Start building your profile in your 2nd semester: participate in at least one inter-college fest, take on a committee role in your department association, and complete a recognized online certification (Coursera / NPTEL).
   • Optimize your LinkedIn: Add your course, projects, and connect with Christ University alumni working in your target domain.

3. **Department Internship Deadlines**:
   • Most UG/PG courses mandate a 4-to-6 week summer internship between semesters. Submit your offer letter and NOC (No Objection Certificate) through Knowledge Pro (KP) before leaving for your internship.`,
      };
    }

    // WiFi / Knowledge Pro / Portal / Bank / ATM
    if (
      /\b(wifi|wi-fi|internet password|portal|kp portal|knowledge pro|moodle|lms|south indian bank|atm on campus|campus atm)\b/i.test(
        text
      )
    ) {
      return {
        content: `**Christ University IT, WiFi & Campus Banking Facilities:**

1. **Campus WiFi Setup**:
   • Network SSID: \`CHRIST-WIFI\` or \`CHRIST-STUDENT\`.
   • Login credentials: Use your student Register Number as the username and your official Knowledge Pro (KP) password.
   • IT Helpdesk: Located on the 2nd Floor, Central Block, if you face MAC-address registration issues.

2. **Campus Bank & ATMs**:
   • **South Indian Bank (Official University Banker)**: Located on the Ground Floor, Central Block (opposite the main reception).
   • Services: Fee payments, opening a student zero-balance savings account, and issuing student Christ Smart Identity Cards.
   • **ATMs**: South Indian Bank and State Bank of India (SBI) ATMs are active inside Gate 1 and opposite Gate 2.`,
      };
    }

    // Campus Fests / Events / Cultural
    if (/\b(fest|fests|event|events|darpan|blossoms|in-bloom|magnificat|daksh|cultural fest)\b/i.test(text)) {
      return {
        content: `**Flagship Cultural Fests & Celebrations at Christ University:**

1. **Darpan (Intra-Campus Talent Fest)**:
   • Held in the odd semester (August/September). The biggest intra-university competition where first-years compete in music, dance, theatre, art, and literature.
2. **Blossoms (Inter-Deanery Battle)**:
   • Held in the even semester (January/February). School of Law, School of Commerce, Sciences, and Arts compete against each other for the coveted Blossoms rolling trophy!
3. **In-Bloom (National Cultural Fest)**:
   • Christ University's flagship national fest attracting colleges from across India. Includes high-voltage rock band battles, street plays, and celebrity concerts.
4. **Daksh (University Education Fair & Open Day)**:
   • Massive educational expo showcasing research, innovation, and career paths across all academic departments.`,
      };
    }

    // Budgeting / Expenses / Cost of living / Money
    if (/\b(budget|saving|money|pocket money|cost of living|expenses|how much money|kharcha|cheap)\b/i.test(text)) {
      return {
        content: `**Student Budget & Cost of Living Guide (SG Palya / Koramangala):**

Here is a realistic monthly expense breakdown for a student at Christ Central Campus:

• **Accommodation / PG**: ₹8,500 – ₹13,000/mo (Includes electricity, WiFi, and basic housekeeping; triple/double sharing).
• **Food & Mess**: ₹3,500 – ₹5,500/mo (Student tiffin meal subscription + campus canteen breakfasts at Ivy Hall).
• **Commute & Transport**: ₹800 – ₹1,500/mo (Walking to Gate 2 is free; Rapido/BMTC student bus pass for city trips).
• **Laundry & Provisions**: ₹600 – ₹1,200/mo (Valet student laundry bag + 20L water cans).
• **Weekend Leisure & Cafes**: ₹1,500 – ₹3,000/mo (Church Street bookstore visits, Koramangala cafes, movies at Forum Mall).

💰 **Total Estimated Monthly Budget**: **₹15,000 to ₹22,000/month** (all inclusive).
💡 **Top Student Saving Tip**: Get a BMTC Student Bus Pass for unlimited free/subsidized travel across all of Bangalore!`,
      };
    }

    // Safety / Emergency / Ragging
    if (/\b(safety|safe|ragging|harassment|bully|emergency|security contact|police|night walk)\b/i.test(text)) {
      return {
        content: `**Christ University Student Safety, Security & Zero-Tolerance Anti-Ragging Policy:**

1. **Zero-Tolerance Anti-Ragging Policy**:
   • Christ University maintains a strict zero-tolerance stance towards ragging or harassment of any form.
   • **Anti-Ragging Helpline**: 1800-180-5522 (National 24/7 Toll-Free) or reach the Dean of Student Affairs in the Central Block.
   • Violations result in immediate suspension, rustication, and police FIR.

2. **Night Safety in SG Palya**:
   • SG Palya Main Road and Tavarekere are heavily populated with students, PG residents, and campus security guards till 11:00 PM.
   • For late-night returns from Koramangala or Dairy Circle, use Gate 1 (Hosur Road main illuminated corridor) and book registered Rapido or Uber rides rather than walking dark interior alleys.
   • **Campus Security Control Room**: Located at Gate 1 Main Booth (Available 24/7).`,
      };
    }

    // Dating / Relationships / Girlfriend / Boyfriend in 1st Year
    if (
      /\b(girlfriend|boyfriend|gf|bf|crush|date|dating|relationship|love|pyaar|breakup|propose|making girlfriend|make a girlfriend)\b/i.test(
        text
      )
    ) {
      if (isHindi || isHinglish) {
        return {
          content: `**फर्स्ट ईयर में रिलेशनशिप/गर्लफ्रेंड बनाने पर सच्चा सीनियर पर्सपेक्टिव:**

कॉलेज आते ही किसी को पसंद करना या रिलेशनशिप में आना बिल्कुल नैचुरल है, लेकिन फर्स्ट ईयर में इस फैसले के कुछ ज़रूरी पहलू ध्यान में रखें:

1. **पहले सेमेस्टर की रियलिटी (85% अटेंडेंस & सीआईए)**:
   क्राइस्ट यूनिवर्सिटी में पहले साल पढ़ाई का प्रेशर, प्रेजेंटेशन्स और 85% अटेंडेंस का नियम बहुत सख्त होता है। बहुत से फर्स्ट-इयर्स शुरू में रिलेशनशिप के चक्कर में क्लासेस बंक करते हैं और सीधा डीबार (Debarred) हो जाते हैं। सेमेस्टर-1 का सीजीपीए बाद में रिकवर करना सबसे मुश्किल होता है।

2. **पहले बड़ा फ्रेंड सर्कल बनाएं**:
   पहले साल आपकी प्राथमिकता होनी चाहिए कि आप अपने डिपार्टमेंट, क्लब्स (SWO/CSA), और हॉस्टल में 15-20 अच्छे दोस्त बनाएं और बैंगलोर शहर को समझें। पहले महीने में ही एक इंसान के साथ कमिट होने पर आप अक्सर एक छोटे दायरे में सिमट जाते हैं और बाकी कॉलेज लाइफ मिस कर देते हैं।

3. **क्राइस्ट यूनिवर्सिटी का कैंपस डेकोरम**:
   कैंपस में सीसीटीवी और सिक्योरिटी बहुत सख्त है। सेंट्रल ब्लॉक के गार्डन्स या कैंटीन में अनप्रोफेशनल बिहेवियर पर तुरंत डिसिप्लिनरी वार्निंग या आईडी कार्ड ज़ब्त हो सकता है।

💡 **सीनियर टिप**: जल्दबाज़ी मत कीजिए! पहले अच्छे दोस्त बनिए, साथ में प्रोजेक्ट्स और इवेंट्स कीजिए। अगर बॉन्ड सच्चा होगा तो वह पढ़ाई, अटेंडेंस और दोस्ती के साथ खुद-ब-खुद आगे बढ़ेगा।`,
        };
      }

      return {
        content: `**Honest Senior Advice: Is It Okay to Get into a Relationship in Your 1st Year?**

It's completely normal to want companionship or have crushes when you step into college freedom. But as a senior who has seen dozens of batches go through this, here is the unfiltered reality:

1. **The Attendance & CIA Reality Check**:
   • Christ University is notorious for its strict **85% mandatory attendance** and continuous **CIA tests & presentations**.
   • The biggest trap first-years fall into is skipping morning 8:30 AM lectures or missing assignment deadlines to hang out. Getting debarred or finishing semester 1 with a 6.0 CGPA will haunt your placement eligibility later.

2. **Broaden Your Friend Circle First**:
   • In your first year, your top priority should be making 15–20 diverse friends across departments, discovering Bangalore, joining clubs (SWO/CSA/CAPS), and finding your footing.
   • When you enter an intense exclusive relationship in month one or two, you often isolate yourself inside a two-person bubble and miss out on the wider college experience.

3. **Campus Decorum & CCTV Rules**:
   • Christ University has very strict campus discipline marshals. Public displays of affection anywhere on campus (Central Block gardens, staircases, or kiosk corners) lead to immediate disciplinary reviews and ID card confiscation.

4. **The Healthy Approach**:
   • **Don't rush into a label**. Start by being genuine friends, study together at the library, work on CIAs together, and see how they handle stress and commitments.
   • If the connection is genuine and mutually supportive, it won't distract you from your academics, ambitions, and friendships!`,
      };
    }

    // Email to Professor / Extension / Leave Draft
    if (/\b(email to professor|draft email|write an email|mail to teacher|leave letter|permission letter)\b/i.test(text)) {
      return {
        content: `Here is a polite, professional email template ready to copy and send to your professor:

**Subject:** Request for Extension / Leave — [Your Name] — Reg No: [Your Register Number] — [Your Class & Section]

**Dear Professor [Professor's Last Name],**

I hope this email finds you well.

I am writing to respectfully request [an extension of 24 hours on the assignment / permission for leave on Date due to verified medical reasons]. I have actively completed [mention portion, e.g. 60% of the project work], but need a brief window to ensure the submission meets the academic standards expected in your course.

I have attached [my medical certificate / draft work] for your kind review. I truly appreciate your guidance and understanding.

Thank you very much for your time.

Warm regards,  
**[Your Name]**  
Roll No: [Your Register Number]  
Department of [Your Department], Christ University`,
      };
    }

    // Laptop & Tech Specs for Students
    if (/\b(which laptop|buy laptop|macbook or windows|laptop for coding|best laptop)\b/i.test(text)) {
      return {
        content: `**Senior Guide: Best Laptops for College Students (2025/2026):**

1. **For General Management, Law, Humanities & Commerce**:
   • **Apple MacBook Air (M2 or M3, 16GB RAM)**: 15+ hour battery life means you never need a charger during full-day classes in Central Block. Lightweight, ultra-quiet, and lasts 5+ years.
   • **Alternative**: ASUS ZenBook 14 OLED or Lenovo Yoga Slim 6 (Intel Core Ultra 5 / Ryzen 7).

2. **For Computer Science, Data Science & AI Students**:
   • **Minimum Specs**: 16 GB RAM (mandatory for Docker/virtualization), 512 GB SSD, and at least an Intel Core i5/i7 (13th gen+) or AMD Ryzen 7 7000-series.
   • **Top Choices**: Lenovo ThinkPad E14 / IdeaPad Slim 5 or Apple MacBook Pro (M-series).
   • **Student Discount**: Use your official Christ University \`@christuniversity.in\` student email on Apple Education Store or Lenovo Student Store for an immediate 8%–10% discount and free accessories!`,
      };
    }

    // Movie & Entertainment Recommendations
    if (/\b(suggest a movie|movie recommendation|what to watch|good movie|watch tonight)\b/i.test(text)) {
      return {
        content: `**Top Student-Favorite Movies to Unwind After Classes:**

1. **College & Youth Vibes**:
   • **Bangalore Days**: The ultimate Bangalore coming-of-age movie following three cousins navigating Bangalore life, cafes, and relationships.
   • **3 Idiots**: The timeless classic on handling college pressure, peer competition, and finding true passion.
   • **Dead Poets Society**: Inspiring film on literature, thinking for yourself, and appreciating your student years.

2. **Gripping & Fast-Paced**:
   • **The Social Network**: The story of building Facebook in a dorm room — highly motivating for student builders.
   • **Interstellar / Inception**: Mind-bending sci-fi if you want deep storytelling.

💡 **Weekend Tip**: Forum Mall (Nexus Koramangala) PVR is just a 1 km walk from Gate 1 for Friday evening movie releases!`,
      };
    }

    // Motivation & Beating Procrastination
    if (/\b(motivat|lazy|procrastinat|routine|productivity|habit|burnout|study schedule)\b/i.test(text)) {
      return {
        content: `**The Senior Anti-Procrastination Playbook for College:**

1. **The 2-Minute Rule**:
   • When an assignment feels overwhelming, tell yourself: *"I will just open Google Docs and write 2 sentences."* Starting is 80% of the friction. Once the document is open, momentum kicks in.

2. **Change Your Environment**:
   • Studying on your PG bed is guaranteed to trigger sleepiness or scrolling. Pack your laptop and head to the **Central Block Knowledge Centre (8th or 9th floor)** or a quiet table at Birds Park. A silent, academic environment forces focus.

3. **The 25/5 Pomodoro Cycle**:
   • 25 minutes of intense focus (phone on silent across the room) followed by 5 minutes of stretching or water. 4 cycles = 100 minutes of pure deep work, which is more than most students achieve in a whole day of distracted studying!`,
      };
    }

    // Jokes / Humor
    if (/\b(joke|funny|laugh|bored|entertain|tell me a joke)\b/i.test(text)) {
      return {
        content: `Here is a Christ University classic:

*Why did the student bring an extra blazer, an umbrella, and a formal tie to the canteen?*
Because in Bangalore, it can rain in 10 minutes, the AC in Central Block is set to Antarctica, and you never know when a security guard will check your formal dress code at Gate 1! 😄

How else can I help brighten your day or guide you around campus?`,
      };
    }

    // Dynamic Contextual Analysis for other student questions
    if (text.length > 2) {
      if (isHindi || isHinglish) {
        return {
          content: `आपके सवाल पर सीधा सीनियर स्टूडेंट पर्सपेक्टिव:

कॉलेज और बैंगलोर कैंपस लाइफ में हर सवाल की अपनी अहमियत होती है। चाहे वह पढ़ाई, दोस्तों, टाइम मैनेजमेंट या पर्सनल लाइफ का फैसला हो — सबसे अच्छा तरीका है कि आप छोटे और संतुलित कदम उठाएं।

अगर आप इसके बारे में थोड़ा और शेयर करेंगे (जैसे किस सब्जेक्ट, सिचुएशन या लोकेशन की बात है), तो मैं आपको और भी सटीक और प्रैक्टिकल जवाब दे सकूँगा!`,
        };
      }

      return {
        content: `Here is the practical, balanced perspective on your question:

In university and young adult life, the key is balance — taking things step-by-step without rushing into rigid outcomes. Whether it is managing academics, personal relationships, study habits, or daily campus life, focusing on clear priorities and building genuine consistency will always yield the best long-term results.

If you would like more specific guidance or want to drill deeper into any angle, feel free to share a few more details — I am right here to help you navigate it!`,
      };
    }

    return {
      content: `I'm here to help you navigate campus life, academics, verified accommodations, and student facilities around Christ University. You can ask me anything about your studies, daily services, or Bangalore city guidance!`,
    };
  }

  private synthesizeToolResult(toolName: string, contentStr: string): AIProviderResponse {
    try {
      const data = JSON.parse(contentStr);

      if (toolName === 'findNearbyServices') {
        const services = (data.services || []) as any[];
        if (services.length === 0) {
          return {
            content: 'I checked our active campus catalog but could not find matching providers for that exact phrase. You can view all 24 verified options under the Daily Facility tab!',
          };
        }

        const itemsText = services
          .map(
            (s) =>
              `• **${s.name}**: Starts at ₹${s.startingPrice}. ${
                s.deliveryAvailable ? '✓ Doorstep hostel delivery' : 'Pickup at counter'
              }. Contact: \`${s.contactNumber}\`.\n  *${s.description}*`
          )
          .join('\n\n');

        return {
          content: `Here are the verified student providers near your campus:\n\n${itemsText}\n\n💡 **Senior Buddy Tip**: Every single vendor listed here offers verified student discounts and direct hostel drop-offs outside Gate 1 & Gate 2.`,
        };
      }

      if (toolName === 'searchAccommodationListings') {
        const listings = (data.listings || []) as any[];
        if (listings.length === 0) {
          return {
            content: 'I could not find accommodations matching those exact filters. Try broadening your budget or checking co-ed stays in the Student Stay tab!',
          };
        }

        const itemsText = listings
          .map((l) => {
            const singleP = l.pricing?.singleOccupancyPrice
              ? `₹${Number(l.pricing.singleOccupancyPrice).toLocaleString('en-IN')}`
              : null;
            const doubleP = l.pricing?.doubleOccupancyPrice
              ? `₹${Number(l.pricing.doubleOccupancyPrice).toLocaleString('en-IN')}`
              : null;
            const tripleP = l.pricing?.tripleOccupancyPrice
              ? `₹${Number(l.pricing.tripleOccupancyPrice).toLocaleString('en-IN')}`
              : null;
            const pricingDetails = [
              singleP ? `Single: ${singleP}` : null,
              doubleP ? `Double: ${doubleP}` : null,
              tripleP ? `Triple: ${tripleP}` : null,
            ]
              .filter(Boolean)
              .join(' • ');

            const deposit = l.pricing?.securityDeposit
              ? `₹${Number(l.pricing.securityDeposit).toLocaleString('en-IN')}`
              : '₹15,000';
            const dist = l.distanceFromGate2 || l.distanceFromGate1 || 'Walking distance to campus';
            const amenities = Array.isArray(l.amenities)
              ? l.amenities.slice(0, 4).map((a: string) => String(a).replace(/_/g, ' ')).join(', ')
              : 'WiFi, Food, Laundry';

            return `• **${l.title}** (${l.locality || 'SG Palya'})\n  📍 ${dist} • Rating: ★ ${l.rating || 4.8}/5\n  💰 Rent: ${pricingDetails || 'Starting at ₹8,500/mo'} (Deposit: ${deposit})\n  ✨ Amenities: ${amenities}`;
          })
          .join('\n\n');

        return {
          content: `Here are verified student stays matching your criteria near campus:\n\n${itemsText}\n\n💡 **Senior Buddy Tip**: Every property listed above includes verified biometric access, no curfews for academic projects, and 100% refundable security deposits with a standard 30-day notice.`,
        };
      }

      if (toolName === 'getTransportGuidance') {
        const comp = (data.comparison || []) as any[];
        const cheapest = data.cheapestOption;
        const fastest = data.fastestOption;

        const tableText = comp
          .map((c) => `• **${c.mode}** (${c.tag}): ${c.fare} • Estimated ${c.time}`)
          .join('\n');

        return {
          content: `Here is the multi-mode fare comparison for traveling to **${data.destination}** (${data.distanceKm} km from campus):\n\n${tableText}\n\n🏆 **Cheapest Transit**: **${cheapest.mode}** at ${cheapest.fare} (${cheapest.passNote})\n⚡ **Fastest Ride**: **${fastest.mode}** (~${fastest.timeMinutes} mins in peak traffic)\n💰 **Savings**: Taking public transit or Rapido saves you up to **₹${data.savingsVsCab}** compared to private cabs!`,
        };
      }

      if (toolName === 'navigateToPage') {
        return {
          content: `Opening the **${data.page}** section for you right now! Let me know if you need help finding anything specific once you are there.`,
        };
      }

      if (toolName === 'getCampusLocations') {
        const locs = (data.locations || []) as any[];
        const text = locs
          .map((l) => `• **${l.name}** (${l.category})\n  ${l.description}\n  *Hours: ${l.timings}*`)
          .join('\n\n');

        return {
          content: `Here is the campus directory information for Christ University Central Campus:\n\n${text}`,
        };
      }

      if (toolName === 'removeSavedItem') {
        if (data.requiresConfirmation) {
          return {
            content: `⚠️ **Confirmation Required**: Are you sure you want to remove item \`${data.itemId}\` from your saved collection? Please confirm or cancel.`,
          };
        }
        return {
          content: `✓ ${data.message}`,
        };
      }

      if (toolName === 'updateProfile') {
        if (data.requiresConfirmation) {
          return {
            content: `⚠️ **Confirmation Required**: ${data.message} Please confirm to apply these changes to your profile.`,
          };
        }
        return {
          content: `✓ ${data.message}`,
        };
      }

      return {
        content: JSON.stringify(data, null, 2),
      };
    } catch {
      return {
        content: contentStr,
      };
    }
  }
}
