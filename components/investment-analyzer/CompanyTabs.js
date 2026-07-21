"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { formatCompact, formatPercent, formatNumber } from "@/lib/utils";

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2.5 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value ?? "—"}</span>
    </div>
  );
}

export function CompanyTabs({ company }) {
  const { fundamentals, valuation, price, analystRecommendations } = company;

  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="financials">Financials</TabsTrigger>
        <TabsTrigger value="stats">Key Statistics</TabsTrigger>
        <TabsTrigger value="analyst">Analyst</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-4">
        <Card>
          <CardContent className="space-y-3 p-6">
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {fundamentals.sector && (
                <span className="rounded-full bg-secondary px-3 py-1">{fundamentals.sector}</span>
              )}
              {fundamentals.industry && (
                <span className="rounded-full bg-secondary px-3 py-1">{fundamentals.industry}</span>
              )}
              {fundamentals.employees && (
                <span className="rounded-full bg-secondary px-3 py-1">
                  {formatNumber(fundamentals.employees)} employees
                </span>
              )}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {fundamentals.description || "No description available for this company."}
            </p>
            {fundamentals.website && (
              <a
                href={fundamentals.website}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-primary hover:underline"
              >
                {fundamentals.website}
              </a>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="financials" className="mt-4">
        <Card>
          <CardContent className="p-6">
            <Row label="Revenue" value={formatCompact(fundamentals.revenue)} />
            <Row label="Revenue Growth" value={formatPercent(fundamentals.revenueGrowth)} />
            <Row label="Gross Margin" value={formatPercent(fundamentals.grossMargin)} />
            <Row label="Operating Margin" value={formatPercent(fundamentals.operatingMargin)} />
            <Row label="Profit Margin" value={formatPercent(fundamentals.profitMargin)} />
            <Row label="EBITDA" value={formatCompact(fundamentals.ebitda)} />
            <Row label="Free Cash Flow" value={formatCompact(fundamentals.freeCashFlow)} />
            <Row label="Total Debt" value={formatCompact(fundamentals.totalDebt)} />
            <Row label="Current Ratio" value={fundamentals.currentRatio?.toFixed(2)} />
            <Row label="Quick Ratio" value={fundamentals.quickRatio?.toFixed(2)} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="stats" className="mt-4">
        <Card>
          <CardContent className="p-6">
            <Row label="Enterprise Value" value={formatCompact(valuation.enterpriseValue)} />
            <Row label="PEG Ratio" value={valuation.pegRatio?.toFixed(2)} />
            <Row label="Beta" value={fundamentals.beta?.toFixed(2)} />
            <Row label="Return on Equity" value={formatPercent(fundamentals.returnOnEquity)} />
            <Row label="Return on Assets" value={formatPercent(fundamentals.returnOnAssets)} />
            <Row
              label="Institutional Holdings"
              value={formatPercent(fundamentals.institutionalHoldPercent)}
            />
            <Row label="Insider Holdings" value={formatPercent(fundamentals.insiderHoldPercent)} />
            <Row label="Payout Ratio" value={formatPercent(valuation.payoutRatio)} />
            <Row label="50 Day Average" value={price.fiftyDayAverage?.toFixed(2)} />
            <Row label="200 Day Average" value={price.twoHundredDayAverage?.toFixed(2)} />
            <Row label="Volume" value={formatNumber(price.volume)} />
            <Row label="Average Volume" value={formatNumber(price.averageVolume)} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="analyst" className="mt-4">
        <Card>
          <CardContent className="p-6">
            <Row label="Analyst Rating (third-party, informational)" value={valuation.analystRating || "No coverage"} />
            {analystRecommendations?.length > 0 ? (
              <div className="mt-3 space-y-2">
                <p className="text-xs uppercase text-muted-foreground">Related Companies (informational)</p>
                {analystRecommendations.map((r) => (
                  <div key={r.symbol} className="flex justify-between text-sm">
                    <span>{r.symbol}</span>
                    <span className="text-muted-foreground">score {r.score?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No related-company data available.
              </p>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
