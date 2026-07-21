"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileDown, Gauge, LineChart, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/investment/Disclaimer";
import { useAssessmentStore } from "@/hooks/useAssessmentStore";
import { getGrowthProjection } from "@/services/investmentService";
import { scoreToCategory, riskToColor } from "@/lib/utils";

export function ReportExport() {
  const { creditResult, riskResult } = useAssessmentStore();
  const [generating, setGenerating] = useState(false);

  const handleExport = async () => {
    setGenerating(true);
    try {
      let projection = null;
      if (riskResult) {
        projection = await getGrowthProjection({
          monthlyInvestment: 2000,
          years: 3,
          riskLevel: riskResult.risk_level,
        });
      }
      const { generateReportPDF } = await import("@/lib/pdfReport");
      generateReportPDF({ creditResult, riskResult, projection });
    } finally {
      setGenerating(false);
    }
  };

  const hasData = creditResult || riskResult;

  return (
    <div className="space-y-6">
      <Disclaimer />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Gauge className="h-4 w-4 text-primary" /> Credit Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            {creditResult ? (
              <div className="flex items-center gap-3">
                <span
                  className="text-3xl font-bold"
                  style={{ color: scoreToCategory(creditResult.credit_score).color }}
                >
                  {creditResult.credit_score}
                </span>
                <span className="text-sm text-muted-foreground">
                  {creditResult.credit_category}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Not completed yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LineChart className="h-4 w-4 text-primary" /> Risk Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {riskResult ? (
              <div className="flex items-center gap-3">
                <span
                  className="text-xl font-bold"
                  style={{ color: riskToColor(riskResult.risk_level) }}
                >
                  {riskResult.risk_level}
                </span>
                <span className="text-sm text-muted-foreground">
                  {riskResult.expected_return}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Not completed yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary"
          >
            <FileDown className="h-6 w-6" />
          </motion.div>
          <div>
            <h3 className="font-semibold">Export PDF Report</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {hasData
                ? "Includes your credit score, explanation, risk profile, allocation, and growth projection."
                : "Complete at least one assessment to generate a report."}
            </p>
          </div>
          <Button onClick={handleExport} disabled={!hasData || generating} size="lg">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <FileDown className="h-4 w-4" /> Download Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
