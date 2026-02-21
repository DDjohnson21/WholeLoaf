/**
 * Demo Dashboard - Fintech Terminal Layout
 *
 * Fetches real market data from /api/market and displays:
 * - WholeLoaf AI Agent header
 * - Demo portfolio card
 * - Stocks and crypto tables with source attribution
 * - Market news with source attribution
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AgentHeader } from "./AgentHeader";
import { PortfolioCard } from "./PortfolioCard";
import { MarketDataCard } from "./MarketDataCard";
import { NewsCard } from "./NewsCard";

interface MarketData {
  stocks: Array<{
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    source: string;
  }>;
  crypto: Array<{
    id: string;
    symbol: string;
    name: string;
    price: number;
    change24h: number;
    source: string;
  }>;
  news: Array<{
    title: string;
    source: string;
    url: string;
    publishedAt: string;
  }>;
}

export function DemoDashboard() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/market");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        if (!cancelled) setMarketData(data);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Error loading data");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <AgentHeader />

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-slate-400 hover:text-slate-200"
          >
            ← Back to WholeLoaf
          </Link>
          <span className="rounded bg-amber-500/20 px-2 py-1 text-xs text-amber-400 ring-1 ring-amber-500/30">
            Simulated recommendations · Demo only
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            {error} — Using fallback data.
          </div>
        )}

        <div className="space-y-6">
          <PortfolioCard />
          <div className="grid gap-6 sm:grid-cols-2">
            <MarketDataCard
              title="Stocks"
              stocks={marketData?.stocks}
              isLoading={isLoading}
            />
            <MarketDataCard
              title="Crypto"
              crypto={marketData?.crypto}
              isLoading={isLoading}
            />
          </div>
          <NewsCard items={marketData?.news ?? []} isLoading={isLoading} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          All portfolio actions are simulated recommendations for demo purposes
          only. Not live trading instructions. Past performance does not
          guarantee future results.
        </p>
      </main>
    </div>
  );
}
