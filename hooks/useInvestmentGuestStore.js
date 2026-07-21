"use client";

import { useCallback, useEffect, useState } from "react";

const WATCHLIST_KEY = "fintech_prototype_investment_watchlist_v1";
const RECENT_KEY = "fintech_prototype_investment_recent_v1";
const MAX_RECENT = 20;

function readList(key) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // ignore quota/serialization errors in this prototype
  }
}

/**
 * Client-only watchlist + recent-searches store for guest users. Mirrors
 * the shape of the server-backed Mongo versions (symbol, name, timestamp)
 * so the UI components can treat both sources identically.
 */
export function useInvestmentGuestStore() {
  const [watchlist, setWatchlist] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setWatchlist(readList(WATCHLIST_KEY));
    setRecent(readList(RECENT_KEY));
  }, []);

  const addToWatchlist = useCallback((symbol, name) => {
    setWatchlist((prev) => {
      if (prev.some((i) => i.symbol === symbol)) return prev;
      const next = [{ symbol, name, addedAt: new Date().toISOString() }, ...prev];
      writeList(WATCHLIST_KEY, next);
      return next;
    });
  }, []);

  const removeFromWatchlist = useCallback((symbol) => {
    setWatchlist((prev) => {
      const next = prev.filter((i) => i.symbol !== symbol);
      writeList(WATCHLIST_KEY, next);
      return next;
    });
  }, []);

  const recordSearch = useCallback((symbol, name) => {
    setRecent((prev) => {
      const deduped = prev.filter((i) => i.symbol !== symbol);
      const next = [
        { symbol, name, searchedAt: new Date().toISOString() },
        ...deduped,
      ].slice(0, MAX_RECENT);
      writeList(RECENT_KEY, next);
      return next;
    });
  }, []);

  return { watchlist, recent, addToWatchlist, removeFromWatchlist, recordSearch };
}
