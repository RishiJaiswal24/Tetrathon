import { NextResponse } from "next/server";
import { searchCompanies, YahooFinanceError } from "@/lib/yahooFinance";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import RecentSearch from "@/models/RecentSearch";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();

  if (!query) {
    return NextResponse.json({ error: "q query parameter is required." }, { status: 400 });
  }
  if (query.length > 100) {
    return NextResponse.json({ error: "Search query is too long." }, { status: 400 });
  }

  try {
    const results = await searchCompanies(query);
    return NextResponse.json(results);
  } catch (err) {
    if (err instanceof YahooFinanceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("investment search route error:", err);
    return NextResponse.json({ error: "Search failed. Please try again." }, { status: 500 });
  }
}

/**
 * Records a resolved symbol as a "recent search" for authenticated users.
 * Guests handle this entirely client-side (localStorage) — see
 * hooks/useInvestmentGuestStore.js.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { symbol, name } = body || {};
  if (!symbol || typeof symbol !== "string") {
    return NextResponse.json({ error: "symbol is required." }, { status: 400 });
  }

  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ ok: true, stored: false }); // guest — no-op
    }

    await connectDB();
    await RecentSearch.create({ userId, symbol: symbol.toUpperCase(), name: name || "" });

    // Keep only the most recent 20 per user.
    const all = await RecentSearch.find({ userId }).sort({ createdAt: -1 }).select("_id");
    const staleIds = all.slice(20).map((d) => d._id);
    if (staleIds.length) {
      await RecentSearch.deleteMany({ _id: { $in: staleIds } });
    }

    return NextResponse.json({ ok: true, stored: true });
  } catch (err) {
    console.error("recent search persistence skipped:", err.message);
    // Never fail the request just because recent-search logging failed.
    return NextResponse.json({ ok: true, stored: false });
  }
}
