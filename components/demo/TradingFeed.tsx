"use client";

import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { Trade } from "@/lib/demo-data";
import { TRADE_REASON_LABELS } from "@/lib/demo-data";

interface TradingFeedProps {
  trades: Trade[];
  maxVisible?: number;
}

function formatTime(d: Date): string {
  const now = new Date();
  const diff = (now.getTime() - d.getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function reasonColor(reason: string): string {
  const m: Record<string, string> = {
    momentum: "bg-emerald-500/20 text-emerald-300 ring-emerald-500/30",
    earnings_trend: "bg-blue-500/20 text-blue-300 ring-blue-500/30",
    volatility_spike: "bg-amber-500/20 text-amber-300 ring-amber-500/30",
    sentiment_shift: "bg-purple-500/20 text-purple-300 ring-purple-500/30",
    technical_breakout: "bg-cyan-500/20 text-cyan-300 ring-cyan-500/30",
    volume_spike: "bg-orange-500/20 text-orange-300 ring-orange-500/30",
    news_catalyst: "bg-pink-500/20 text-pink-300 ring-pink-500/30",
    rebalance: "bg-slate-500/20 text-slate-300 ring-slate-500/30",
    risk_management: "bg-rose-500/20 text-rose-300 ring-rose-500/30",
  };
  return m[reason] ?? "bg-slate-500/20 text-slate-300 ring-slate-500/30";
}

export function TradingFeed({ trades, maxVisible = 8 }: TradingFeedProps) {
  const visible = trades.slice(-maxVisible).reverse();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5 shadow-xl backdrop-blur-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-100">Live Activity</h2>
        <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/30">
          {trades.length} trades
        </span>
      </div>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {visible.map((t, i) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, x: -20, height: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-4 rounded-lg border border-slate-700/50 bg-slate-800/40 px-4 py-3"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  t.type === "buy"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-red-500/20 text-red-400"
                }`}
              >
                {t.type === "buy" ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-100">
                  {t.type === "buy" ? "Bought" : "Sold"}{" "}
                  {t.quantity != null && t.unit
                    ? `${t.quantity} ${t.unit}`
                    : ""}{" "}
                  <span className="text-slate-300">{t.symbol}</span>
                </p>
                <p className="text-sm text-slate-400">
                  {t.type === "buy" ? "+" : ""}${Math.abs(t.amount).toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-slate-500">{formatTime(t.timestamp)}</p>
              </div>
              <span
                className={`shrink-0 rounded px-2 py-1 text-[10px] font-medium ring-1 ${reasonColor(t.reason)}`}
              >
                {TRADE_REASON_LABELS[t.reason]}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {trades.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">
          Waiting for AI to execute trades…
        </p>
      )}
    </motion.div>
  );
}
