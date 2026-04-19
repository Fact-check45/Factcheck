"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { BeamsBackground } from "@/components/ui/beams-background";
import { Zap, Mic, Plus } from "lucide-react";

const SUGGESTIONS = [
  { emoji: "🔍", label: "Verify a claim" },
  { emoji: "📰", label: "Check a headline" },
  { emoji: "🌍", label: "Historical facts" },
  { emoji: "💡", label: "Explain something" },
  { emoji: "📊", label: "Fact vs. fiction" },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  const handleSearch = (msg: string) => {
    const trimmed = msg.trim();
    if (!trimmed) return;
    router.push(`/chat?q=${encodeURIComponent(trimmed)}`);
  };

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuery(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSearch(query);
    }
  };

  return (
    <main className="w-full h-screen overflow-hidden bg-black">
      <BeamsBackground intensity="strong" className="bg-black">
        <div className="flex flex-col w-full h-full relative z-20">
          {/* Header */}
          <header className="flex items-center justify-between px-8 py-6 shrink-0 relative z-30">
            <div className="flex items-center gap-3.5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-[0_0_25px_rgba(108,99,255,0.4)]"
                style={{ background: "linear-gradient(135deg, #6c63ff, #a855f7)" }}
              >
                <Zap size={20} className="text-white" />
              </div>
              <span className="text-white text-2xl font-semibold tracking-tight">Factcheck</span>
            </div>
            <div className="flex items-center gap-4">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-base font-bold text-white shadow-[0_0_25px_rgba(236,72,153,0.4)]"
                style={{ background: "linear-gradient(135deg, #6c63ff, #ec4899)" }}
              >
                S
              </div>
            </div>
          </header>

          {/* Center content */}
          <div className="flex-1 flex flex-col items-center justify-center px-4 -mt-12">
            {/* Greeting */}
            <div className="mb-8 text-left w-full max-w-3xl">
              <p className="text-3xl font-medium mb-1" style={{ color: "rgba(255,255,255,0.7)" }}>
                Hi there,
              </p>
              <h1 className="text-6xl font-semibold text-white tracking-tight leading-tight">Where should we start?</h1>
            </div>

            {/* Input box */}
            <div
              className="w-full max-w-3xl rounded-3xl overflow-hidden transition-all duration-200 shadow-2xl shadow-black/50 border border-white/5"
              style={{ background: "#1e1e1e" }}
            >
              <div className="px-6 pt-5 pb-2">
                <textarea
                  ref={textareaRef}
                  value={query}
                  onChange={autoResize}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Factcheck…"
                  rows={2}
                  className="w-full bg-transparent outline-none border-none text-white text-lg leading-relaxed resize-none placeholder:text-white/30"
                  style={{ minHeight: "56px", maxHeight: "160px", scrollbarWidth: "none" }}
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-between px-5 pb-4 pt-2">
                <div className="flex items-center gap-3">
                  <button
                    className="flex items-center justify-center w-8 h-8 rounded-full transition-colors hover:bg-white/10"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="flex items-center justify-center w-8 h-8 rounded-full transition-colors hover:bg-white/10"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    <Mic size={17} />
                  </button>
                  <button
                    onClick={() => handleSearch(query)}
                    disabled={!query.trim()}
                    className="flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 disabled:opacity-30 hover:scale-105 active:scale-95"
                    style={{
                      background: query.trim() ? "linear-gradient(135deg, #6c63ff, #a855f7)" : "rgba(255,255,255,0.1)",
                    }}
                    title="Send"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Suggestion chips */}
            <div className="flex flex-wrap gap-3 justify-center mt-6 w-full max-w-3xl">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.label}
                  onClick={() => handleSearch(s.label)}
                  className="flex items-center gap-2 px-5 py-3 rounded-full text-base font-medium transition-all duration-200 hover:bg-white/10 active:scale-95 backdrop-blur-sm"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    color: "rgba(255,255,255,0.75)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <span>{s.emoji}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </BeamsBackground>
    </main>
  );
}
