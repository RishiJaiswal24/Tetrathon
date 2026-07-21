import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Watchlist from "@/models/Watchlist";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ items: [], guest: true });
  }

  try {
    await connectDB();
    const items = await Watchlist.find({ userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      items: items.map((i) => ({ symbol: i.symbol, name: i.name, addedAt: i.createdAt })),
      guest: false,
    });
  } catch (err) {
    console.error("watchlist fetch failed:", err.message);
    return NextResponse.json(
      { error: "Could not load your watchlist right now." },
      { status: 503 }
    );
  }
}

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

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json(
      { error: "Sign in with GitHub to save a persistent watchlist." },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    await Watchlist.findOneAndUpdate(
      { userId, symbol: symbol.toUpperCase() },
      { $setOnInsert: { userId, symbol: symbol.toUpperCase(), name: name || "" } },
      { upsert: true, new: true }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("watchlist add failed:", err.message);
    return NextResponse.json({ error: "Could not add to watchlist." }, { status: 503 });
  }
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get("symbol") || "").trim().toUpperCase();
  if (!symbol) {
    return NextResponse.json({ error: "symbol query parameter is required." }, { status: 400 });
  }

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    await connectDB();
    await Watchlist.deleteOne({ userId, symbol });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("watchlist remove failed:", err.message);
    return NextResponse.json({ error: "Could not remove from watchlist." }, { status: 503 });
  }
}
