"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Loader2, MessageCircle, Send, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendChatMessage } from "@/services/chatService";
import { useAssessmentStore } from "@/hooks/useAssessmentStore";

const SUGGESTIONS = [
  "Why is my score low?",
  "How can I improve?",
  "Explain Index Funds.",
  "Explain Gold ETF.",
  "What is a Debt Fund?",
];

export function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Hi, I'm Finley! Ask me anything about your credit score, risk profile, or general investing concepts.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const { creditResult, riskResult } = useAssessmentStore();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const newMessages = [...messages, { role: "user", text: trimmed }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const context = {
        creditScore: creditResult?.credit_score,
        creditCategory: creditResult?.credit_category,
        topFactors: creditResult?.top_3_factors,
        riskLevel: riskResult?.risk_level,
      };
      const reply = await sendChatMessage({
        message: trimmed,
        history: newMessages.slice(0, -1),
        context,
      });
      setMessages((m) => [...m, { role: "model", text: reply }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "model", text: `Sorry, I ran into an issue: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mb-4 flex h-[520px] w-[92vw] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-3 text-white">
                <div className="flex items-center gap-2 font-semibold">
                  <Bot className="h-4 w-4" /> Finley — AI Assistant
                </div>
                <button onClick={() => setOpen(false)}>
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 no-scrollbar">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {m.role === "model" && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Bot className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {m.text}
                    </div>
                    {m.role === "user" && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                        <User className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 pl-9 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Finley is typing...
                  </div>
                )}
              </div>

              {messages.length < 3 && (
                <div className="flex flex-wrap gap-1.5 border-t border-border p-3">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-xs hover:bg-secondary"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2 border-t border-border p-3"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Finley anything..."
                  className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <Button type="submit" size="icon" disabled={loading || !input.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => setOpen((o) => !o)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white shadow-xl shadow-indigo-500/30 animate-pulse-glow"
          aria-label="Toggle AI assistant"
        >
          {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        </motion.button>
      </div>
    </>
  );
}
