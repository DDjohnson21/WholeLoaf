"use client";

import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface StockRow {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  source?: string;
}

interface CryptoRow {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  source?: string;
}

interface MarketDataSectionProps {
  stocks: StockRow[];
  crypto: CryptoRow[];
  topMovers?: { symbol: string; change: number; label: string }[];
  isLoading?: boolean;
}

function formatPrice(n: number): string {
  if (n >= 1000) return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  return `$${n.toFixed(2)}`;
}

function Sparkline({ data, id }: { data: number[]; id: string }) {
  const chartData = data.map((v, i) => ({ v, i }));

  return (
    <div className="h-8 w-20">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={`url(#spark-${id})`}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <defs>
            <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function generateSparkline(changePercent: number): number[] {
  const base = 100;
  const variance = Math.abs(changePercent) * 0.5 || 1;
  return [
    base,
    base + variance * 0.3,
    base - 0.2,
    base + variance,
    base,
    base + variance * 1.2,
    base + changePercent,
  ];
}

export function MarketDataSection({
  stocks,
  crypto,
  topMovers = [],
  isLoading = false,
}: MarketDataSectionProps) {
  const defaultMovers = [
    { symbol: "NVDA", change: 1.56, label: "AI rally" },
    { symbol: "SOL", change: 2.15, label: "Volume surge" },
    { symbol: "TSLA", change: -1.31, label: "Volatility" },
  ];
  const movers = topMovers.length > 0 ? topMovers : defaultMovers;

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold text-slate-100">Market Data</h2>
        <div className="mt-4 flex h-40 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-6 shadow-xl backdrop-blur-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-slate-100">Market Pulse</h2>

      <div className="mb-6 rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
          Top movers
        </p>
        <div className="flex flex-wrap gap-3">
          {movers.map((m) => (
            <span
              key={m.symbol}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                m.change >= 0
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-red-500/20 text-red-300"
              }`}
            >
              {m.symbol} {m.change >= 0 ? "+" : ""}{m.change.toFixed(2)}% · {m.label}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Stocks
          </p>
          <div className="space-y-2">
            {stocks.map((s) => {
              const up = s.changePercent >= 0;
              return (
                <div
                  key={s.symbol}
                  className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/40 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-100">{s.symbol}</p>
                    <p className="text-xs text-slate-500">{s.name}</p>
                  </div>
                  <Sparkline data={generateSparkline(s.changePercent)} id={`s-${s.symbol}`} />
                  <div className="text-right">
                    <p className="font-medium text-slate-200">{formatPrice(s.price)}</p>
                    <p
                      className={`text-sm font-medium ${
                        up ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {up ? "+" : ""}{s.changePercent.toFixed(2)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Crypto
          </p>
          <div className="space-y-2">
            {crypto.map((c) => {
              const up = c.change24h >= 0;
              return (
                <div
                  key={c.symbol}
                  className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/40 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-100">{c.symbol}</p>
                    <p className="text-xs text-slate-500">{c.name}</p>
                  </div>
                  <Sparkline data={generateSparkline(c.change24h)} id={`c-${c.symbol}`} />
                  <div className="text-right">
                    <p className="font-medium text-slate-200">{formatPrice(c.price)}</p>
                    <p
                      className={`text-sm font-medium ${
                        up ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {up ? "+" : ""}{c.change24h.toFixed(2)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
