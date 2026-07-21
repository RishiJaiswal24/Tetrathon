"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, AlertTriangle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchPanel } from "@/components/investment-analyzer/SearchPanel";
import { StatGrid } from "@/components/investment-analyzer/StatGrid";
import { StockChart } from "@/components/investment-analyzer/StockChart";
import { CompanyTabs } from "@/components/investment-analyzer/CompanyTabs";
import { AIAnalysisPanel } from "@/components/investment-analyzer/AIAnalysisPanel";
import { CompatibilityCard } from "@/components/investment-analyzer/CompatibilityCard";
import { InvestmentChat } from "@/components/investment-analyzer/InvestmentChat";
import { WatchlistButton } from "@/components/investment-analyzer/WatchlistButton";
import { CompareView } from "@/components/investment-analyzer/CompareView";
import { EducationalDisclaimer } from "@/components/investment-analyzer/EducationalDisclaimer";
import { useInvestmentGuestStore } from "@/hooks/useInvestmentGuestStore";

export default function InvestmentAnalyzerPage() {
  const { status } = useSession();
  const guestStore = useInvestmentGuestStore();

  const [symbol, setSymbol] = useState(null);
  const [companyName, setCompanyName] = useState(null);
  const [company, setCompany] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [error, setError] = useState(null);

  const [recentSearches, setRecentSearches] = useState([]);
  const [watchlistItems, setWatchlistItems] = useState([]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/investment/recent")
        .then((r) => r.json())
        .then((d) => setRecentSearches(d.items || []))
        .catch(() => {});
      fetch("/api/investment/watchlist")
        .then((r) => r.json())
        .then((d) => setWatchlistItems(d.items || []))
        .catch(() => {});
    } else {
      setRecentSearches(guestStore.recent);
      setWatchlistItems(guestStore.watchlist);
    }
  }, [status, guestStore.recent, guestStore.watchlist]);

  async function handleSelect(sym, name) {
    setSymbol(sym);
    setCompanyName(name);
    setCompany(null);
    setAnalysisData(null);
    setError(null);
    setLoadingCompany(true);

    // Record the search (best-effort, doesn't block the UI).
    if (status === "authenticated") {
      fetch("/api/investment/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: sym, name }),
      }).catch(() => {});
    } else {
      guestStore.recordSearch(sym, name);
    }

    try {
      const res = await fetch(`/api/investment/company?symbol=${sym}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load company.");
      setCompany(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingCompany(false);
    }

    setLoadingAnalysis(true);
    try {
      const res = await fetch("/api/investment/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: sym }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI analysis failed.");
      setAnalysisData(data);
    } catch (err) {
      // Don't overwrite a company-load error with an analysis error, but
      // surface it if the company loaded fine.
      setError((prev) => prev || err.message);
    } finally {
      setLoadingAnalysis(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Investment Analyzer</h1>
        <p className="text-sm text-muted-foreground">
          Learn to read company fundamentals and financial ratios — for financial education only.
        </p>
      </div>

      <EducationalDisclaimer />

      <Tabs defaultValue="research">
        <TabsList>
          <TabsTrigger value="research">Research</TabsTrigger>
          <TabsTrigger value="compare">Compare</TabsTrigger>
        </TabsList>

        <TabsContent value="research" className="mt-4 space-y-6">
          <SearchPanel onSelect={handleSelect} recent={recentSearches} watchlist={watchlistItems} />

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {loadingCompany && (
            <div className="space-y-4">
              <Skeleton className="h-8 w-64" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-20" />
                ))}
              </div>
              <Skeleton className="h-64 w-full" />
            </div>
          )}

          {company && !loadingCompany && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{company.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {company.symbol} · {company.exchange}
                  </p>
                </div>
                <WatchlistButton symbol={company.symbol} name={company.name} guestStore={guestStore} />
              </div>

              <StatGrid company={company} />
              <StockChart symbol={company.symbol} />
              <CompanyTabs company={company} />

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  {loadingAnalysis ? (
                    <div className="space-y-3">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-40 w-full" />
                    </div>
                  ) : (
                    <AIAnalysisPanel
                      analysis={analysisData?.analysis}
                      newsSentiment={analysisData?.newsSentiment}
                    />
                  )}
                </div>
                <div className="space-y-6">
                  {!loadingAnalysis && analysisData && (
                    <CompatibilityCard
                      compatibility={analysisData.compatibility}
                      hasUserProfile={analysisData.hasUserProfile}
                      isGuest={status !== "authenticated"}
                    />
                  )}
                  <InvestmentChat symbol={company.symbol} companyName={company.name} />
                </div>
              </div>
            </div>
          )}

          {!company && !loadingCompany && !error && (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              Search for a company above to get started — no ticker symbol needed.
            </div>
          )}
        </TabsContent>

        <TabsContent value="compare" className="mt-4">
          <CompareView />
        </TabsContent>
      </Tabs>
    </div>
  );
}
