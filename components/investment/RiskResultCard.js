"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { ShieldAlert, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { riskToColor } from "@/lib/utils";

const PALETTE = ["#6366f1", "#22c55e", "#f59e0b", "#0ea5e9", "#ec4899", "#14b8a6", "#f97316"];

export function RiskResultCard({ result }) {
  const color = riskToColor(result.risk_level);

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldAlert className="h-4 w-4" style={{ color }} /> Risk Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span
            className="rounded-full px-4 py-1.5 text-sm font-semibold"
            style={{ backgroundColor: `${color}22`, color }}
          >
            {result.risk_level} Risk
          </span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" /> {result.expected_return}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{result.reason}</p>
        <div className="text-xs text-muted-foreground">
          AI Confidence: <span className="font-medium text-foreground">{result.confidence}%</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function AllocationChart({ allocation }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recommended Allocation</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={allocation}
                dataKey="percentage"
                nameKey="category"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {allocation.map((entry, i) => (
                  <Cell key={entry.category} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Category-only allocation. No individual stocks recommended.
        </p>
      </CardContent>
    </Card>
  );
}
