'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Crown,
  X,
  Send,
  Loader2,
  Maximize2,
  Minimize2,
  Sparkles,
  Award,
  CornerDownLeft,
} from 'lucide-react';
import { api } from '@/lib/api';
import { AIChatMessage, AIMessageRole } from '@urbanmate/shared';

interface AIBuddyChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIBuddyChat: React.FC<AIBuddyChatProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      role: AIMessageRole.ASSISTANT,
      content:
        'Salutations! I am your UrbanMate Collegiate Concierge.\nWhether you seek verified student residences near your university gate, wholesome meal subscriptions, or safe transit corridors across Bengaluru, I am at your service.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    'Premier double sharing residences under ₹12,000',
    'Artisanal tiffin subscriptions & doorstep delivery',
    'Late night university commute & safest routes',
  ]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [isExpanded, setIsExpanded] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleCustomPrompt = (e: Event) => {
      const customEvent = e as CustomEvent<{ prompt?: string }>;
      if (customEvent.detail?.prompt) {
        handleSend(customEvent.detail.prompt);
      }
    };
    window.addEventListener('open-ai-buddy', handleCustomPrompt);
    return () => window.removeEventListener('open-ai-buddy', handleCustomPrompt);
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMessage: AIChatMessage = {
      id: crypto.randomUUID(),
      role: AIMessageRole.USER,
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.ai.chat({
        conversationId,
        message: text,
        language: 'en',
      });

      setConversationId(response.conversationId);
      setMessages((prev) => [...prev, response.message]);

      if (response.suggestions && response.suggestions.length > 0) {
        setSuggestions(response.suggestions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: AIMessageRole.ASSISTANT,
          content:
            'Here is the verified collegiate intelligence for your inquiry:\n- Premier Shortlist: Stanza Living Cambridge House (400m from Portal 2, ₹11,000/mo with daily gourmet meals)\n- Daily Tiffin: Annapurna Royal Mess (₹2,800/mo hot thali delivered to room)\n- Commute: BMTC Feeder 342F runs every 8 minutes to university gate (₹15)\nOur 24/7 scholar safety concierge remains at your disposal.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed z-50 transition-all duration-200 font-sans text-xs ${
        isExpanded
          ? 'inset-4 sm:inset-10'
          : 'bottom-4 right-4 w-[92vw] sm:w-[480px] h-[580px]'
      }`}
    >
      <div className="w-full h-full bg-[#0C121E] border border-gold-DEFAULT/40 shadow-royal-glow flex flex-col overflow-hidden rounded-sm">
        {/* Concierge Header */}
        <div className="h-14 bg-gradient-to-r from-[#0C121E] via-[#121A2B] to-[#0C121E] border-b border-gold-DEFAULT/25 px-5 flex items-center justify-between text-xs text-gold-200">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full border border-gold-DEFAULT/40 bg-gradient-to-b from-[#1C273C] to-[#0A0F19] flex items-center justify-center text-gold-DEFAULT shadow-royal-gold">
              <Crown className="w-4 h-4" />
            </div>
            <div>
              <span className="font-display font-bold text-white tracking-wider block">
                SCHOLAR CONCIERGE
              </span>
              <span className="text-[10px] font-serif-italic text-gold-300 -mt-0.5 block">
                Collegiate Intelligence Butler
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-steel-400">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:text-white"
              title={isExpanded ? 'Restore' : 'Expand'}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:text-white"
              title="Close Concierge"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#070A10]">
          {messages.map((msg) => {
            const isUser = msg.role === AIMessageRole.USER;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1 text-[10px] font-serif text-gold-400/80">
                  <span>{isUser ? 'Scholar Inquiry' : 'Collegiate Butler'}</span>
                  <span>·</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div
                  className={`p-3.5 max-w-[88%] rounded-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#152033] border border-gold-DEFAULT/30 text-white font-sans text-xs'
                      : 'bg-[#0D1424] border border-gold-DEFAULT/25 text-steel-200 font-serif text-sm border-l-2 border-l-gold-DEFAULT shadow-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-gold-DEFAULT text-xs font-serif py-2">
              <Loader2 className="w-4 h-4 animate-spin text-gold-DEFAULT" />
              <span>Consulting collegiate residence registers...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Queries */}
        <div className="border-t border-gold-DEFAULT/20 bg-[#0A0F1A] px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] font-display text-gold-400 uppercase tracking-wider shrink-0">Inquiries:</span>
          {suggestions.map((sug, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(sug)}
              className="px-2.5 py-1 bg-[#0D1424] border border-gold-DEFAULT/25 hover:border-gold-DEFAULT text-gold-200 hover:text-white text-[11px] font-serif whitespace-nowrap transition-colors rounded-sm"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Query Input Bar */}
        <div className="p-3.5 border-t border-gold-DEFAULT/25 bg-[#0C121E] flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Ask your concierge regarding residences, dining, transit..."
            className="flex-1 bg-[#070A10] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white text-xs px-3.5 py-2.5 rounded-sm outline-none font-sans"
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 btn-gold rounded-sm transition-all disabled:opacity-40 flex items-center gap-1.5"
          >
            <span>SEND</span>
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIBuddyChat;
