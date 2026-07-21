"use client";

import { motion } from "framer-motion";
import { scoreToCategory } from "@/lib/utils";

/**
 * Semi-circular gauge meter (0-100) drawn with SVG arcs.
 */
export function GaugeMeter({ score }) {
  const clamped = Math.min(100, Math.max(0, score));
  const category = scoreToCategory(clamped);

  const radius = 90;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 220 130" className="w-full max-w-[280px]">
        <path
          d="M 20 110 A 90 90 0 0 1 200 110"
          fill="none"
          stroke="currentColor"
          strokeWidth="16"
          strokeLinecap="round"
          className="text-muted"
        />
        <motion.path
          d="M 20 110 A 90 90 0 0 1 200 110"
          fill="none"
          stroke={category.color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute top-[58px] flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-4xl font-bold"
        >
          {clamped}
        </motion.span>
        <span className="text-xs text-muted-foreground">out of 100</span>
      </div>
    </div>
  );
}
