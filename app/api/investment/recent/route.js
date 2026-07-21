import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import RecentSearch from "@/models/RecentSearch";

export async function GET() {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return NextResponse.json({ items: [] }); // guest — client handles this

    await connectDB();
    const items = await RecentSearch.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({
      items: items.map((i) => ({ symbol: i.symbol, name: i.name, searchedAt: i.createdAt })),
    });
  } catch (err) {
    console.error("recent searches fetch failed:", err.message);
    return NextResponse.json({ items: [] });
  }
}
