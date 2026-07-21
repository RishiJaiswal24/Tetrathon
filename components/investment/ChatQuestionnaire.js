"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Loader2, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { submitRiskProfile } from "@/services/investmentService";

const QUESTIONS = [
  {
    key: "monthlyAmount",
    question: "How much can you invest monthly?",
    options: ["500", "1000", "2000", "5000", "10000+"],
  },
  {
    key: "goal",
    question: "What's your primary investment goal?",
    options: ["Emergency Fund", "Buying House", "Education", "Retirement", "Wealth Creation"],
  },
  {
    key: "horizon",
    question: "What's your investment horizon?",
    options: ["1 year", "3 years", "5 years", "10 years"],
  },
  {
    key: "dropReaction",
    question: "If your portfolio falls by 20%, what would you do?",
    options: ["Sell everything", "Wait", "Buy More"],
  },
  {
    key: "experience",
    question: "How would you describe your current investing experience?",
    options: ["None", "Beginner", "Intermediate", "Advanced"],
  },
  {
    key: "preferredReturn",
    question: "What's your preferred return profile?",
    options: ["Safe", "Balanced", "Aggressive"],
  },
];

export function ChatQuestionnaire({ onResult }) {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! I'm Finley 👋 Let's figure out your investment risk profile — just answer 6 quick questions.",
    },
    { role: "bot", text: QUESTIONS[0].question, options: QUESTIONS[0].options },
  ]);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleAnswer = async (option) => {
    const q = QUESTIONS[step];
    const newAnswers = { ...answers, [q.key]: option };
    setAnswers(newAnswers);

    setMessages((m) => [...m, { role: "user", text: option }]);

    const nextStep = step + 1;
    if (nextStep < QUESTIONS.length) {
      setStep(nextStep);
      setTimeout(() => {
        setMessages((m) => [
          ...m,
          { role: "bot", text: QUESTIONS[nextStep].question, options: QUESTIONS[nextStep].options },
        ]);
      }, 350);
    } else {
      setMessages((m) => [
        ...m,
        { role: "bot", text: "Great, analyzing your answers now..." },
      ]);
      setSubmitting(true);
      setError(null);
      try {
        const result = await submitRiskProfile(newAnswers);
        onResult(result, newAnswers);
      } catch (err) {
        setError(err.message);
        setMessages((m) => [
          ...m,
          { role: "bot", text: "Hmm, something went wrong analyzing that. You can retry below." },
        ]);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const retry = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitRiskProfile(answers);
      onResult(result, answers);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="flex h-[560px] flex-col p-0">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-6 no-scrollbar">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "bot" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Bot className="h-4 w-4" />
                  </span>
                )}
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {m.text}
                </div>
                {m.role === "user" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                    <User className="h-4 w-4" />
                  </span>
                )}
              </motion.div>
            ))}
            {submitting && (
              <div className="flex items-center gap-2 pl-10 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Finley is thinking...
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-border p-4">
          {error ? (
            <Button onClick={retry} disabled={submitting} className="w-full">
              Retry Analysis
            </Button>
          ) : step < QUESTIONS.length ? (
            <div className="flex flex-wrap gap-2">
              {QUESTIONS[step].options.map((opt) => (
                <Button
                  key={opt}
                  variant="outline"
                  size="sm"
                  disabled={submitting}
                  onClick={() => handleAnswer(opt)}
                >
                  {opt}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
