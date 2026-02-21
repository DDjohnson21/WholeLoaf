"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PortfolioDashboard, TradingFeed, MarketDataSection } from "./demo";
import { TrendingUp, TrendingDown, MessageCircle } from "lucide-react";
import {
  INITIAL_BALANCE,
  type Trade,
  type Holding,
  type TradeReason,
} from "@/lib/demo-data";
import { isUSMarketOpen } from "@/lib/market-hours";

interface MarketApiResponse {
  stocks: Array<{
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
  }>;
  crypto: Array<{
    symbol: string;
    name: string;
    price: number;
    change24h: number;
  }>;
}

const TRADING_INTERVAL_MS = 3000; // 3 seconds for faster decision display
const MARKET_REFRESH_MS = 30000; // 30 seconds for prices

export function LiveAIDemoDashboard() {
  const [tradingActive, setTradingActive] = useState(false);
  const [marketData, setMarketData] = useState<MarketApiResponse | null>(null);
  const [marketLoading, setMarketLoading] = useState(true);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [lastDecision, setLastDecision] = useState<string>("");
  const [considerBuy, setConsiderBuy] = useState<Array<{ symbol: string; reason: string }>>([]);
  const [avoid, setAvoid] = useState<Array<{ symbol: string; reason: string }>>([]);
  const [redditSentiment, setRedditSentiment] = useState<string>("");
  const [marketOpen, setMarketOpen] = useState(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    setMarketOpen(isUSMarketOpen());
    const id = setInterval(() => setMarketOpen(isUSMarketOpen()), 60000);
    return () => clearInterval(id);
  }, []);

  const marketPrices = useMemo(() => {
    const map: Record<string, number> = {};
    if (marketData) {
      marketData.stocks.forEach((s) => {
        map[s.symbol] = s.price;
      });
      marketData.crypto.forEach((c) => {
        map[c.symbol] = c.price;
      });
    }
    return map;
  }, [marketData]);

  const assetNames: Record<string, string> = useMemo(() => {
    const names: Record<string, string> = {};
    if (marketData) {
      marketData.stocks.forEach((s) => { names[s.symbol] = s.name; });
      marketData.crypto.forEach((c) => { names[c.symbol] = c.name; });
    }
    return names;
  }, [marketData]);

  const holdings = useMemo(() => {
    return deriveHoldingsFromTrades(trades, marketPrices, assetNames);
  }, [trades, marketPrices, assetNames]);

  const cash = useMemo(() => {
    let c = INITIAL_BALANCE;
    trades.forEach((t) => {
      if (t.type === "buy") c -= t.amount;
      else c += t.amount;
    });
    return Math.max(0, c);
  }, [trades]);

  const invested = useMemo(() => {
    return holdings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);
  }, [holdings]);

  const costBasis = useMemo(() => {
    return holdings.reduce((sum, h) => sum + h.quantity * h.avgCost, 0);
  }, [holdings]);

  const totalValue = cash + invested;
  const unrealizedPL = invested - costBasis;
  const totalReturnPercent =
    totalValue > 0 ? ((totalValue - INITIAL_BALANCE) / INITIAL_BALANCE) * 100 : 0;

  const stocksValue = holdings
    .filter((h) => h.assetType === "stock")
    .reduce((s, h) => s + h.quantity * h.currentPrice, 0);
  const cryptoValue = holdings
    .filter((h) => h.assetType === "crypto")
    .reduce((s, h) => s + h.quantity * h.currentPrice, 0);

  const stocksPercent = totalValue > 0 ? (stocksValue / totalValue) * 100 : 0;
  const cryptoPercent = totalValue > 0 ? (cryptoValue / totalValue) * 100 : 0;
  const cashPercent = totalValue > 0 ? (cash / totalValue) * 100 : 100;

  const fetchMarket = useCallback(async () => {
    try {
      const res = await fetch("/api/market");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (!cancelledRef.current) setMarketData(data);
    } catch {
      if (!cancelledRef.current) {
        setMarketData({
          stocks: [
            { symbol: "AAPL", name: "Apple Inc.", price: 178.72, change: 2.34, changePercent: 1.33 },
            { symbol: "MSFT", name: "Microsoft Corp.", price: 378.91, change: 4.12, changePercent: 1.1 },
            { symbol: "NVDA", name: "NVIDIA Corp.", price: 800.5, change: 12.3, changePercent: 1.56 },
            { symbol: "TSLA", name: "Tesla Inc.", price: 340.2, change: -4.5, changePercent: -1.31 },
            { symbol: "SPY", name: "SPDR S&P 500", price: 450.1, change: 1.8, changePercent: 0.4 },
          ],
          crypto: [
            { symbol: "BTC", name: "Bitcoin", price: 68500, change24h: 1.06 },
            { symbol: "ETH", name: "Ethereum", price: 1990, change24h: 1.09 },
            { symbol: "SOL", name: "Solana", price: 180.25, change24h: 2.15 },
          ],
        });
      }
    } finally {
      if (!cancelledRef.current) setMarketLoading(false);
    }
  }, []);

  useEffect(() => {
    cancelledRef.current = false;
    fetchMarket();
    const id = setInterval(fetchMarket, MARKET_REFRESH_MS);
    return () => {
      cancelledRef.current = true;
      clearInterval(id);
    };
  }, [fetchMarket]);

  useEffect(() => {
    if (!tradingActive || !marketData) return;

    const fetchDecision = async () => {
      const holdingsForApi = holdings.map((h) => ({
        symbol: h.symbol,
        quantity: h.quantity,
        avgCost: h.avgCost,
      }));

      try {
        const res = await fetch("/api/trading-decision", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            marketData: {
              stocks: marketData.stocks.map((s) => ({
                symbol: s.symbol,
                name: s.name,
                price: s.price,
                changePercent: s.changePercent,
              })),
              crypto: marketData.crypto.map((c) => ({
                symbol: c.symbol,
                name: c.name,
                price: c.price,
                change24h: c.change24h,
              })),
            },
            holdings: holdingsForApi,
            cash,
            marketOpen,
          }),
        });

        if (!res.ok) {
          setLastDecision("API error");
          return;
        }

        const data = await res.json();

        setConsiderBuy((data.considerBuy ?? []).slice(0, 5));
        setAvoid((data.avoid ?? []).slice(0, 5));
        setRedditSentiment(data.redditSentiment ?? "");

        if (data.action === "hold") {
          setLastDecision(data.reason ?? "Hold");
          return;
        }

        setLastDecision(`${data.action} ${data.symbol} $${data.amount ?? 0}`);

        const price = marketPrices[data.symbol];
        if (!price || price <= 0) return;

        if (data.action === "buy" && data.amount >= 10 && data.amount <= cash) {
          const quantity = data.amount / price;
          setTrades((prev) => [
            ...prev,
            {
              id: `t-${Date.now()}`,
              type: "buy",
              symbol: data.symbol,
              amount: data.amount,
              quantity,
              unit: ["BTC", "ETH", "SOL"].includes(data.symbol) ? data.symbol : "shares",
              reason: (data.reason ?? "ai_decision") as TradeReason,
              timestamp: new Date(),
            },
          ]);
        }

        if (data.action === "sell") {
          const holding = holdings.find((h) => h.symbol === data.symbol);
          if (!holding) return;

          const sellAmount = Math.min(
            data.amount ?? holding.quantity * holding.currentPrice,
            holding.quantity * holding.currentPrice
          );
          const sellQty = sellAmount / price;
          if (sellQty <= 0 || sellQty > holding.quantity) return;

          setTrades((prev) => [
            ...prev,
            {
              id: `t-${Date.now()}`,
              type: "sell",
              symbol: data.symbol,
              amount: sellAmount,
              quantity: sellQty,
              unit: ["BTC", "ETH", "SOL"].includes(data.symbol) ? data.symbol : "shares",
              reason: (data.reason ?? "ai_decision") as TradeReason,
              timestamp: new Date(),
            },
          ]);
        }
      } catch {
        setLastDecision("Error");
      }
    };

    fetchDecision();
    const id = setInterval(fetchDecision, TRADING_INTERVAL_MS);
    return () => clearInterval(id);
  }, [
    tradingActive,
    marketData,
    cash,
    holdings,
    marketPrices,
    marketOpen,
  ]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-700/50 bg-slate-900/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 text-slate-400 transition hover:text-slate-200"
              >
                <span className="text-sm">← Back</span>
              </Link>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30">
                <span className="text-lg font-bold">W</span>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-100">Live AI Demo</h1>
                <p className="text-xs text-slate-400">
                  Gemini chooses trades · Real prices · Simulated only
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ${
                  marketOpen
                    ? "bg-emerald-500/20 text-emerald-400 ring-emerald-500/30"
                    : "bg-amber-500/20 text-amber-400 ring-amber-500/30"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${marketOpen ? "bg-emerald-500" : "bg-amber-500"}`}
                />
                {marketOpen ? "Market Open · Stocks + Crypto" : "Market Closed · Crypto Only"}
              </span>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTradingActive((a) => !a)}
                className={`rounded-xl px-5 py-2.5 font-medium transition ${
                  tradingActive
                    ? "border border-red-500/50 bg-red-500/20 text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/30"
                    : "border border-emerald-500/50 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/30"
                }`}
              >
                {tradingActive ? "Stop Trading" : "Start Trading"}
              </motion.button>

              <span
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  lastDecision
                    ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                    : "border-slate-700/50 bg-slate-800/50 text-slate-400"
                }`}
              >
                {lastDecision ? `Last: ${lastDecision}` : tradingActive ? "Fetching decision…" : "Ready"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <span className="rounded bg-amber-500/20 px-2.5 py-1 text-xs text-amber-400 ring-1 ring-amber-500/30">
            Simulated demo · Real prices · Not financial advice
          </span>
          <span className="text-xs text-slate-500">
            AI decides every {TRADING_INTERVAL_MS / 1000}s when trading is active · Consider / Avoid + Reddit sentiment
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <PortfolioDashboard
              cash={cash}
              invested={invested}
              totalValue={totalValue}
              unrealizedPL={unrealizedPL}
              totalReturnPercent={totalReturnPercent}
              holdings={holdings}
              stocksPercent={stocksPercent}
              cryptoPercent={cryptoPercent}
              cashPercent={cashPercent}
            />
            <TradingFeed trades={trades} />
          </div>

          <div className="space-y-6">
            {/* AI Recommendations: Consider vs Avoid */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5 shadow-xl backdrop-blur-sm"
            >
              <h2 className="mb-4 text-lg font-semibold text-slate-100">
                AI Recommendations
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="mb-2 flex items-center gap-2 text-emerald-400">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Consider buying
                    </span>
                  </div>
                  {considerBuy.length === 0 ? (
                    <p className="text-sm text-slate-500">Waiting for AI…</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {considerBuy.map((c) => (
                        <li key={c.symbol} className="text-sm">
                          <span className="font-medium text-emerald-300">{c.symbol}</span>
                          <span className="text-slate-400"> · {c.reason}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
                  <div className="mb-2 flex items-center gap-2 text-red-400">
                    <TrendingDown className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Avoid
                    </span>
                  </div>
                  {avoid.length === 0 ? (
                    <p className="text-sm text-slate-500">Waiting for AI…</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {avoid.map((a) => (
                        <li key={a.symbol} className="text-sm">
                          <span className="font-medium text-red-300">{a.symbol}</span>
                          <span className="text-slate-400"> · {a.reason}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Reddit / Sentiment Search */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5 shadow-xl backdrop-blur-sm"
            >
              <div className="mb-3 flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-amber-400" />
                <h2 className="text-lg font-semibold text-slate-100">
                  Reddit sentiment
                </h2>
              </div>
              {redditSentiment ? (
                <p className="text-sm leading-relaxed text-slate-300">
                  {redditSentiment}
                </p>
              ) : (
                <p className="text-sm text-slate-500">
                  Searching r/stocks, r/investing, r/cryptocurrency…
                </p>
              )}
            </motion.div>

            <MarketDataSection
              stocks={marketData?.stocks ?? []}
              crypto={marketData?.crypto ?? []}
              isLoading={marketLoading}
            />
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-600">
          All portfolio actions are simulated for demo purposes only. Not live trading.
        </p>
      </main>
    </div>
  );
}

function deriveHoldingsFromTrades(
  trades: Trade[],
  prices: Record<string, number>,
  names: Record<string, string>
): Holding[] {
  const positions: Record<
    string,
    { qty: number; costSum: number; assetType: "stock" | "crypto" }
  > = {};

  const crypto = ["BTC", "ETH", "SOL"];

  for (const t of trades) {
    const assetType = crypto.includes(t.symbol) ? "crypto" : "stock";
    if (!positions[t.symbol]) {
      positions[t.symbol] = { qty: 0, costSum: 0, assetType };
    }

    if (t.type === "buy" && t.quantity != null) {
      const cost = t.amount;
      positions[t.symbol].qty += t.quantity;
      positions[t.symbol].costSum += cost;
    }

    if (t.type === "sell" && t.quantity != null) {
      const currentQty = positions[t.symbol].qty;
      if (currentQty <= 0) continue;
      const sellQty = Math.min(t.quantity, currentQty);
      const pct = sellQty / currentQty;
      positions[t.symbol].costSum *= 1 - pct;
      positions[t.symbol].qty -= sellQty;
    }
  }

  const holdings: Holding[] = [];

  for (const [sym, pos] of Object.entries(positions)) {
    if (pos.qty <= 0) continue;

    const price = prices[sym] ?? 100;
    const avgCost = pos.costSum / pos.qty;

    holdings.push({
      symbol: sym,
      name: names[sym] ?? sym,
      quantity: pos.qty,
      avgCost,
      currentPrice: price,
      assetType: pos.assetType,
    });
  }

  return holdings;
}
