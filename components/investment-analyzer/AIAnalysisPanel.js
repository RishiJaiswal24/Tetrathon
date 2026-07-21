"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Sparkles,
  AlertTriangle,
  BookOpen,
  Newspaper,
} from "lucide-react";
import { cn } from "@/lib/utils";

function ScoreBar({ label, value, invert = false }) {
  const good = invert ? value < 40 : value >= 60;
  const warn = invert ? value >= 40 && value < 70 : value >= 35 && value < 60;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{value}/100</span>
      </div>
      <Progress
        value={value}
        className={cn(
          "h-2",
          good ? "[&>div]:bg-emerald-500" : warn ? "[&>div]:bg-amber-500" : "[&>div]:bg-red-500"
        )}
      />
    </div>
  );
}

function ListSection({ icon: Icon, title, items, tone }) {
  if (!items?.length) return null;
  return (
    <div>
      <p
        className={cn(
          "mb-2 flex items-center gap-1.5 text-sm font-semibold",
          tone === "positive" && "text-emerald-500",
          tone === "negative" && "text-red-500",
          tone === "neutral" && "text-foreground"
        )}
      >
        <Icon className="h-4 w-4" /> {title}
      </p>
      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span>•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AIAnalysisPanel({ analysis, newsSentiment }) {
  if (!analysis) return null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Financial Learning Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <ScoreBar label="Financial Health Score" value={analysis.financial_health_score} />
            <ScoreBar label="Risk Score" value={analysis.investment_risk_score} invert />
          </div>

          <div className="grid gap-1 rounded-xl border border-border bg-secondary/30 p-4 text-sm">
            <p>
              <span className="font-semibold">Growth Characteristics: </span>
              {analysis.growth_potential}
            </p>
            <p className="text-muted-foreground">{analysis.valuation_analysis}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <ListSection
              icon={TrendingUp}
              title="Strengths"
              items={analysis.strengths}
              tone="positive"
            />
            <ListSection
              icon={TrendingDown}
              title="Weaknesses"
              items={analysis.weaknesses}
              tone="negative"
            />
            <ListSection icon={Sparkles} title="Opportunities" items={analysis.opportunities} tone="positive" />
            <ListSection icon={ShieldAlert} title="Threats" items={analysis.threats} tone="negative" />
          </div>

          {analysis.red_flags?.length > 0 && (
            <ListSection icon={AlertTriangle} title="Things Investors Usually Consider" items={analysis.red_flags} tone="negative" />
          )}

          <ListSection
            icon={Sparkles}
            title="Competitive Advantages"
            items={analysis.competitive_advantages}
            tone="neutral"
          />

          <div className="space-y-2 text-sm">
            <p>
              <span className="font-semibold">Business Quality: </span>
              {analysis.business_quality}
            </p>
            <p>
              <span className="font-semibold">Future Outlook: </span>
              {analysis.future_outlook}
            </p>
          </div>

          {analysis.beginner_glossary?.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <BookOpen className="h-4 w-4" /> Understanding Financial Ratios
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {analysis.beginner_glossary.map((g, i) => (
                  <div key={i} className="rounded-lg border border-border p-3 text-sm">
                    <p className="font-medium">{g.term}</p>
                    <p className="text-muted-foreground">{g.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="border-t border-border pt-4 text-xs italic text-muted-foreground">
            {analysis.disclaimer ||
              "This analysis is intended for educational purposes only and should not be interpreted as investment advice."}
          </p>
        </CardContent>
      </Card>

      {newsSentiment && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-primary" /> News & Sentiment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">
              <span className="font-semibold">News Tone: </span>
              <span
                className={cn(
                  newsSentiment.overall_sentiment === "Positive" && "text-emerald-500",
                  newsSentiment.overall_sentiment === "Negative" && "text-red-500",
                  newsSentiment.overall_sentiment === "Mixed" && "text-amber-500"
                )}
              >
                {newsSentiment.overall_sentiment}
              </span>
            </p>
            <div className="grid gap-6 sm:grid-cols-2">
              <ListSection icon={TrendingUp} title="Positive Points" items={newsSentiment.positive_points} tone="positive" />
              <ListSection icon={TrendingDown} title="Negative Points" items={newsSentiment.negative_points} tone="negative" />
              <ListSection icon={ShieldAlert} title="Major Risks" items={newsSentiment.major_risks} tone="negative" />
              <ListSection icon={Sparkles} title="Recent Developments" items={newsSentiment.recent_catalysts} tone="positive" />
            </div>
            <p className="border-t border-border pt-4 text-xs italic text-muted-foreground">
              {newsSentiment.disclaimer ||
                "This news summary is intended for educational purposes only and should not be interpreted as investment advice."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
