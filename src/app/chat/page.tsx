"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import { getChatResponse } from "@/lib/mockAI";
import { generateId, getLanguageLabel } from "@/lib/utils";
import type { ChatMessage, Language } from "@/types";
import toast from "react-hot-toast";

const LANGUAGES: Language[] = ["en", "te", "hi"];

const QUICK_PROMPTS = [
  { text: "How do I identify crop diseases?", icon: "🌿" },
  { text: "What is the best fertilizer for rice?", icon: "🌾" },
  { text: "How to manage aphids organically?", icon: "🦟" },
  { text: "When should I irrigate tomatoes?", icon: "💧" },
  { text: "How to improve soil pH?", icon: "🪱" },
  { text: "What crops suit sandy soil?", icon: "☀️" },
];

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<Language>("en");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Welcome message
    setMessages([{
      id: generateId(),
      role: "assistant",
      content: "🌿 Namaste! I'm AgroAI, your intelligent farming assistant. I can help you with:\n\n• Crop disease identification\n• Soil health & fertilizers\n• Pest management (IPM)\n• Irrigation planning\n• Environmental guidance\n• Waste management\n\nAsk me anything in English, తెలుగు, or हिंदी!",
      timestamp: new Date().toISOString(),
      language: "en",
    }]);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = {
      id: generateId(), role: "user", content: text,
      timestamp: new Date().toISOString(), language
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const response = await getChatResponse(text, language);
      const aiMsg: ChatMessage = {
        id: generateId(), role: "assistant", content: response,
        timestamp: new Date().toISOString(), language
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      toast.error("Failed to get response");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); sendMessage(input); };

  const clearChat = () => {
    setMessages([{
      id: generateId(), role: "assistant",
      content: "Chat cleared. How can I help you today? 🌿",
      timestamp: new Date().toISOString(), language
    }]);
    toast.success("Chat cleared");
  };

  return (
    <AppLayout>
      <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
        {/* Header */}
        <div style={{ padding: "16px 16px 12px", background: "rgba(13,20,29,0.95)", borderBottom: "1px solid rgba(16,185,129,0.1)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button 
                type="button"
                onClick={() => router.push("/dashboard")} 
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(16,185,129,0.15)",
                  borderRadius: "12px",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#10b981",
                  cursor: "pointer",
                  fontSize: "18px",
                  transition: "all 0.2s ease",
                  flexShrink: 0
                }}
              >
                ←
              </button>
              <div style={{ width: 40, height: 40, borderRadius: 14, background: "linear-gradient(135deg, #f43f5e, #e11d48)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                🤖
              </div>
              <div>
                <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 17, color: "#f0fdf4" }}>AI Advisor Chat</h1>
                <div className="flex items-center gap-2">
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                  <span style={{ fontSize: 11, color: "#10b981" }}>Online 24/7</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {/* Language selector */}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                style={{
                  background: "var(--bg-secondary)", border: "1px solid rgba(16,185,129,0.2)",
                  borderRadius: 8, padding: "6px 8px", color: "#f0fdf4", fontSize: 12
                }}
              >
                {LANGUAGES.map((l) => <option key={l} value={l}>{getLanguageLabel(l)}</option>)}
              </select>
              <button onClick={clearChat} style={{
                background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)",
                borderRadius: 8, padding: "6px 12px", color: "#fb7185", fontSize: 12, cursor: "pointer"
              }}>
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 12, paddingBottom: 140 }}>
          {messages.map((msg) => (
            <div key={msg.id} style={{ display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row", gap: 8, alignItems: "flex-end" }}>
              {msg.role === "assistant" && (
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #f43f5e, #e11d48)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  🤖
                </div>
              )}
              <div className={msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}>
                <p style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-line" }}>{msg.content}</p>
                <p style={{ fontSize: 10, color: msg.role === "user" ? "rgba(255,255,255,0.6)" : "#4b5563", marginTop: 4 }}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #f43f5e, #e11d48)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                🤖
              </div>
              <div className="chat-bubble-ai" style={{ display: "flex", gap: 4, alignItems: "center", padding: "14px 18px" }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    width: 8, height: 8, borderRadius: "50%", background: "#10b981",
                    animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`
                  }} />
                ))}
                <style>{`@keyframes pulse{0%,100%{opacity:0.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1)}}`}</style>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length <= 1 && (
          <div style={{
            position: "fixed", bottom: 140, left: 0, right: 0, maxWidth: 480, margin: "0 auto",
            padding: "0 16px", overflowX: "auto"
          }}>
            <div style={{ display: "flex", gap: 8, paddingBottom: 4 }}>
              {QUICK_PROMPTS.map((p) => (
                <button key={p.text} onClick={() => sendMessage(p.text)} style={{
                  flexShrink: 0, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)",
                  borderRadius: 20, padding: "8px 14px", fontSize: 12, color: "#86efac", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap"
                }}>
                  {p.icon} {p.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input bar */}
        <div style={{
          position: "fixed", bottom: 72, left: 0, right: 0, maxWidth: 480, margin: "0 auto",
          padding: "12px 16px", background: "rgba(13,20,29,0.95)",
          backdropFilter: "blur(20px)", borderTop: "1px solid rgba(16,185,129,0.1)"
        }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", gap: 10 }}>
            <input
              type="text" value={input} onChange={(e) => setInput(e.target.value)}
              className="input-field" placeholder={
                language === "te" ? "మీ ప్రశ్న టైప్ చేయండి..." :
                language === "hi" ? "अपना प्रश्न टाइप करें..." :
                "Ask about farming, soil, crops, pests..."
              }
              style={{ flex: 1 }}
              disabled={loading}
            />
            <button type="submit" disabled={!input.trim() || loading} style={{
              background: "linear-gradient(135deg, #f43f5e, #e11d48)",
              border: "none", borderRadius: 12, padding: "12px 16px",
              color: "white", cursor: "pointer", fontSize: 18,
              opacity: !input.trim() || loading ? 0.5 : 1, transition: "opacity 0.2s"
            }}>
              ➤
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
