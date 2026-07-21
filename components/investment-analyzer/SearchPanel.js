"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Loader2, Clock, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function SearchPanel({ onSelect, recent = [], watchlist = [] }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/investment/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Search failed.");
        setResults(data.quotes || []);
      } catch (err) {
        setError(err.message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelect = (item) => {
    setQuery("");
    setResults([]);
    setOpen(false);
    onSelect(item.symbol, item.name);
  };

  const showDropdown = open && (query.trim() || recent.length > 0 || watchlist.length > 0);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Search a company — e.g. Apple, HDFC Bank, Infosys..."
          className="pl-10"
        />
        {loading && (
          <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {showDropdown && (
        <Card className="absolute z-30 mt-2 max-h-96 w-full overflow-y-auto p-2 shadow-xl">
          {error && <p className="p-3 text-sm text-destructive">{error}</p>}

          {query.trim() && results.length > 0 && (
            <div className="mb-1">
              <p className="px-3 py-1 text-xs font-medium uppercase text-muted-foreground">
                Results
              </p>
              {results.map((item) => (
                <button
                  key={item.symbol}
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs text-muted-foreground">{item.symbol}</span>
                </button>
              ))}
            </div>
          )}

          {query.trim() && !loading && results.length === 0 && !error && (
            <p className="p-3 text-sm text-muted-foreground">No companies found for "{query}".</p>
          )}

          {!query.trim() && watchlist.length > 0 && (
            <div className="mb-1">
              <p className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium uppercase text-muted-foreground">
                <Star className="h-3 w-3" /> Watchlist
              </p>
              {watchlist.map((item) => (
                <button
                  key={item.symbol}
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  <span className="font-medium">{item.name || item.symbol}</span>
                  <span className="text-xs text-muted-foreground">{item.symbol}</span>
                </button>
              ))}
            </div>
          )}

          {!query.trim() && recent.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium uppercase text-muted-foreground">
                <Clock className="h-3 w-3" /> Recent
              </p>
              {recent.map((item) => (
                <button
                  key={item.symbol + item.searchedAt}
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  <span className="font-medium">{item.name || item.symbol}</span>
                  <span className="text-xs text-muted-foreground">{item.symbol}</span>
                </button>
              ))}
            </div>
          )}

          {!query.trim() && recent.length === 0 && watchlist.length === 0 && (
            <p className="p-3 text-sm text-muted-foreground">
              Start typing a company name to search.
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
