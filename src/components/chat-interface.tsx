"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Zap, Trash2, Mic, Plus, ArrowLeft } from "lucide-react";
import { marked } from "marked";
import hljs from "highlight.js";
import 'highlight.js/styles/atom-one-dark-reasonable.css';

const WEBHOOK = '/api/factcheck';

interface Message {
  role: 'user' | 'ai';
  text: string;
  isError: boolean;
}

interface Props {
  initialMessage?: string;
  onBack?: () => void;
}

export function ChatInterface({ initialMessage, onBack }: Props) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const renderer = new marked.Renderer();
    renderer.code = function({ text, lang }: { text: string; lang?: string }) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
      const highlighted = hljs.highlight(text, { language }).value;
      return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
    };
    marked.setOptions({ renderer });
  }, []);

  // Load history
  useEffect(() => {
    const saved = localStorage.getItem('factcheck_history');
    if (saved) {
      try { 
        setMessages(JSON.parse(saved)); 
      } catch(e) { 
        console.error(e); 
      }
    }
    setIsHistoryLoaded(true);
  }, []);

  // Save history
  useEffect(() => {
    if (!isHistoryLoaded) return; // Don't save empty state over history
    localStorage.setItem('factcheck_history', JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isHistoryLoaded]);

  const initialSentRef = useRef(false);

  // Send initial message if provided
  useEffect(() => {
    if (isHistoryLoaded && initialMessage && !initialSentRef.current) {
      initialSentRef.current = true;
      sendMessage(initialMessage);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage, isHistoryLoaded]);

  const clearChat = () => {
    if(confirm("Clear chat history?")) {
      setMessages([]);
      localStorage.removeItem('factcheck_history');
    }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;
    setMessages(prev => [...prev, { role: 'user', text: trimmed, isError: false }]);
    setIsTyping(true);
    try {
      const res = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed })
      });
      if (!res.ok) throw new Error('Network response was not ok');
      let responseText = "";
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await res.json();
        if (typeof json === 'string') {
          responseText = json;
        } else if (json && typeof json === 'object') {
          const outputKey = ['output', 'response', 'answer', 'result', 'message', 'text', 'content'].find(k => json[k] !== undefined);
          responseText = outputKey ? String(json[outputKey]) : "```json\n" + JSON.stringify(json, null, 2) + "\n```";
        } else {
          responseText = String(json);
        }
      } else {
        responseText = await res.text();
      }
      setMessages(prev => [...prev, { role: 'ai', text: responseText || "(empty response)", isError: false }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'Backend unavailable. Please try again.', isError: true }]);
    } finally {
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleSend = async () => {
    const trimmed = query.trim();
    if (!trimmed || isTyping) return;
    setQuery("");
    if (inputRef.current) inputRef.current.style.height = 'auto';
    await sendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuery(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  return (
    <div className="flex flex-col w-full h-screen bg-black">

      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-8 py-6 relative z-30" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="flex items-center justify-center w-10 h-10 rounded-full transition-colors hover:bg-white/10 mr-1" style={{ color: 'rgba(255,255,255,0.5)' }}>
              <ArrowLeft size={22} />
            </button>
          )}
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_25px_rgba(108,99,255,0.4)]" style={{ background: 'linear-gradient(135deg, #6c63ff, #a855f7)' }}>
            <Zap size={20} className="text-white" />
          </div>
          <span className="text-white text-2xl font-bold tracking-tight">Factcheck</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 8px #34d399' }} />
            Live
          </div>
          <button onClick={clearChat} className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors hover:bg-white/10" style={{ color: 'rgba(255,255,255,0.4)' }}>
            <Trash2 size={16} />
            Clear
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-8 px-4" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.role === 'user' ? (
                /* User bubble */
                <div
                  className="max-w-[80%] px-5 py-3.5 rounded-3xl text-base leading-relaxed text-white whitespace-pre-wrap"
                  style={{ background: '#2a2a2a' }}
                >
                  {msg.text}
                </div>
              ) : (
                /* AI response */
                <div className="w-full flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #6c63ff, #a855f7)' }}>
                      <Zap size={12} className="text-white" />
                    </div>
                    <span className="text-sm font-semibold text-white">Factcheck</span>
                  </div>
                  <div
                    className={`pl-9 text-base leading-[1.8] ${msg.isError ? '' : 'markdown-body'}`}
                    style={{ color: msg.isError ? '#fca5a5' : 'rgba(255,255,255,0.85)' }}
                  >
                    {msg.isError ? (
                      <span className="px-4 py-2.5 rounded-2xl inline-block" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                        {msg.text}
                      </span>
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: marked.parse(msg.text) as string }} className="markdown-body max-w-none" />
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #6c63ff, #a855f7)' }}>
                  <Zap size={12} className="text-white" />
                </div>
                <span className="text-sm font-semibold text-white">Factcheck</span>
              </div>
              <div className="pl-9 flex items-center gap-1.5 py-2">
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '-0.3s' }} />
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '-0.15s' }} />
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="shrink-0 px-4 pb-6 pt-3">
        <div className="max-w-3xl mx-auto">
          <div
            className="rounded-3xl overflow-hidden transition-all duration-200"
            style={{ background: '#1e1e1e' }}
          >
            <div className="px-5 pt-4 pb-2">
              <textarea
                ref={inputRef}
                value={query}
                onChange={autoResize}
                onKeyDown={handleKeyDown}
                placeholder="Ask Factcheck…"
                rows={1}
                className="w-full bg-transparent outline-none border-none text-white text-base leading-relaxed resize-none placeholder:text-white/30"
                style={{ minHeight: '28px', maxHeight: '160px', scrollbarWidth: 'none' }}
                spellCheck="true"
              />
            </div>
            <div className="flex items-center justify-between px-4 pb-3 pt-1">
              <div className="flex items-center gap-2">
                <button className="flex items-center justify-center w-8 h-8 rounded-full transition-colors hover:bg-white/10" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  <Plus size={18} />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button className="flex items-center justify-center w-8 h-8 rounded-full transition-colors hover:bg-white/10" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  <Mic size={17} />
                </button>
                <button
                  onClick={handleSend}
                  disabled={!query.trim() || isTyping}
                  title="Send (Enter)"
                  className="flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 disabled:opacity-30 hover:scale-105 active:scale-95"
                  style={{ background: query.trim() ? 'linear-gradient(135deg, #6c63ff, #a855f7)' : 'rgba(255,255,255,0.1)' }}
                >
                  <Send size={14} strokeWidth={2.5} className="text-white ml-0.5" />
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-center mt-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
            <kbd className="font-mono bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-md">Enter</kbd> to send &middot; <kbd className="font-mono bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-md">Shift+Enter</kbd> for new line
          </p>
        </div>
      </div>
    </div>
  );
}
