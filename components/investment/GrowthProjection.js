"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { getGrowthProjection } from "@/services/investmentService";
import { formatCurrency } from "@/lib/utils";

export function GrowthProjection({ riskLevel }) {
  const [monthlyInvestment, setMonthlyInvestment] = useState(2000);
  const [years, setYears] = useState(3);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getGrowthProjection({ monthlyInvestment, years, riskLevel })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [monthlyInvestment, years, riskLevel]);

  const chartData = data
    ? data.projections.expected.map((point, i) => ({
        year: `Year ${point.year}`,
        Conservative: data.projections.conservative[i]?.value,
        Expected: data.projections.expected[i]?.value,
        Optimistic: data.projections.optimistic[i]?.value,
        Invested: point.invested,
      }))
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Growth Projection</CardTitle>
        <CardDescription>
          Simulated monthly-compounding SIP growth. Educational estimate only.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Monthly Investment: {formatCurrency(monthlyInvestment)}</Label>
            <input
              type="range"
              min={500}
              max={10000}
              step={500}
              value={monthlyInvestment}
              onChange={(e) => setMonthlyInvestment(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>
          <div className="space-y-2">
            <Label>Investment Period: {years} year{years > 1 ? "s" : ""}</Label>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>

        <div className="h-72 w-full">
          {loading || !data ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="year" fontSize={12} />
                <YAxis
                  fontSize={12}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  width={55}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="Conservative" stroke="#f59e0b" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Expected" stroke="#6366f1" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="Optimistic" stroke="#22c55e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Invested" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {data && (
          <div className="grid grid-cols-3 gap-3 text-center">
            <StatBlock label="Conservative" value={data.projections.conservative.at(-1)?.value} color="#f59e0b" />
            <StatBlock label="Expected" value={data.projections.expected.at(-1)?.value} color="#6366f1" />
            <StatBlock label="Optimistic" value={data.projections.optimistic.at(-1)?.value} color="#22c55e" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatBlock({ label, value, color }) {
  return (
    <div className="rounded-xl bg-secondary/50 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-bold" style={{ color }}>
        {value ? formatCurrency(value) : "—"}
      </div>
    </div>
  );
}
