"use client";

import { Card, CardContent } from "@/components/ui/card";
import { formatCompact, formatPercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

function Stat({ label, value, positive, negative }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={cn(
            "mt-1 text-lg font-semibold",
            positive && "text-emerald-500",
            negative && "text-red-500"
          )}
        >
          {value ?? "—"}
        </p>
      </CardContent>
    </Card>
  );
}

export function StatGrid({ company }) {
  const { price, valuation, fundamentals } = company;
  const changeUp = (price.change ?? 0) >= 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <Stat
        label="Current Price"
        value={price.current ? formatCompact(price.current, company.currency) : "—"}
      />
      <Stat
        label="Today's Change"
        value={
          price.change != null
            ? `${changeUp ? "+" : ""}${price.change.toFixed(2)} (${formatPercent(price.changePercent, { signed: true })})`
            : "—"
        }
        positive={changeUp && price.change !== 0}
        negative={!changeUp}
      />
      <Stat label="Market Cap" value={formatCompact(valuation.marketCap)} />
      <Stat label="PE Ratio" value={valuation.peRatio?.toFixed(2) ?? "—"} />
      <Stat label="Forward PE" value={valuation.forwardPE?.toFixed(2) ?? "—"} />
      <Stat label="Book Value" value={valuation.bookValue?.toFixed(2) ?? "—"} />
      <Stat label="Price to Book" value={valuation.priceToBook?.toFixed(2) ?? "—"} />
      <Stat label="EPS" value={valuation.eps?.toFixed(2) ?? "—"} />
      <Stat label="Dividend Yield" value={formatPercent(valuation.dividendYield)} />
      <Stat label="52W High" value={price.fiftyTwoWeekHigh?.toFixed(2) ?? "—"} />
      <Stat label="52W Low" value={price.fiftyTwoWeekLow?.toFixed(2) ?? "—"} />
      <Stat label="ROE" value={formatPercent(fundamentals.returnOnEquity)} />
      <Stat label="ROA" value={formatPercent(fundamentals.returnOnAssets)} />
      <Stat label="Revenue Growth" value={formatPercent(fundamentals.revenueGrowth)} />
      <Stat label="Profit Margin" value={formatPercent(fundamentals.profitMargin)} />
      <Stat label="Analyst Rating (third-party, informational)" value={valuation.analystRating || "—"} />
    </div>
  );
}
