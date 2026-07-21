"use client";

import { useState } from "react";
import { Loader2, Scale } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EducationalDisclaimer } from "@/components/investment-analyzer/EducationalDisclaimer";
import { formatCompact, formatPercent } from "@/lib/utils";

const METRICS = [
  { key: "price.current", label: "Current Price", format: (v) => v?.toFixed(2) },
  { key: "valuation.marketCap", label: "Market Cap", format: formatCompact },
  { key: "fundamentals.revenue", label: "Revenue", format: formatCompact },
  { key: "fundamentals.revenueGrowth", label: "Revenue Growth", format: formatPercent },
  { key: "fundamentals.returnOnEquity", label: "ROE", format: formatPercent },
  { key: "fundamentals.returnOnAssets", label: "ROA", format: formatPercent },
  { key: "valuation.peRatio", label: "PE", format: (v) => v?.toFixed(2) },
  { key: "valuation.forwardPE", label: "Forward PE", format: (v) => v?.toFixed(2) },
  { key: "valuation.dividendYield", label: "Dividend Yield", format: formatPercent },
  { key: "valuation.bookValue", label: "Book Value", format: (v) => v?.toFixed(2) },
  { key: "fundamentals.totalDebt", label: "Total Debt", format: formatCompact },
  { key: "fundamentals.freeCashFlow", label: "Free Cash Flow", format: formatCompact },
  { key: "valuation.analystRating", label: "Analyst Rating (third-party, informational)", format: (v) => v || "—" },
];

const CATEGORY_LABELS = {
  growth_winner: "Growth Metrics",
  value_winner: "Value Metrics",
  income_winner: "Income Metrics",
  stability_winner: "Stability Metrics",
  long_term_winner: "Long-Term Trend Metrics",
};

function get(obj, path) {
  return path.split(".").reduce((acc, k) => acc?.[k], obj);
}

export function CompareView() {
  const [symbolA, setSymbolA] = useState("");
  const [symbolB, setSymbolB] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function runCompare() {
    if (!symbolA.trim() || !symbolB.trim()) {
      setError("Enter both ticker symbols to compare.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/investment/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbolA: symbolA.trim(), symbolB: symbolB.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Comparison failed.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <EducationalDisclaimer compact />

      <Card>
        <CardHeader>
          <CardTitle>Educational Comparison</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Ticker A — e.g. AAPL"
            value={symbolA}
            onChange={(e) => setSymbolA(e.target.value.toUpperCase())}
          />
          <Input
            placeholder="Ticker B — e.g. MSFT"
            value={symbolB}
            onChange={(e) => setSymbolB(e.target.value.toUpperCase())}
          />
          <Button onClick={runCompare} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Compare"}
          </Button>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {result && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Company Fundamentals, Side by Side</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="pb-2">Metric</th>
                    <th className="pb-2">{result.companyA.data.name}</th>
                    <th className="pb-2">{result.companyB.data.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map((m) => (
                    <tr key={m.key} className="border-b border-border last:border-0">
                      <td className="py-2 text-muted-foreground">{m.label}</td>
                      <td className="py-2 font-medium">{m.format(get(result.companyA.data, m.key))}</td>
                      <td className="py-2 font-medium">{m.format(get(result.companyB.data, m.key))}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-border">
                    <td className="py-2 text-muted-foreground">Financial Health Score</td>
                    <td className="py-2 font-medium">{result.companyA.analysis?.financial_health_score}/100</td>
                    <td className="py-2 font-medium">{result.companyB.analysis?.financial_health_score}/100</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-muted-foreground">Risk Score</td>
                    <td className="py-2 font-medium">{result.companyA.analysis?.investment_risk_score}/100</td>
                    <td className="py-2 font-medium">{result.companyB.analysis?.investment_risk_score}/100</td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-primary" /> Educational Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <div key={key} className="rounded-lg border border-border p-3 text-center">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-1 text-sm font-semibold">{result.comparison[key]}</p>
                    <p className="text-[10px] text-muted-foreground">shows stronger figures here</p>
                  </div>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {result.comparison.summary}
              </p>
              <p className="border-t border-border pt-4 text-xs italic text-muted-foreground">
                {result.comparison.disclaimer ||
                  "This comparison is intended for educational purposes only and should not be interpreted as investment advice."}
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
