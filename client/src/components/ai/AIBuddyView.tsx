'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Sparkles, 
  Send, 
  Mic, 
  MicOff, 
  Bot, 
  User, 
  Volume2, 
  VolumeX, 
  Square, 
  ArrowRight, 
  Check, 
  X, 
  AlertTriangle, 
  RotateCcw, 
  PhoneCall, 
  ExternalLink,
  ShieldCheck,
  Building2,
  Navigation,
  Utensils,
  Radio,
  Bookmark,
  CheckCircle2,
  Clock,
  Car,
  Settings,
  KeyRound
} from 'lucide-react';
import { api } from '@/lib/api';
import { AIChatMessage, AIMessageRole, AIToolCall } from '@urbanmate/shared';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestions?: string[];
  toolCalls?: AIToolCall[];
  actionPrompt?: {
    action: string;
    description: string;
    payload: Record<string, unknown>;
  };
  navigation?: {
    targetTab: string;
    reason?: string;
  };
  isStreaming?: boolean;
}

interface AIBuddyViewProps {
  studentName?: string;
  collegeName?: string;
  onNavigateToHousing?: () => void;
  onNavigateToTransit?: () => void;
  onNavigateToServices?: () => void;
  onNavigateToSaved?: () => void;
  onNavigateToProfile?: () => void;
}

type AIState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

export default function AIBuddyView({
  studentName = 'Scholar',
  collegeName = 'Christ University',
  onNavigateToHousing,
  onNavigateToTransit,
  onNavigateToServices,
  onNavigateToSaved,
  onNavigateToProfile,
}: AIBuddyViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome_init',
      sender: 'assistant',
      text: `Namaste ${studentName}! I am your UrbanMate AI Buddy — your dedicated senior mentor for university life in Bengaluru.

I am connected directly to real verified student housing, local mess & laundry services, Bangalore transit radar, and Christ University campus guidelines. 

You can talk to me naturally in **English, Hindi, or Hinglish** — ask questions, plan your commute, or tell me to find anything for you!`,
      timestamp: 'Just now',
      suggestions: [
        'Find nearest laundry for me',
        'Show double sharing PGs under ₹11,000 near Gate 2',
        'Christ University me attendance rule kya hai?',
        'Which is cheaper: bus or auto to Koramangala?',
      ],
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [aiState, setAiState] = useState<AIState>('idle');
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [continuousVoice, setContinuousVoice] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [llmConfig, setLlmConfig] = useState<{ hasLiveKey: boolean; provider: string }>({
    hasLiveKey: false,
    provider: 'UrbanMate Campus Knowledge Engine',
  });
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<'gemini' | 'groq' | 'openai'>('gemini');
  const [isConfigSaving, setIsConfigSaving] = useState(false);

  useEffect(() => {
    api.ai.getConfig().then((cfg) => {
      if (cfg) setLlmConfig(cfg);
    }).catch(() => {});

    return () => {
      cleanupRecognition();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const cleanupRecognition = () => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {}
      recognitionRef.current = null;
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, aiState]);

  // Clean text of markdown for natural TTS
  const cleanTextForSpeech = (rawText: string): string => {
    return rawText
      .replace(/•/g, '')
      .replace(/[*_#`~[\]]/g, '')
      .replace(/\(https?:\/\/[^\)]+\)/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\n\s*\n/g, '. ')
      .replace(/\n/g, ', ')
      .trim();
  };

  // Speak assistant response
  const speakText = useCallback((textToSpeak: string, onEndCallback?: () => void) => {
    if (!autoSpeak || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEndCallback) onEndCallback();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const clean = cleanTextForSpeech(textToSpeak);
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Select natural voice (prefer Indian English or Hindi if available)
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) => v.lang.includes('en-IN') || v.lang.includes('hi-IN') || v.name.toLowerCase().includes('india')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setAiState('speaking');
      };

      utterance.onend = () => {
        setAiState('idle');
        if (onEndCallback) {
          onEndCallback();
        } else if (continuousVoice) {
          // Re-arm listening in hands-free mode
          setTimeout(() => startListening(), 400);
        }
      };

      utterance.onerror = () => {
        setAiState('idle');
      };

      speechSynthRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch {
      setAiState('idle');
    }
  }, [autoSpeak, continuousVoice]);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAiState('idle');
  };

  // Speech Recognition (STT)
  const startListening = () => {
    if (typeof window === 'undefined') return;

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMessage('Voice recognition is not supported in this browser. Please use Google Chrome, Brave, or Edge.');
      return;
    }

    stopSpeaking();
    cleanupRecognition();

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-IN'; // Works for English, Indian English, and Hinglish
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onstart = () => {
        setAiState('listening');
        setErrorMessage(null);
      };

      rec.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTranscript += item[0]?.transcript || '';
          } else {
            interimTranscript += item[0]?.transcript || '';
          }
        }

        const currentText = (finalTranscript || interimTranscript).trim();
        if (currentText) {
          setInputText(currentText);
        }

        if (finalTranscript.trim()) {
          cleanupRecognition();
          setAiState('thinking');
          handleSendMessage(finalTranscript.trim());
        }
      };

      rec.onerror = (e: any) => {
        // Harmless events that should never display user-facing error banners
        if (e.error === 'no-speech' || e.error === 'aborted') {
          setAiState((prev) => (prev === 'listening' ? 'idle' : prev));
          return;
        }

        setAiState('idle');

        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setErrorMessage('Microphone access was denied. Please allow microphone permissions in your browser address bar.');
          return;
        }
        if (e.error === 'audio-capture') {
          setErrorMessage('No microphone input detected. Please verify your microphone device connection.');
          return;
        }
        if (e.error === 'network') {
          setErrorMessage('Speech recognition network issue. Please check your internet connection.');
          return;
        }

        setErrorMessage(`Microphone notice: ${e.error}`);
      };

      rec.onend = () => {
        setAiState((prev) => (prev === 'listening' ? 'idle' : prev));
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err: any) {
      setAiState('idle');
      if (err.name !== 'InvalidStateError') {
        setErrorMessage(err.message || 'Could not start microphone');
      }
    }
  };

  const stopListening = () => {
    cleanupRecognition();
    setAiState('idle');
  };

  const handleToggleListening = () => {
    if (aiState === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  };

  // Send message to LLM backend
  const handleSendMessage = async (textOverride?: string, confirmedAction?: { action: string; payload: Record<string, unknown> }) => {
    const textToSend = textOverride !== undefined ? textOverride : inputText;
    if (!textToSend.trim() && !confirmedAction) return;
    if (aiState === 'thinking') return;

    stopSpeaking();

    const userMsgId = `user_${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (textOverride === undefined) setInputText('');
    setAiState('thinking');
    setErrorMessage(null);

    const assistantMsgId = `assistant_${Date.now()}`;
    // Add placeholder streaming assistant message
    setMessages((prev) => [
      ...prev,
      {
        id: assistantMsgId,
        sender: 'assistant',
        text: '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isStreaming: true,
      },
    ]);

    let accumulatedText = '';

    try {
      await api.ai.chatStream(
        {
          conversationId,
          message: textToSend,
          language: 'en',
          confirmedAction,
          clientContext: {
            collegeId: collegeName,
            cityId: 'bengaluru',
          },
        },
        // onToken
        (token: string) => {
          accumulatedText += token;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, text: accumulatedText } : msg
            )
          );
        },
        // onDone
        (finalResponse) => {
          if (finalResponse.conversationId) {
            setConversationId(finalResponse.conversationId);
          }

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: finalResponse.message.content || accumulatedText,
                    toolCalls: finalResponse.message.toolCalls,
                    suggestions: finalResponse.suggestions,
                    actionPrompt: finalResponse.actionPrompt,
                    navigation: finalResponse.navigation,
                    isStreaming: false,
                  }
                : msg
            )
          );

          // Handle automatic app navigation if tool called it
          if (finalResponse.navigation?.targetTab) {
            const target = finalResponse.navigation.targetTab;
            if (target === 'student-stay' && onNavigateToHousing) onNavigateToHousing();
            else if (target === 'daily-facility' && onNavigateToServices) onNavigateToServices();
            else if (target === 'transport' && onNavigateToTransit) onNavigateToTransit();
            else if (target === 'saved' && onNavigateToSaved) onNavigateToSaved();
            else if (target === 'your-credentials' && onNavigateToProfile) onNavigateToProfile();
          }

          setAiState('idle');

          // Speak final response
          if (autoSpeak) {
            speakText(finalResponse.message.content || accumulatedText);
          }
        },
        // onError
        async (_err) => {
          // Fallback to standard chat request if stream fails
          try {
            const res = await api.ai.chat({
              conversationId,
              message: textToSend,
              language: 'en',
              confirmedAction,
            });

            if (res.conversationId) setConversationId(res.conversationId);

            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      text: res.message.content,
                      toolCalls: res.message.toolCalls,
                      suggestions: res.suggestions,
                      actionPrompt: res.actionPrompt,
                      navigation: res.navigation,
                      isStreaming: false,
                    }
                  : msg
              )
            );

            if (res.navigation?.targetTab) {
              const target = res.navigation.targetTab;
              if (target === 'student-stay' && onNavigateToHousing) onNavigateToHousing();
              else if (target === 'daily-facility' && onNavigateToServices) onNavigateToServices();
              else if (target === 'transport' && onNavigateToTransit) onNavigateToTransit();
              else if (target === 'saved' && onNavigateToSaved) onNavigateToSaved();
              else if (target === 'your-credentials' && onNavigateToProfile) onNavigateToProfile();
            }

            setAiState('idle');
            if (autoSpeak) speakText(res.message.content);
          } catch (e: any) {
            setAiState('error');
            setErrorMessage(e.message || 'Failed to connect to AI service');
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      text: 'I am experiencing a momentary connection issue. Please check your network or try again!',
                      isStreaming: false,
                    }
                  : msg
              )
            );
          }
        }
      );
    } catch (error: any) {
      setAiState('error');
      setErrorMessage(error.message || 'Something went wrong');
    }
  };

  // Confirm sensitive action prompt
  const handleConfirmAction = (prompt: { action: string; payload: Record<string, unknown> }) => {
    handleSendMessage('Confirmed. Please proceed with this action.', prompt);
  };

  const handleCancelAction = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: `sys_${Date.now()}`,
        sender: 'assistant',
        text: 'Action cancelled. Your settings and saved collection remain unchanged.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setIsConfigSaving(true);
    try {
      await api.ai.configureKey(keyInput.trim(), selectedProvider);
      const cfg = await api.ai.getConfig();
      if (cfg) setLlmConfig(cfg);
      setIsConfigModalOpen(false);
      setKeyInput('');
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          sender: 'assistant',
          text: `✓ Live LLM (${selectedProvider.toUpperCase()}) successfully connected! I am now powered by real-time cloud intelligence just like ChatGPT. Feel free to talk to me about anything!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      alert(err.message || 'Could not configure API key');
    } finally {
      setIsConfigSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-skyBrand-100 shadow-sm flex flex-col h-[700px] overflow-hidden">
      {/* 1. Header Bar */}
      <div className="px-5 py-4 border-b border-skyBrand-100 flex items-center justify-between bg-gradient-to-r from-skyBrand-50/60 via-white to-skyBrand-50/40">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-skyBrand-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            {aiState === 'speaking' && (
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white animate-ping" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-base font-extrabold text-navyText">
                UrbanMate AI Buddy
              </h2>
              {/* State Pill */}
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1.5 transition-colors ${
                  aiState === 'listening'
                    ? 'bg-rose-100 text-rose-700 animate-pulse'
                    : aiState === 'thinking'
                    ? 'bg-amber-100 text-amber-800 animate-pulse'
                    : aiState === 'speaking'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-skyBrand-100 text-skyBrand-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    aiState === 'listening'
                      ? 'bg-rose-500'
                      : aiState === 'thinking'
                      ? 'bg-amber-500'
                      : aiState === 'speaking'
                      ? 'bg-emerald-500'
                      : 'bg-skyBrand-500'
                  }`}
                />
                {aiState === 'listening'
                  ? 'Listening...'
                  : aiState === 'thinking'
                  ? 'Thinking...'
                  : aiState === 'speaking'
                  ? 'Speaking...'
                  : 'LLM Active'}
              </span>
            </div>
            <p className="text-xs text-navyText-400 font-medium">
              Synchronized with {collegeName} verified housing, daily facilities &amp; transit
            </p>
          </div>
        </div>

        {/* Audio & Controls */}
        <div className="flex items-center gap-2">
          {/* Connect API Key Button */}
          <button
            type="button"
            onClick={() => setIsConfigModalOpen(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              llmConfig.hasLiveKey
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-navyText-600 border-skyBrand-200 hover:bg-skyBrand-50 shadow-2xs'
            }`}
            title="Configure Live LLM API Key (Gemini, Groq, OpenAI)"
          >
            <KeyRound className={`w-3.5 h-3.5 ${llmConfig.hasLiveKey ? 'text-emerald-600' : 'text-skyBrand-600'}`} />
            <span className="hidden md:inline">
              {llmConfig.hasLiveKey ? 'Live LLM Active' : 'Connect LLM Key'}
            </span>
          </button>

          {/* Hands-Free Voice Toggle */}
          <button
            type="button"
            onClick={() => setContinuousVoice(!continuousVoice)}
            title="Continuous Conversation Mode"
            className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              continuousVoice
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-white text-navyText-500 border-skyBrand-100 hover:bg-skyBrand-50'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${continuousVoice ? 'text-indigo-600 animate-pulse' : 'text-navyText-400'}`} />
            <span>Hands-Free</span>
          </button>

          {/* Stop Speaking Button (if speaking) */}
          {aiState === 'speaking' && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
              title="Stop Speaking"
            >
              <Square className="w-3 h-3 fill-rose-600" />
              <span>Stop</span>
            </button>
          )}

          {/* Auto Speak Toggle */}
          <button
            type="button"
            onClick={() => setAutoSpeak(!autoSpeak)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-skyBrand-50 text-skyBrand-600 border-skyBrand-200'
                : 'bg-white text-navyText-400 border-skyBrand-100 hover:bg-skyBrand-50'
            }`}
            title={autoSpeak ? 'Audio responses ON (Click to mute)' : 'Audio responses OFF (Click to unmute)'}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-skyBrand-50/20">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center font-bold text-xs shadow-2xs ${
                  isUser
                    ? 'bg-navyText text-white'
                    : 'bg-gradient-to-tr from-skyBrand-500 to-indigo-600 text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className="space-y-2 max-w-[85%]">
                <div
                  className={`p-4 rounded-3xl text-xs sm:text-[13px] leading-relaxed font-medium shadow-xs ${
                    isUser
                      ? 'bg-skyBrand-500 text-white rounded-tr-none'
                      : 'bg-white text-navyText border border-skyBrand-100 rounded-tl-none'
                  }`}
                >
                  {/* Tool Call Badges */}
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mb-2 space-y-1">
                      {msg.toolCalls.map((tc, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-skyBrand-50 border border-skyBrand-100 text-[11px] font-bold text-skyBrand-700 w-fit"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>
                            {tc.toolName === 'findNearbyServices' && 'Searched verified campus daily services'}
                            {tc.toolName === 'searchAccommodationListings' && 'Filtered verified campus student PGs'}
                            {tc.toolName === 'getTransportGuidance' && 'Evaluated multi-mode Bengaluru transit radar'}
                            {tc.toolName === 'navigateToPage' && `Navigated to ${tc.arguments['page']}`}
                            {tc.toolName === 'getCampusLocations' && 'Fetched Christ University campus directory'}
                            {tc.toolName === 'getSavedItems' && 'Loaded saved collection'}
                            {tc.toolName === 'removeSavedItem' && 'Processed saved item removal'}
                            {tc.toolName === 'updateProfile' && 'Processed profile preference update'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="whitespace-pre-line">
                    {msg.text}
                    {msg.isStreaming && (
                      <span className="inline-block w-1.5 h-4 ml-1 bg-skyBrand-500 animate-pulse align-middle" />
                    )}
                  </div>

                  {/* Confirmation Action Prompt */}
                  {msg.actionPrompt && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-2">
                      <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Action Requires Confirmation</span>
                      </div>
                      <p>{msg.actionPrompt.description}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleConfirmAction(msg.actionPrompt!)}
                          className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelAction}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Direct Navigation Button */}
                  {msg.navigation?.targetTab && (
                    <div className="mt-3 pt-2 border-t border-skyBrand-50">
                      <button
                        type="button"
                        onClick={() => {
                          const t = msg.navigation!.targetTab;
                          if (t === 'student-stay' && onNavigateToHousing) onNavigateToHousing();
                          else if (t === 'daily-facility' && onNavigateToServices) onNavigateToServices();
                          else if (t === 'transport' && onNavigateToTransit) onNavigateToTransit();
                          else if (t === 'saved' && onNavigateToSaved) onNavigateToSaved();
                          else if (t === 'your-credentials' && onNavigateToProfile) onNavigateToProfile();
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-skyBrand-500 hover:bg-skyBrand-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        <span>Open {msg.navigation.targetTab.replace('-', ' ').toUpperCase()}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Timestamp & Speak again */}
                <div className={`flex items-center gap-2 text-[10px] text-navyText-400 font-semibold ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <span>{msg.timestamp}</span>
                  {!isUser && msg.text && (
                    <button
                      type="button"
                      onClick={() => speakText(msg.text)}
                      className="hover:text-skyBrand-600 transition-colors"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Dynamic Suggestions */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.suggestions.map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => handleSendMessage(sug)}
                        className="px-3 py-1 rounded-xl bg-white hover:bg-skyBrand-50 border border-skyBrand-200 text-skyBrand-700 text-[11px] font-bold transition-all shadow-2xs hover:border-skyBrand-400 cursor-pointer text-left"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Live Audio Visualizer Bar when listening or speaking */}
        {(aiState === 'listening' || aiState === 'speaking') && (
          <div className="flex items-center gap-2 p-3 bg-white rounded-2xl border border-skyBrand-200 shadow-xs max-w-sm mx-auto animate-in fade-in">
            <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-bold text-navyText-600">
              {aiState === 'listening' ? 'Listening to your voice...' : 'Speaking answer aloud...'}
            </span>
            <div className="flex items-center gap-0.5 ml-auto">
              <span className="w-1 h-3 bg-skyBrand-500 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="w-1 h-5 bg-skyBrand-500 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-1 h-4 bg-skyBrand-500 rounded-full animate-bounce [animation-delay:300ms]" />
              <span className="w-1 h-2 bg-skyBrand-500 rounded-full animate-bounce [animation-delay:450ms]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Input & Voice Controls */}
      <div className="p-4 bg-white border-t border-skyBrand-100 space-y-2">
        {errorMessage && (
          <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center justify-between">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={handleToggleListening}
            className={`p-3 rounded-2xl border transition-all cursor-pointer shrink-0 ${
              aiState === 'listening'
                ? 'bg-rose-500 text-white border-rose-600 shadow-lg scale-105 animate-pulse'
                : 'bg-skyBrand-50 hover:bg-skyBrand-100 text-skyBrand-600 border-skyBrand-200'
            }`}
            title={aiState === 'listening' ? 'Click to stop listening' : 'Speak to AI Buddy (Voice Input)'}
          >
            {aiState === 'listening' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text Input Field */}
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                aiState === 'listening'
                  ? 'Listening to you... (speak naturally in Hindi or English)'
                  : 'Ask about PGs, nearest laundry, tiffin meals, transit, attendance...'
              }
              className="w-full px-4 py-3 rounded-2xl border border-skyBrand-200 bg-skyBrand-50/30 text-xs sm:text-sm text-navyText font-medium focus:border-skyBrand-500 focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || aiState === 'thinking'}
            className="p-3 rounded-2xl bg-skyBrand-500 hover:bg-skyBrand-600 disabled:bg-skyBrand-200 text-white shadow-sky-soft transition-all shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>

        {/* Quick Hub Navigation Pills */}
        <div className="flex items-center gap-3 justify-between pt-1 text-[11px] text-navyText-400 font-semibold px-1">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span>Quick Jump:</span>
            {onNavigateToHousing && (
              <button
                type="button"
                onClick={onNavigateToHousing}
                className="hover:text-skyBrand-600 hover:underline cursor-pointer flex items-center gap-1"
              >
                <Building2 className="w-3 h-3 text-skyBrand-500" /> Stays
              </button>
            )}
            {onNavigateToServices && (
              <button
                type="button"
                onClick={onNavigateToServices}
                className="hover:text-skyBrand-600 hover:underline cursor-pointer flex items-center gap-1"
              >
                <Utensils className="w-3 h-3 text-skyBrand-500" /> Daily Services
              </button>
            )}
            {onNavigateToTransit && (
              <button
                type="button"
                onClick={onNavigateToTransit}
                className="hover:text-skyBrand-600 hover:underline cursor-pointer flex items-center gap-1"
              >
                <Navigation className="w-3 h-3 text-skyBrand-500" /> Transport
              </button>
            )}
          </div>

          <span className="hidden sm:inline text-navyText-300">
            Powered by UrbanMate LLM &amp; Campus Intelligence
          </span>
        </div>
      </div>

      {/* LLM API Key Configuration Modal */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navyText/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-skyBrand-100 rounded-3xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-skyBrand-50 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-skyBrand-100 text-skyBrand-600 flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="font-heading font-extrabold text-sm text-navyText">
                  Connect Live LLM (Gemini / Groq / OpenAI)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                className="p-1.5 text-navyText-400 hover:text-navyText rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100 space-y-1">
                <span className="font-bold text-navyText block">Current Engine:</span>
                <p className="text-skyBrand-700 font-extrabold">{llmConfig.provider}</p>
                <p className="text-navyText-400 text-[11px]">
                  {llmConfig.hasLiveKey
                    ? '✓ Live LLM is active and answering arbitrary user questions.'
                    : 'Currently using Campus Knowledge Engine. Connect your free Google Gemini or Groq API key to activate full live ChatGPT intelligence for any question.'}
                </p>
              </div>

              <form onSubmit={handleSaveApiKey} className="space-y-3">
                <div className="space-y-1">
                  <label className="font-bold text-navyText">Select Provider:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'gemini', label: 'Gemini (Free)' },
                      { id: 'groq', label: 'Groq (Ultra-Fast)' },
                      { id: 'openai', label: 'OpenAI GPT' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProvider(p.id as any)}
                        className={`p-2 rounded-xl text-center font-bold text-[11px] border cursor-pointer transition-all ${
                          selectedProvider === p.id
                            ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-2xs'
                            : 'bg-white text-navyText-600 border-skyBrand-100 hover:bg-skyBrand-50'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-navyText">API Key:</label>
                  <input
                    type="password"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder={
                      selectedProvider === 'gemini'
                        ? 'AIzaSy...'
                        : selectedProvider === 'groq'
                        ? 'gsk_...'
                        : 'sk-...'
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-skyBrand-200 text-xs font-mono text-navyText focus:border-skyBrand-500 focus:outline-none"
                    autoFocus
                  />
                  <span className="text-[10px] text-navyText-400 block pt-0.5">
                    {selectedProvider === 'gemini' ? (
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noreferrer"
                        className="text-skyBrand-600 underline font-bold"
                      >
                        Get free Google Gemini API key at aistudio.google.com →
                      </a>
                    ) : selectedProvider === 'groq' ? (
                      <a
                        href="https://console.groq.com/keys"
                        target="_blank"
                        rel="noreferrer"
                        className="text-skyBrand-600 underline font-bold"
                      >
                        Get free Groq API key at console.groq.com →
                      </a>
                    ) : (
                      'Stored securely on your private backend session.'
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-skyBrand-50">
                  <button
                    type="button"
                    onClick={() => setIsConfigModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-skyBrand-100 text-navyText-600 font-bold hover:bg-skyBrand-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!keyInput.trim() || isConfigSaving}
                    className="px-4 py-2 rounded-xl bg-skyBrand-500 hover:bg-skyBrand-600 disabled:bg-skyBrand-200 text-white font-extrabold shadow-sky-soft transition-all cursor-pointer"
                  >
                    {isConfigSaving ? 'Connecting...' : 'Save & Connect LLM'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
