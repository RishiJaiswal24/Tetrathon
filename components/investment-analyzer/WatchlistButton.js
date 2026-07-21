"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WatchlistButton({ symbol, name, guestStore }) {
  const { status } = useSession();
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/investment/watchlist")
        .then((r) => r.json())
        .then((data) => setInWatchlist((data.items || []).some((i) => i.symbol === symbol)))
        .catch(() => {});
    } else {
      setInWatchlist(guestStore.watchlist.some((i) => i.symbol === symbol));
    }
  }, [symbol, status, guestStore.watchlist]);

  async function toggle() {
    setLoading(true);
    try {
      if (status === "authenticated") {
        if (inWatchlist) {
          await fetch(`/api/investment/watchlist?symbol=${symbol}`, { method: "DELETE" });
        } else {
          await fetch("/api/investment/watchlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ symbol, name }),
          });
        }
      } else {
        if (inWatchlist) {
          guestStore.removeFromWatchlist(symbol);
        } else {
          guestStore.addToWatchlist(symbol, name);
        }
      }
      setInWatchlist((prev) => !prev);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="outline" onClick={toggle} disabled={loading}>
      <Star className={cn("h-4 w-4", inWatchlist && "fill-amber-400 text-amber-400")} />
      {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
    </Button>
  );
}
