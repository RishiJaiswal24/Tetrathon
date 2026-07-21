"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { CreditForm } from "@/components/credit/CreditForm";
import { CreditScoreCard } from "@/components/credit/CreditScoreCard";
import {
  TopFactors,
  ImprovementTimeline,
  AIExplanationCard,
} from "@/components/credit/InsightCards";
import { Button } from "@/components/ui/button";
import { useAssessmentStore } from "@/hooks/useAssessmentStore";

export default function CreditAssessmentPage() {
  const { creditResult, update } = useAssessmentStore();

  const handleResult = (result, formData) => {
    update({ creditResult: result, creditForm: formData });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Credit Likelihood Assessment</h2>
        <p className="mt-1 text-muted-foreground">
          Fill in synthetic financial behaviour data to generate an AI-powered
          credit likelihood score.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {creditResult ? (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => update({ creditResult: null })}>
                <RotateCcw className="h-3.5 w-3.5" /> Retake Assessment
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <CreditScoreCard result={creditResult} />
              </div>
              <div className="space-y-6 lg:col-span-3">
                <TopFactors factors={creditResult.top_3_factors} />
                <ImprovementTimeline steps={creditResult.improvement_path} />
              </div>
            </div>

            <AIExplanationCard summary={creditResult.summary} />
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <CreditForm onResult={handleResult} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
