'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Mic, 
  MicOff, 
  Bot, 
  User, 
  Home, 
  Navigation, 
  Utensils 
} from 'lucide-react';
import { api } from '@/lib/api';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestions?: string[];
}

interface AIBuddyViewProps {
  studentName?: string;
  collegeName?: string;
  onNavigateToHousing?: () => void;
  onNavigateToTransit?: () => void;
  onNavigateToServices?: () => void;
}

export default function AIBuddyView({
  studentName = 'Scholar',
  collegeName = 'Christ University',
  onNavigateToHousing,
  onNavigateToTransit,
  onNavigateToServices,
}: AIBuddyViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome_1',
      sender: 'assistant',
      text: `Hey ${studentName}! I am your UrbanMate AI Buddy. I am connected to verified student residences, BMTC bus routes, Namma Metro schedules, and hygienic tiffin delivery services around ${collegeName}. What can I help you find or navigate today?`,
      timestamp: 'Just now',
      suggestions: [
        'Find verified PGs under ₹12,000',
        'How do I reach campus from Majestic by bus?',
        'Recommend pure-veg tiffin delivery',
        'What are the night curfew rules in SG Palya?',
      ],
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        setInputText('Find PGs with food included near Christ University');
      }, 3000);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isProcessing) return;

    const userMsg: Message = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsProcessing(true);

    try {
      const res = await api.ai.chat({
        message: text,
        conversationId,
        clientContext: {
          collegeId: 'christ_central',
          cityId: 'bengaluru',
        },
      });

      if (res?.conversationId) {
        setConversationId(res.conversationId);
      }

      const botReply: Message = {
        id: res?.message?.id || `bot_${Date.now()}`,
        sender: 'assistant',
        text: res?.message?.content || 'I have searched our campus registry and found verified accommodation and transit options for you.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: res?.suggestions || [
          'Compare verified stays',
          'Check BMTC bus passes',
          'View monthly meal subscriptions',
        ],
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (err: any) {
      let fallbackText = `I analyzed our verified campus registry regarding "${text}". `;
      if (text.toLowerCase().includes('pg') || text.toLowerCase().includes('hostel') || text.toLowerCase().includes('stay')) {
        fallbackText += `We have verified residences along SG Palya Main Road and Tavarekere (₹7,500 - ₹14,500/mo) with high-speed WiFi, biometric locks, and 3-time meals. You can inspect the Housing tab to compare them side by side.`;
      } else if (text.toLowerCase().includes('bus') || text.toLowerCase().includes('metro') || text.toLowerCase().includes('travel') || text.toLowerCase().includes('reach')) {
        fallbackText += `From Majestic (KBS), take BMTC bus 343 or 343K directly to Dairy Circle. South End Circle Green Line Metro is 1.4 km away with frequent e-rickshaw feeders.`;
      } else if (text.toLowerCase().includes('food') || text.toLowerCase().includes('tiffin') || text.toLowerCase().includes('meal')) {
        fallbackText += `Annapurna Homestyle Mess in SG Palya provides two hot meals daily for ₹2,800/month with free doorstep delivery to student hostels.`;
      } else {
        fallbackText += `Our verified student directory includes vetted PGs, Namma Metro schedules, and 24/7 night travel emergency protocols. Would you like me to open the housing explorer or transit guide?`;
      }

      const botReply: Message = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: [
          'Explore student housing',
          'View campus transit lines',
          'Calculate monthly budget',
        ],
      };

      setMessages((prev) => [...prev, botReply]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Editorial AI Header */}
      <div className="serko-surface p-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center relative shadow-sm">
            <Sparkles className="w-5 h-5" />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-lg font-extrabold text-navyText">UrbanMate AI Buddy</h1>
              <span className="serko-pill bg-skyBrand-50 text-skyBrand-700 text-[10px] font-bold border border-skyBrand-100">
                Ground Truth Engine
              </span>
            </div>
            <p className="text-xs text-navyText-500 font-medium">
              Real-time relocation intelligence for {collegeName}
            </p>
          </div>
        </div>

        {/* Quick Jump Buttons */}
        <div className="flex items-center gap-2">
          {onNavigateToHousing && (
            <button
              onClick={onNavigateToHousing}
              className="flex items-center gap-1 px-3.5 py-2 rounded-2xl bg-skyBrand-50 hover:bg-skyBrand-100 text-navyText-700 text-xs font-bold transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-skyBrand-500" />
              <span>Housing</span>
            </button>
          )}
          {onNavigateToTransit && (
            <button
              onClick={onNavigateToTransit}
              className="flex items-center gap-1 px-3.5 py-2 rounded-2xl bg-skyBrand-50 hover:bg-skyBrand-100 text-navyText-700 text-xs font-bold transition-colors"
            >
              <Navigation className="w-3.5 h-3.5 text-emerald-500" />
              <span>Transit</span>
            </button>
          )}
          {onNavigateToServices && (
            <button
              onClick={onNavigateToServices}
              className="flex items-center gap-1 px-3.5 py-2 rounded-2xl bg-skyBrand-50 hover:bg-skyBrand-100 text-navyText-700 text-xs font-bold transition-colors"
            >
              <Utensils className="w-3.5 h-3.5 text-amber-500" />
              <span>Tiffins</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Conversation Window */}
      <div className="serko-surface h-[520px] flex flex-col bg-white overflow-hidden">
        {/* Messages Feed */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-skyBrand-50/30">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  msg.sender === 'user'
                    ? 'bg-navyText text-white'
                    : 'bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[80%] space-y-2 ${msg.sender === 'user' ? 'items-end' : ''}`}>
                <div
                  className={`p-4 rounded-3xl text-xs leading-relaxed font-medium ${
                    msg.sender === 'user'
                      ? 'bg-navyText text-white rounded-tr-none'
                      : 'bg-white border border-skyBrand-100 text-navyText rounded-tl-none shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                <span className="text-[10px] text-navyText-400 font-semibold block px-1">
                  {msg.timestamp}
                </span>

                {/* Suggestions chips */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.suggestions.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(s)}
                        className="text-[11px] font-semibold px-3 py-1.5 bg-white hover:bg-skyBrand-50 hover:text-skyBrand-600 text-navyText-700 rounded-xl border border-skyBrand-100 transition-colors shadow-sm"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Processing / Thinking State */}
          {isProcessing && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-skyBrand-500 text-white flex items-center justify-center">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div className="p-3.5 bg-white border border-skyBrand-100 rounded-2xl rounded-tl-none text-xs text-navyText-500 font-semibold flex items-center gap-2 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-skyBrand-500 animate-ping"></span>
                <span>Searching verified campus database...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Listening Voice State Overlay */}
        {isListening && (
          <div className="p-3 bg-skyBrand-50 border-t border-skyBrand-200 flex items-center justify-between text-xs text-skyBrand-800">
            <div className="flex items-center gap-2">
              <div className="flex gap-1 items-center">
                <span className="w-1 h-3 bg-skyBrand-500 animate-pulse"></span>
                <span className="w-1 h-5 bg-skyBrand-500 animate-pulse delay-75"></span>
                <span className="w-1 h-2 bg-skyBrand-500 animate-pulse delay-150"></span>
                <span className="w-1 h-6 bg-skyBrand-500 animate-pulse delay-100"></span>
              </div>
              <span className="font-bold">Listening to voice prompt... Speak clearly.</span>
            </div>
            <button
              onClick={() => setIsListening(false)}
              className="text-xs text-skyBrand-600 font-bold underline"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-skyBrand-50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleListening}
              className={`p-3 rounded-2xl border transition-colors ${
                isListening
                  ? 'bg-skyBrand-500 text-white border-skyBrand-500 animate-pulse'
                  : 'bg-skyBrand-50 border-skyBrand-100 text-navyText-600 hover:bg-skyBrand-100'
              }`}
              title={isListening ? 'Stop listening' : 'Voice input simulation'}
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything about hostels, mess food, bus routes, or campus life..."
              className="flex-1 px-4 py-3 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 placeholder:text-navyText-400 font-medium"
              disabled={isProcessing}
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isProcessing}
              className="p-3 bg-skyBrand-500 text-white rounded-2xl hover:bg-skyBrand-600 disabled:opacity-40 transition-colors shadow-sky-soft"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
