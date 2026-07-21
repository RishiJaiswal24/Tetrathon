"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    step: "01",
    title: "Share your financial behaviour",
    desc: "Fill a quick synthetic profile covering income, digital payments, shopping, and savings habits.",
  },
  {
    step: "02",
    title: "Gemini analyzes your profile",
    desc: "Our AI financial analyst evaluates 15+ signals and returns a credit score with clear reasoning.",
  },
  {
    step: "03",
    title: "Chat through your risk appetite",
    desc: "A conversational flow determines how much risk you're comfortable taking with your investments.",
  },
  {
    step: "04",
    title: "Get your personalized plan",
    desc: "Receive a category-based investment allocation and a growth projection, exportable as a PDF report.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-border bg-secondary/30 py-24">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <p className="mt-4 text-muted-foreground">
            From data to decision in four simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative rounded-2xl border border-border bg-card p-6"
            >
              <div className="mb-4 text-4xl font-bold text-primary/20">
                {s.step}
              </div>
              <h3 className="mb-2 font-semibold">{s.title}</h3>
              <p className="text-sm text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
