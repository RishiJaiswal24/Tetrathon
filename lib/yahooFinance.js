import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance();

yahooFinance.suppressNotices?.(["ripHistorical", "yahooSurvey"]);

const CACHE_TTL_MS = {
  search: 5 * 60 * 1000, // 5 min
  company: 2 * 60 * 1000, // 2 min
  history: 15 * 60 * 1000, // 15 min
};

// Simple in-memory cache. Good enough for a single-instance prototype and
// avoids hammering Yahoo Finance with duplicate requests for the same
// symbol within a short window. Resets on server restart/redeploy.
const cache = new Map();

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function setCached(key, value, ttlMs) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export class YahooFinanceError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = "YahooFinanceError";
    this.cause = cause;
  }
}

/**
 * Resolves a free-text company name (e.g. "Reliance Industries") to a list
 * of candidate quote results, so users never need to know ticker symbols.
 */
export async function searchCompanies(query) {
  const key = `search:${query.toLowerCase()}`;
  const cached = getCached(key);
  if (cached) return cached;

  try {
    const result = await yahooFinance.search(query, {
      quotesCount: 8,
      newsCount: 6,
    });

    const quotes = (result.quotes || [])
      .filter((q) => q.symbol && (q.shortname || q.longname))
      .map((q) => ({
        symbol: q.symbol,
        name: q.longname || q.shortname,
        exchange: q.exchange,
        type: q.quoteType,
      }));

    const news = (result.news || []).map((n) => ({
      title: n.title,
      publisher: n.publisher,
      link: n.link,
      publishedAt: n.providerPublishTime,
    }));

    const payload = { quotes, news };
    setCached(key, payload, CACHE_TTL_MS.search);
    return payload;
  } catch (err) {
    console.error("Yahoo search failed:");
    console.error(err);

    throw new YahooFinanceError(
      "Could not search for that company right now. Please try again.",
      err
    );
  }
}

/**
 * Fetches and merges everything needed for the Investment Analyzer
 * dashboard for a single resolved symbol: live quote, fundamentals
 * (quoteSummary), analyst recommendations, and news — all in parallel.
 */
export async function getCompanyData(symbol) {
  const key = `company:${symbol}`;
  const cached = getCached(key);
  if (cached) return cached;

  try {
    const [quote, summary, recommendations, insights, searchNews] =
      await Promise.all([
        yahooFinance.quote(symbol).catch(() => null),
        yahooFinance
          .quoteSummary(symbol, {
            modules: [
              "assetProfile",
              "financialData",
              "defaultKeyStatistics",
              "summaryDetail",
              "price",
            ],
          })
          .catch(() => null),
        yahooFinance.recommendationsBySymbol(symbol).catch(() => null),
        yahooFinance.insights(symbol).catch(() => null),
        yahooFinance
          .search(symbol, { quotesCount: 0, newsCount: 6 })
          .catch(() => null),
      ]);

    if (!quote && !summary) {
      throw new YahooFinanceError(
        `No financial data found for "${symbol}". It may be an invalid or delisted symbol.`
      );
    }

    const merged = mergeCompanyData({
      symbol,
      quote,
      summary,
      recommendations,
      insights,
      news: searchNews?.news || [],
    });

    setCached(key, merged, CACHE_TTL_MS.company);
    return merged;
  } catch (err) {
    if (err instanceof YahooFinanceError) throw err;
    throw new YahooFinanceError(
      `Failed to fetch company data for "${symbol}". Please try again.`,
      err
    );
  }
}

/**
 * Historical daily closes for the stock chart.
 */
export async function getHistoricalPrices(symbol, { range = "1y" } = {}) {
  const key = `history:${symbol}:${range}`;
  const cached = getCached(key);
  if (cached) return cached;

  const period1 = rangeToStartDate(range);

  try {
    const result = await yahooFinance.chart(symbol, {
      period1,
      interval: range === "5y" || range === "max" ? "1wk" : "1d",
    });

    const points = (result.quotes || [])
      .filter((q) => q.close != null)
      .map((q) => ({
        date: q.date,
        close: round2(q.close),
        volume: q.volume ?? null,
      }));

    setCached(key, points, CACHE_TTL_MS.history);
    return points;
  } catch (err) {
    throw new YahooFinanceError(
      `Failed to fetch historical prices for "${symbol}".`,
      err
    );
  }
}

function rangeToStartDate(range) {
  const now = new Date();
  const map = { "1mo": 30, "6mo": 182, "1y": 365, "5y": 365 * 5, max: 365 * 20 };
  const days = map[range] ?? 365;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

function round2(n) {
  return typeof n === "number" ? Math.round(n * 100) / 100 : n;
}

function pct(n) {
  return typeof n === "number" ? round2(n * 100) : null;
}

/**
 * Flattens Yahoo's nested quote/quoteSummary shape into the single
 * structured object the rest of the app (prompts, dashboard, chat) expects.
 */
function mergeCompanyData({ symbol, quote, summary, recommendations, insights, news }) {
  const assetProfile = summary?.assetProfile || {};
  const financialData = summary?.financialData || {};
  const keyStats = summary?.defaultKeyStatistics || {};
  const summaryDetail = summary?.summaryDetail || {};

  return {
    symbol,
    name: quote?.longName || quote?.shortName || assetProfile?.name || symbol,
    exchange: quote?.fullExchangeName || quote?.exchange || null,
    currency: quote?.currency || summaryDetail?.currency || null,

    price: {
      current: quote?.regularMarketPrice ?? null,
      change: quote?.regularMarketChange ?? null,
      changePercent: quote?.regularMarketChangePercent ?? null,
      open: quote?.regularMarketOpen ?? null,
      dayHigh: quote?.regularMarketDayHigh ?? null,
      dayLow: quote?.regularMarketDayLow ?? null,
      previousClose: quote?.regularMarketPreviousClose ?? null,
      fiftyTwoWeekHigh: quote?.fiftyTwoWeekHigh ?? null,
      fiftyTwoWeekLow: quote?.fiftyTwoWeekLow ?? null,
      fiftyDayAverage: quote?.fiftyDayAverage ?? null,
      twoHundredDayAverage: quote?.twoHundredDayAverage ?? null,
      volume: quote?.regularMarketVolume ?? null,
      averageVolume: quote?.averageDailyVolume3Month ?? null,
    },

    valuation: {
      marketCap: quote?.marketCap ?? null,
      peRatio: quote?.trailingPE ?? null,
      forwardPE: quote?.forwardPE ?? null,
      eps: quote?.epsTrailingTwelveMonths ?? null,
      bookValue: quote?.bookValue ?? null,
      priceToBook: quote?.priceToBook ?? null,
      pegRatio: keyStats?.pegRatio ?? null,
      enterpriseValue: keyStats?.enterpriseValue ?? null,
      dividendYield: pct(summaryDetail?.dividendYield),
      payoutRatio: pct(summaryDetail?.payoutRatio),
      analystRating: financialData?.recommendationKey ?? null,
    },

    fundamentals: {
      description: assetProfile?.longBusinessSummary ?? null,
      sector: assetProfile?.sector ?? null,
      industry: assetProfile?.industry ?? null,
      website: assetProfile?.website ?? null,
      employees: assetProfile?.fullTimeEmployees ?? null,
      revenue: financialData?.totalRevenue ?? null,
      revenueGrowth: pct(financialData?.revenueGrowth),
      grossMargin: pct(financialData?.grossMargins),
      operatingMargin: pct(financialData?.operatingMargins),
      profitMargin: pct(financialData?.profitMargins),
      ebitda: financialData?.ebitda ?? null,
      freeCashFlow: financialData?.freeCashflow ?? null,
      totalDebt: financialData?.totalDebt ?? null,
      currentRatio: financialData?.currentRatio ?? null,
      quickRatio: financialData?.quickRatio ?? null,
      returnOnEquity: pct(financialData?.returnOnEquity),
      returnOnAssets: pct(financialData?.returnOnAssets),
      beta: keyStats?.beta ?? null,
      institutionalHoldPercent: pct(keyStats?.heldPercentInstitutions),
      insiderHoldPercent: pct(keyStats?.heldPercentInsiders),
    },

    analystRecommendations:
      recommendations?.recommendedSymbols?.map((r) => ({
        symbol: r.symbol,
        score: r.score,
      })) || [],

    insights: insights?.instrumentInfo || null,

    news: (news || []).map((n) => ({
      title: n.title,
      publisher: n.publisher,
      link: n.link,
      publishedAt: n.providerPublishTime,
    })),

    fetchedAt: new Date().toISOString(),
  };
}
