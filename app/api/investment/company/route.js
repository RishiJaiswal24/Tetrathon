import { NextResponse } from "next/server";
import { getCompanyData, YahooFinanceError } from "@/lib/yahooFinance";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get("symbol") || "").trim().toUpperCase();

  if (!symbol) {
    return NextResponse.json({ error: "symbol query parameter is required." }, { status: 400 });
  }
  if (!/^[A-Z0-9.\-]{1,15}$/.test(symbol)) {
    return NextResponse.json({ error: "Invalid symbol format." }, { status: 400 });
  }

  try {
    const data = await getCompanyData(symbol);
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof YahooFinanceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("investment company route error:", err);
    return NextResponse.json(
      { error: "Failed to load company data. Please try again." },
      { status: 500 }
    );
  }
}
