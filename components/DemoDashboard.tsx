/**
 * WholeLoaf Demo Dashboard
 *
 * High-fidelity autonomous AI investing demo experience.
 * Simulates AI agent buying/selling stocks and crypto in real time.
 */

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, MessageCircle, Zap } from "lucide-react";
import {
  DemoHeader,
  PortfolioDashboard,
  TradingFeed,
  MarketDataSection,
  ResearchPanel,
  StrategyControls,
  ToastContainer,
} from "./demo";
import {
  INITIAL_BALANCE,
  DEMO_TRADES,
  getDemoHoldings,
  DEMO_RESEARCH,
  DEMO_TOASTS,
  type DemoPhase,
  type RiskProfile,
  type MarketResearch,
  type Trade,
} from "@/lib/demo-data";

interface MarketApiResponse {
  stocks: Array<{ symbol: string; name: string; price: number; change: number; changePercent: number }>;
  crypto: Array<{ symbol: string; name: string; price: number; change24h: number }>;
}

export function DemoDashboard() {
  const [phase, setPhase] = useState<DemoPhase>("ready");
  const [tradeIndex, setTradeIndex] = useState(0);
  const [marketData, setMarketData] = useState<MarketApiResponse | null>(null);
  const [marketLoading, setMarketLoading] = useState(true);
  const [researchOpen, setResearchOpen] = useState(false);
  const [researchLoading, setResearchLoading] = useState(false);
  const [research, setResearch] = useState<MarketResearch | null>(null);
  const [risk, setRisk] = useState<RiskProfile>("Balanced");
  const [maxInvestment, setMaxInvestment] = useState(1000);
  const [toasts, setToasts] = useState<{ id: string; msg: string; type: "info" | "success" }[]>([]);

  // Fetch market data
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/market");
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        if (!cancelled) setMarketData(data);
      } catch {
        if (!cancelled) {
          setMarketData({
            stocks: [
              { symbol: "AAPL", name: "Apple Inc.", price: 178.72, change: 2.34, changePercent: 1.33 },
              { symbol: "MSFT", name: "Microsoft Corp.", price: 378.91, change: 4.12, changePercent: 1.10 },
              { symbol: "NVDA", name: "NVIDIA Corp.", price: 800.50, change: 12.30, changePercent: 1.56 },
              { symbol: "TSLA", name: "Tesla Inc.", price: 340.20, change: -4.50, changePercent: -1.31 },
              { symbol: "SPY", name: "SPDR S&P 500", price: 450.10, change: 1.80, changePercent: 0.40 },
            ],
            crypto: [
              { symbol: "BTC", name: "Bitcoin", price: 68500, change24h: 1.06 },
              { symbol: "ETH", name: "Ethereum", price: 1990, change24h: 1.09 },
              { symbol: "SOL", name: "Solana", price: 180.25, change24h: 2.15 },
            ],
          });
        }
      } finally {
        if (!cancelled) setMarketLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Build price map from market data
  const marketPrices = useMemo(() => {
    const map: Record<string, number> = {};
    if (marketData) {
      marketData.stocks.forEach((s) => { map[s.symbol] = s.price; });
      marketData.crypto.forEach((c) => { map[c.symbol] = c.price; });
    }
    return map;
  }, [marketData]);

  // Demo phase progression
  useEffect(() => {
    if (phase === "ready") {
      const t = setTimeout(() => setPhase("scanning"), 800);
      return () => clearTimeout(t);
    }
    if (phase === "scanning") {
      const t = setTimeout(() => setPhase("opening"), 1500);
      return () => clearTimeout(t);
    }
    if (phase === "opening" && tradeIndex >= 4) {
      const t = setTimeout(() => setPhase("rebalancing"), 500);
      return () => clearTimeout(t);
    }
    if (phase === "rebalancing" && tradeIndex >= 8) {
      const t = setTimeout(() => setPhase("research"), 800);
      return () => clearTimeout(t);
    }
  }, [phase, tradeIndex]);

  // Simulate trades over time
  useEffect(() => {
    if (phase !== "opening" && phase !== "rebalancing") return;
    if (tradeIndex >= DEMO_TRADES.length) return;

    const interval = setInterval(() => {
      setTradeIndex((i) => {
        const next = i + 1;
        if (next <= DEMO_TRADES.length) return next;
        return i;
      });
    }, 2200);

    return () => clearInterval(interval);
  }, [phase, tradeIndex]);

  // Show toasts at intervals
  useEffect(() => {
    const schedule = [
      { delay: 5000, toast: DEMO_TOASTS[0] },
      { delay: 12000, toast: DEMO_TOASTS[1] },
      { delay: 20000, toast: DEMO_TOASTS[2] },
      { delay: 28000, toast: DEMO_TOASTS[3] },
    ];
    const timers = schedule.map(({ delay, toast }) =>
      setTimeout(() => {
        setToasts((prev) => {
          if (prev.some((t) => t.id === toast.id)) return prev;
          return [...prev, toast];
        });
      }, delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const showResearch = useCallback(() => {
    setResearchOpen(true);
    setResearchLoading(true);
    setResearch(null);
    setTimeout(() => {
      const idx = Math.floor(Math.random() * DEMO_RESEARCH.length);
      setResearch({
        ...DEMO_RESEARCH[idx],
        generatedAt: new Date(),
      });
      setResearchLoading(false);
    }, 1800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const visibleTrades = useMemo(() => DEMO_TRADES.slice(0, tradeIndex), [tradeIndex]);
  const holdings = useMemo(() => getDemoHoldings(marketPrices, tradeIndex), [marketPrices, tradeIndex]);

  const invested = useMemo(() => {
    return holdings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);
  }, [holdings]);

  const costBasis = useMemo(() => {
    return holdings.reduce((sum, h) => sum + h.quantity * h.avgCost, 0);
  }, [holdings]);

  const unrealizedPL = invested - costBasis;

  const cash = useMemo(() => {
    let c = INITIAL_BALANCE;
    visibleTrades.forEach((t) => {
      if (t.type === "buy") c -= t.amount;
      else c += t.amount;
    });
    return Math.max(0, c);
  }, [visibleTrades]);

  const totalValue = cash + invested;
  const totalReturnPercent = ((totalValue - INITIAL_BALANCE) / INITIAL_BALANCE) * 100;

  const stocksValue = holdings
    .filter((h) => h.assetType === "stock")
    .reduce((s, h) => s + h.quantity * h.currentPrice, 0);
  const cryptoValue = holdings
    .filter((h) => h.assetType === "crypto")
    .reduce((s, h) => s + h.quantity * h.currentPrice, 0);

  const stocksPercent = totalValue > 0 ? (stocksValue / totalValue) * 100 : 0;
  const cryptoPercent = totalValue > 0 ? (cryptoValue / totalValue) * 100 : 0;
  const cashPercent = totalValue > 0 ? (cash / totalValue) * 100 : 100;

  const aiConfidence = risk === "Conservative" ? 72 : risk === "Aggressive" ? 85 : 78;
  const marketSentiment = "bullish" as const;

  const stocksForMarket = marketData?.stocks ?? [];
  const cryptoForMarket = marketData?.crypto ?? [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <DemoHeader phase={phase} aiConfidence={aiConfidence} marketSentiment={marketSentiment} />

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <span className="rounded bg-amber-500/20 px-2.5 py-1 text-xs text-amber-400 ring-1 ring-amber-500/30">
            Simulated demo · Not financial advice
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/live-ai-demo">
              <motion.span
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/50 bg-violet-500/20 px-5 py-2.5 font-medium text-violet-300 ring-1 ring-violet-500/30 transition hover:bg-violet-500/30"
              >
                <Zap className="h-4 w-4" />
                Live AI Demo
              </motion.span>
            </Link>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={showResearch}
              className="flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/20 px-5 py-2.5 font-medium text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/30"
            >
              Show Market Research
            </motion.button>
          </div>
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
            <TradingFeed trades={visibleTrades} />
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
                  <ul className="space-y-1.5">
                    {[
                      { symbol: "NVDA", reason: "momentum" },
                      { symbol: "ETH", reason: "technical breakout" },
                      { symbol: "MSFT", reason: "earnings trend" },
                    ].map((c) => (
                      <li key={c.symbol} className="text-sm">
                        <span className="font-medium text-emerald-300">{c.symbol}</span>
                        <span className="text-slate-400"> · {c.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
                  <div className="mb-2 flex items-center gap-2 text-red-400">
                    <TrendingDown className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Avoid
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {[
                      { symbol: "TSLA", reason: "volatility" },
                      { symbol: "SOL", reason: "risk" },
                    ].map((a) => (
                      <li key={a.symbol} className="text-sm">
                        <span className="font-medium text-red-300">{a.symbol}</span>
                        <span className="text-slate-400"> · {a.reason}</span>
                      </li>
                    ))}
                  </ul>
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
              <p className="text-sm leading-relaxed text-slate-300">
                r/stocks and r/investing are bullish on NVDA and big tech. r/cryptocurrency
                sees ETH as the safer play; SOL sentiment mixed due to volatility.
                &quot;DCA into MSFT and NVDA&quot; getting upvotes.
              </p>
            </motion.div>

            <MarketDataSection
              stocks={stocksForMarket}
              crypto={cryptoForMarket}
              isLoading={marketLoading}
            />
            <StrategyControls
              risk={risk}
              onRiskChange={setRisk}
              maxInvestment={maxInvestment}
              onMaxInvestmentChange={setMaxInvestment}
            />
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-600">
          All portfolio actions are simulated for demo purposes only. Not live trading.
        </p>
      </main>

      <ResearchPanel
        isOpen={researchOpen}
        onClose={() => setResearchOpen(false)}
        research={research}
        isLoading={researchLoading}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
