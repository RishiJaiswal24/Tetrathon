import { NextResponse } from "next/server";
import { getHistoricalPrices, YahooFinanceError } from "@/lib/yahooFinance";

const VALID_RANGES = new Set(["1mo", "6mo", "1y", "5y", "max"]);

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get("symbol") || "").trim().toUpperCase();
  const range = searchParams.get("range") || "1y";

  if (!symbol) {
    return NextResponse.json({ error: "symbol query parameter is required." }, { status: 400 });
  }
  if (!VALID_RANGES.has(range)) {
    return NextResponse.json(
      { error: `range must be one of: ${[...VALID_RANGES].join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const points = await getHistoricalPrices(symbol, { range });
    return NextResponse.json({ symbol, range, points });
  } catch (err) {
    if (err instanceof YahooFinanceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("investment history route error:", err);
    return NextResponse.json(
      { error: "Failed to load price history. Please try again." },
      { status: 500 }
    );
  }
}
