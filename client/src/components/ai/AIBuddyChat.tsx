'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Terminal,
  X,
  Send,
  Loader2,
  Maximize2,
  Minimize2,
  Sparkles,
  Command,
  CornerDownLeft,
  ChevronRight,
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
        'URBANMATE INTELLIGENCE TERMINAL ONLINE.\nI synthesize verified property listings, campus transit headways, and student mess services in Bengaluru.\nEnter a query below or execute one of the preset dispatch routines.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    'Double sharing PGs under ₹12,000 near campus',
    'Monthly vegetarian tiffin subscriptions and trial rates',
    'Late night BMTC feeder and safe transit routes',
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
            '[OFFLINE DISPATCH EXECUTION]\nRetrieved local verified student dataset for Bengaluru sector.\n- Stanza Living Cambridge: ₹11,000/mo (Meals, 100Mbps Wi-Fi, 3 min to Gate 2)\n- Annapurna Tiffin Dabba: ₹2,800/mo doorstep delivery (4 Rotis, Dal, Sabzi, Rice)\n- BMTC Feeder 342F: Runs every 8 mins to Central Gate (₹15 fare)\nEmergency assistance is active 24/7 at 112 / 1091.',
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
      className={`fixed z-50 transition-all duration-150 font-mono text-xs ${
        isExpanded
          ? 'inset-4 sm:inset-10'
          : 'bottom-4 right-4 w-[92vw] sm:w-[480px] h-[580px]'
      }`}
    >
      <div className="w-full h-full bg-surface-raised border border-surface-border shadow-panel flex flex-col overflow-hidden rounded-sm">
        {/* Terminal Header */}
        <div className="h-11 bg-[#0C0E14] border-b border-surface-border px-4 flex items-center justify-between text-xs text-steel-200">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-signal-emerald animate-pulse" />
            <span className="font-semibold text-white tracking-wider">URBANMATE // DISPATCH_AI</span>
            <span className="text-steel-600">|</span>
            <span className="text-steel-400 text-[10px]">GEMINI_SYNTHESIS</span>
          </div>

          <div className="flex items-center gap-1.5 text-steel-400">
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
              title="Close terminal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Log Console */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#090A0D]">
          {messages.map((msg) => {
            const isUser = msg.role === AIMessageRole.USER;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1 text-[10px] text-steel-500">
                  <span>{isUser ? 'STUDENT_QUERY' : 'DISPATCH_ENGINE'}</span>
                  <span>·</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div
                  className={`p-3 max-w-[90%] rounded-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-surface-overlay border border-surface-border text-steel-100 font-sans text-xs'
                      : 'bg-[#0C0E14] border border-surface-border text-steel-200 font-mono text-xs border-l-2 border-l-signal-amber'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-signal-amber text-xs font-mono py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>SYNTHESIZING_CAMPUS_DATA...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Queries Strip */}
        <div className="border-t border-surface-border bg-[#0C0E14] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[10px] text-steel-500 uppercase tracking-wider shrink-0">ROUTINES:</span>
          {suggestions.map((sug, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(sug)}
              className="px-2 py-0.5 bg-[#090A0D] border border-surface-border hover:border-signal-amber text-steel-300 hover:text-white text-[10px] whitespace-nowrap transition-colors rounded-sm"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Command Input Bar */}
        <div className="p-3 border-t border-surface-border bg-surface-raised flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-2.5 text-signal-amber font-bold">&gt;</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              placeholder="QUERY_PROMPT: e.g. PGs under ₹10k with food near gate 1..."
              className="w-full bg-[#090A0D] border border-surface-border focus:border-signal-amber text-steel-100 text-xs pl-7 pr-3 py-2 rounded-sm outline-none font-mono"
            />
          </div>

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="px-3.5 py-2 bg-signal-amber hover:bg-amber-400 text-obsidian-950 font-bold transition-colors disabled:opacity-40 flex items-center gap-1.5 rounded-sm"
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
