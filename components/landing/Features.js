"use client";

import { motion } from "framer-motion";
import {
  Gauge,
  MessagesSquare,
  LineChart,
  FileDown,
  Sparkles,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES = [
  {
    icon: Gauge,
    title: "AI Credit Likelihood Score",
    desc: "A 15-signal digital behaviour model estimates a simulated credit score with a gauge, factors, and an improvement roadmap.",
  },
  {
    icon: MessagesSquare,
    title: "Conversational Risk Profiling",
    desc: "Answer six quick questions in a chat-style flow instead of a boring form to reveal your investment risk appetite.",
  },
  {
    icon: LineChart,
    title: "Growth Projections",
    desc: "Interactive conservative / expected / optimistic SIP growth charts using real monthly-compounding math.",
  },
  {
    icon: Sparkles,
    title: "Gemini-Powered Explanations",
    desc: "Every score and recommendation comes with a plain-English AI explanation, not just a raw number.",
  },
  {
    icon: Users,
    title: "Sample User Gallery",
    desc: "Explore 10 synthetic personas instantly to see how the model behaves across different financial profiles.",
  },
  {
    icon: FileDown,
    title: "Exportable Reports",
    desc: "Generate a polished PDF summary of your credit score, risk profile, and investment plan in one click.",
  },
];

export function Features() {
  return (
    <section id="features" className="container py-24">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">
          Everything you need, in one dashboard
        </h2>
        <p className="mt-4 text-muted-foreground">
          Two AI-driven modules, one seamless experience — built to feel like
          a real fintech product.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
          >
            <Card className="h-full transition-transform hover:-translate-y-1 hover:shadow-xl">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-fuchsia-500/15 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
