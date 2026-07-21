"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { ChatQuestionnaire } from "@/components/investment/ChatQuestionnaire";
import { RiskResultCard, AllocationChart } from "@/components/investment/RiskResultCard";
import { GrowthProjection } from "@/components/investment/GrowthProjection";
import { Disclaimer } from "@/components/investment/Disclaimer";
import { Button } from "@/components/ui/button";
import { useAssessmentStore } from "@/hooks/useAssessmentStore";

export default function InvestmentAdvisorPage() {
  const { riskResult, update } = useAssessmentStore();

  const handleResult = (result, answers) => {
    update({ riskResult: result, riskAnswers: answers });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Micro Investment Advisor</h2>
        <p className="mt-1 text-muted-foreground">
          Chat with Finley to discover your investment risk profile and a
          simulated allocation plan.
        </p>
      </div>

      <Disclaimer />

      <AnimatePresence mode="wait">
        {riskResult ? (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => update({ riskResult: null })}>
                <RotateCcw className="h-3.5 w-3.5" /> Retake Questionnaire
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <RiskResultCard result={riskResult} />
              <AllocationChart allocation={riskResult.recommended_allocation} />
            </div>

            <GrowthProjection riskLevel={riskResult.risk_level} />
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <ChatQuestionnaire onResult={handleResult} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
