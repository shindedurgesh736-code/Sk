/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { chatStorage, ChatMessage } from '../services/chatStorage';
import { geminiService } from '../services/geminiService';
import { voiceAssistant } from '../services/voiceAssistant';
import { soundEffects } from '../services/soundEffects';
import { mobileControl } from '../services/mobileControl';
import {
  Send,
  Trash2,
  Copy,
  Check,
  Volume2,
  Mic,
  Camera,
  Youtube,
  Search,
  Sparkles,
  Bot,
  User,
  ShieldAlert,
} from 'lucide-react';

interface ChatScreenProps {
  onOpenAction?: (intent: string, payload?: string) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ onOpenAction }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(chatStorage.getMessages());
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [languageMode, setLanguageMode] = useState<'en' | 'hi'>('en');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || isTyping) return;

    soundEffects.playClick();
    const userQuery = textToSend.trim();
    setInput('');

    // Append user message
    const userMsg = chatStorage.addMessage({
      sender: 'user',
      text: userQuery,
    });
    setMessages(chatStorage.getMessages());

    // Auto detect Hindi script
    const isHindi = /[\u0900-\u097F]/.test(userQuery) || languageMode === 'hi';
    const activeLang = isHindi ? 'hi' : 'en';

    setIsTyping(true);

    try {
      const response = await geminiService.generate(userQuery, activeLang);
      soundEffects.playCommandSuccess();

      const ultronMsg = chatStorage.addMessage({
        sender: 'ultron',
        text: response.text,
        source: response.source,
        intent: response.intent,
        category: response.category,
      });

      setMessages(chatStorage.getMessages());

      // If intent requires device action
      if (response.intent && response.intent !== 'none' && onOpenAction) {
        onOpenAction(response.intent, response.intentPayload);
      }
    } catch {
      soundEffects.playError();
      chatStorage.addMessage({
        sender: 'ultron',
        text: 'Neural registers encountered an error processing query.',
        source: 'offline',
        category: 'system',
      });
      setMessages(chatStorage.getMessages());
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    soundEffects.playClick();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string) => {
    soundEffects.playClick();
    voiceAssistant.speak(text);
  };

  const handleClear = () => {
    soundEffects.playClick();
    if (confirm('Clear all conversation registers?')) {
      chatStorage.clearMessages();
      setMessages(chatStorage.getMessages());
    }
  };

  // Render markdown code blocks nicely with syntax copy
  const renderMessageContent = (text: string) => {
    const codeBlockRegex = /```([a-zA-Z]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.substring(lastIndex, match.index),
        });
      }

      parts.push({
        type: 'code',
        lang: match[1] || 'code',
        content: match[2],
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.substring(lastIndex),
      });
    }

    return (
      <div className="space-y-2 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
        {parts.map((p, idx) => {
          if (p.type === 'code') {
            return (
              <div
                key={idx}
                className="my-2 rounded-xl bg-black/90 border border-red-950/80 overflow-hidden font-mono text-[11px] sm:text-xs"
              >
                <div className="flex items-center justify-between px-3 py-1.5 bg-red-950/40 border-b border-red-950 text-red-400">
                  <span className="uppercase text-[10px] tracking-wider">{p.lang}</span>
                  <button
                    onClick={() => {
                      soundEffects.playClick();
                      navigator.clipboard.writeText(p.content);
                    }}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy Code</span>
                  </button>
                </div>
                <pre className="p-3 overflow-x-auto text-slate-200">
                  <code>{p.content}</code>
                </pre>
              </div>
            );
          }
          return <span key={idx}>{p.content}</span>;
        })}
      </div>
    );
  };

  const quickPrompts = [
    { label: 'Time & Date', prompt: 'What time and date is it?' },
    { label: 'Battery Check', prompt: 'Scan battery status' },
    { label: 'Python Script', prompt: 'Write python code for data processing' },
    { label: 'हिंदी परिचय', prompt: 'नमस्ते अल्ट्रॉन, तुम कौन हो?' },
    { label: 'Open Camera', prompt: 'Open camera scanner' },
    { label: 'Joke', prompt: 'Tell me a programmer joke' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-4xl mx-auto px-3 sm:px-4 pb-20">
      {/* Top Chat Toolbar */}
      <div className="flex items-center justify-between py-2 border-b border-red-950/60 mb-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ff1a35]" />
          <span className="text-xs font-mono font-semibold tracking-wider text-white uppercase">
            ULTRON NEURAL CONSOLE
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <div className="flex items-center bg-black/60 border border-red-950 rounded-lg p-0.5 text-[11px] font-mono">
            <button
              onClick={() => {
                soundEffects.playClick();
                setLanguageMode('en');
              }}
              className={`px-2 py-0.5 rounded transition-colors ${
                languageMode === 'en' ? 'bg-red-900/60 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                setLanguageMode('hi');
              }}
              className={`px-2 py-0.5 rounded transition-colors ${
                languageMode === 'hi' ? 'bg-red-900/60 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              HI
            </button>
          </div>

          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition-colors"
            title="Clear Chat History"
            aria-label="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3.5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-3.5 sm:p-4 transition-all ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-red-950/90 to-red-900/80 text-white border border-red-800/60 rounded-br-none shadow-[0_0_15px_rgba(255,26,53,0.15)]'
                  : 'bg-glass-card text-slate-100 rounded-bl-none border-red-900/40 shadow-sm'
              }`}
            >
              {/* Header inside bubble */}
              <div className="flex items-center justify-between gap-3 text-[10px] font-mono mb-1.5 opacity-80 border-b border-white/10 pb-1">
                <div className="flex items-center gap-1.5">
                  {msg.sender === 'ultron' ? (
                    <>
                      <Bot className="w-3 h-3 text-red-400" />
                      <span className="text-red-400 font-semibold uppercase">ULTRON</span>
                    </>
                  ) : (
                    <>
                      <User className="w-3 h-3 text-slate-300" />
                      <span className="text-slate-300 uppercase">COMMANDER</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.source && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                        msg.source === 'gemini'
                          ? 'bg-red-900/60 text-red-300 border border-red-700/50'
                          : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {msg.source === 'gemini' ? 'GEMINI' : 'OFFLINE'}
                    </span>
                  )}
                </div>
              </div>

              {/* Message Content */}
              {renderMessageContent(msg.text)}

              {/* Intent Quick Action Badge if applicable */}
              {msg.intent && msg.intent !== 'none' && (
                <div className="mt-3 pt-2 border-t border-red-950 flex items-center gap-2">
                  <span className="text-[10px] font-mono text-red-400">Action:</span>
                  <button
                    onClick={() => onOpenAction?.(msg.intent!)}
                    className="text-[11px] font-mono bg-red-900/50 hover:bg-red-800/60 text-white px-2 py-0.5 rounded border border-red-700/60 flex items-center gap-1"
                  >
                    {msg.intent === 'open_camera' && <Camera className="w-3 h-3" />}
                    {msg.intent === 'open_youtube' && <Youtube className="w-3 h-3" />}
                    {msg.intent === 'search_google' && <Search className="w-3 h-3" />}
                    <span className="uppercase">{msg.intent.replace('_', ' ')}</span>
                  </button>
                </div>
              )}

              {/* Ultron Action Bar (Copy & Voice Speak) */}
              {msg.sender === 'ultron' && (
                <div className="flex items-center gap-3 mt-2.5 pt-1.5 border-t border-white/5 text-[11px] text-slate-400">
                  <button
                    onClick={() => handleCopy(msg.id, msg.text)}
                    className="flex items-center gap-1 hover:text-red-400 transition-colors"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3 h-3 text-red-400" />
                        <span className="text-red-400 text-[10px]">COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span className="text-[10px]">COPY</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleSpeak(msg.text)}
                    className="flex items-center gap-1 hover:text-red-400 transition-colors"
                    title="Speak aloud in Ultron voice"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span className="text-[10px]">SPEAK</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs font-mono text-red-400 bg-glass-card rounded-xl px-4 py-2.5 w-fit border-red-950">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>ULTRON SYNTHESIZING NEURAL DATA...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Prompts Scroller */}
      <div className="py-2 overflow-x-auto flex items-center gap-1.5 no-scrollbar">
        {quickPrompts.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(item.prompt)}
            className="text-[11px] font-mono text-slate-400 hover:text-white bg-black/50 hover:bg-red-950/40 border border-red-950 hover:border-red-800/60 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <div className="relative flex items-center bg-glass-card border border-red-900/50 rounded-2xl p-1.5 shadow-[0_0_20px_rgba(255,26,53,0.15)]">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={
            languageMode === 'hi'
              ? 'आदेश दर्ज करें... (उदा. कैमरा खोलो, पायथन कोड, बैटरी)'
              : 'Enter directive... (e.g. open camera, write code, check battery)'
          }
          className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
        />

        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || isTyping}
          className="p-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white disabled:opacity-40 disabled:hover:bg-red-600 transition-all active:scale-95 shadow-[0_0_12px_#ff1a35]"
          aria-label="Send Message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
