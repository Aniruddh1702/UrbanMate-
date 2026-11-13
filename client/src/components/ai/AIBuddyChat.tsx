'use client';

import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Search,
  CheckCircle2,
  Minimize2,
  Maximize2,
  Volume2,
} from 'lucide-react';
import { api } from '@/lib/api';
import { AIChatMessage, AIMessageRole } from '@urbanmate/shared';
import type { AICompanionState } from '../3d/AIBuddyAvatar3D';

const AIBuddyAvatar3D = dynamic(
  () => import('../3d/AIBuddyAvatar3D').then((m) => m.AIBuddyAvatar3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-12 h-12 rounded-full bg-teal-subtle/30 animate-pulse flex items-center justify-center">
        <Bot className="w-6 h-6 text-accent-orange" />
      </div>
    ),
  }
);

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
        'Namaste! I am your UrbanMate Buddy. Moving to a new college city can be overwhelming, but you are not alone! Ask me for verified PGs near your campus, budget meal plans, or the safest metro routes.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    'Find double sharing PGs under ₹12,000',
    'Show hygienic tiffin meal plans',
    'What is the night safety rating for North Campus?',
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
            'I encountered a brief connection issue. Please make sure the UrbanMate backend server is running on port 5000.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const companionState: AICompanionState = loading
    ? 'thinking'
    : input.trim().length > 0
    ? 'listening'
    : 'idle';

  if (!isOpen) return null;

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex flex-col rounded-3xl bg-[#FBF9F5] border border-[#E8E4DC] shadow-2xl overflow-hidden transition-all duration-300 ${
        isExpanded
          ? 'w-[94vw] sm:w-[640px] h-[780px] max-h-[92vh]'
          : 'w-[92vw] sm:w-[440px] h-[600px] max-h-[85vh]'
      }`}
    >
      {/* Header with 3D Holographic Companion */}
      <div className="px-5 py-3.5 bg-[#0D4744] text-white flex items-center justify-between border-b border-[#135E5B]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden shadow-inner">
            <AIBuddyAvatar3D state={companionState} className="w-12 h-12" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm text-white">UrbanMate AI Buddy</h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase border ${
                loading
                  ? 'bg-[#E06D3B] text-white border-[#E06D3B]/40 animate-pulse'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
              }`}>
                {loading ? 'Thinking...' : 'Active Grid'}
              </span>
            </div>
            <p className="text-[11px] text-[#A3D9D5]">24/7 Grounded Relocation Companion</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-ivory-200">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-ivory-100 transition"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-ivory-100 transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-sand-light/40">
        {messages.map((msg) => {
          const isUser = msg.role === AIMessageRole.USER;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-teal-deep text-ivory-100 rounded-br-xs shadow-sm'
                    : 'bg-ivory-100 text-charcoal-400 border border-sand rounded-bl-xs shadow-spatial-sm'
                }`}
              >
                {/* Tool call indicator badge */}
                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="mb-2 space-y-1.5">
                    {msg.toolCalls.map((tc, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-teal-light text-teal-deep text-[10px] font-semibold"
                      >
                        <Search className="w-3 h-3 text-accent-orange" />
                        <span>Queried verified UrbanMate: {tc.toolName}</span>
                        <CheckCircle2 className="w-3 h-3 text-teal-deep" />
                      </div>
                    ))}
                  </div>
                )}
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
              <span className="text-[10px] text-charcoal-100 mt-1 px-1">
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-charcoal-200 p-2">
            <Sparkles className="w-4 h-4 text-accent-orange animate-spin" />
            <span>Consulting real campus listings...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions Pills */}
      <div className="p-2.5 bg-ivory-100 border-t border-sand/80 overflow-x-auto whitespace-nowrap flex gap-2">
        {suggestions.map((suggestion, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(suggestion)}
            className="px-2.5 py-1 rounded-full bg-sand-light hover:bg-sand border border-sand/90 text-[11px] font-medium text-charcoal-400 hover:text-teal-deep transition shrink-0"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Input Field */}
      <div className="p-3 bg-ivory-100 border-t border-sand flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask in English or Hinglish (e.g. 'Near North campus with AC under 12k')..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-sand focus:border-teal-deep focus:outline-none bg-sand-light/40 text-xs text-charcoal-500 placeholder-charcoal-100"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-xl bg-teal-deep hover:bg-teal-subtle disabled:opacity-40 text-ivory-100 flex items-center justify-center transition shadow-spatial-sm shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

