"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { GaugeMeter } from "@/components/credit/GaugeMeter";
import { scoreToCategory } from "@/lib/utils";

export function CreditScoreCard({ result }) {
  const category = scoreToCategory(result.credit_score);

  return (
    <Card glass className="overflow-hidden">
      <CardContent className="flex flex-col items-center gap-6 pt-8">
        <span
          className="rounded-full px-4 py-1 text-sm font-semibold"
          style={{ backgroundColor: `${category.color}22`, color: category.color }}
        >
          {result.credit_category}
        </span>

        <GaugeMeter score={result.credit_score} />

        <div className="w-full max-w-xs space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Poor</span>
            <span>Excellent</span>
          </div>
          <Progress value={result.credit_score} />
        </div>
      </CardContent>
    </Card>
  );
}
