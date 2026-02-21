"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Holding } from "@/lib/demo-data";
import { INITIAL_BALANCE } from "@/lib/demo-data";

interface PortfolioDashboardProps {
  cash: number;
  invested: number;
  totalValue: number;
  unrealizedPL: number;
  totalReturnPercent: number;
  holdings: Holding[];
  stocksPercent: number;
  cryptoPercent: number;
  cashPercent: number;
}

function formatUSD(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function PortfolioDashboard({
  cash,
  invested,
  totalValue,
  unrealizedPL,
  totalReturnPercent,
  holdings,
  stocksPercent,
  cryptoPercent,
  cashPercent,
}: PortfolioDashboardProps) {
  const isUp = totalReturnPercent >= 0;
  const plUp = unrealizedPL >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-6 shadow-xl backdrop-blur-sm"
    >
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-100">Portfolio</h2>
        <span className="text-xs text-slate-500">Starting: {formatUSD(INITIAL_BALANCE)}</span>
      </div>

      <div className="mb-6">
        <motion.p
          key={totalValue}
          initial={{ scale: 1.02 }}
          animate={{ scale: 1 }}
          className="text-4xl font-bold tracking-tight text-slate-50"
        >
          {formatUSD(totalValue)}
        </motion.p>
        <div className="mt-1 flex items-center gap-3">
          <span
            className={`text-sm font-medium ${isUp ? "text-emerald-400" : "text-red-400"}`}
          >
            {isUp ? "+" : ""}{totalReturnPercent.toFixed(2)}% total return
          </span>
          <span className="text-slate-500">|</span>
          <span
            className={`text-sm ${plUp ? "text-emerald-400" : "text-red-400"}`}
          >
            {plUp ? "+" : ""}{formatUSD(unrealizedPL)} unrealized
          </span>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Cash" value={formatUSD(cash)} />
        <StatCard label="Invested" value={formatUSD(invested)} />
      </div>

      <div className="mb-6">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
          Allocation
        </p>
        <div className="flex h-3 overflow-hidden rounded-full bg-slate-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stocksPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="bg-blue-500/80"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${cryptoPercent}%` }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="bg-amber-500/80"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${cashPercent}%` }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="bg-slate-500/80"
          />
        </div>
        <div className="mt-2 flex gap-4 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Stocks {stocksPercent.toFixed(0)}%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Crypto {cryptoPercent.toFixed(0)}%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            Cash {cashPercent.toFixed(0)}%
          </span>
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
          Holdings
        </p>
        {holdings.length === 0 ? (
          <p className="rounded-lg border border-slate-700/50 bg-slate-800/30 py-8 text-center text-sm text-slate-500">
            No positions yet. AI is scanning market…
          </p>
        ) : (
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {holdings.map((h, i) => {
                const marketValue = h.quantity * h.currentPrice;
                const costBasis = h.quantity * h.avgCost;
                const pl = marketValue - costBasis;
                const plPercent = ((pl / costBasis) * 100);
                const plUp = pl >= 0;
                return (
                  <motion.div
                    key={h.symbol}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/40 px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-100">{h.symbol}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] ${
                            h.assetType === "stock"
                              ? "bg-blue-500/20 text-blue-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {h.assetType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{h.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {h.quantity} × {formatUSD(h.avgCost)} avg
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-slate-200">{formatUSD(marketValue)}</p>
                      <p className="text-xs text-slate-500">
                        @ {formatUSD(h.currentPrice)}
                      </p>
                      <p
                        className={`text-sm font-medium ${
                          plUp ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {plUp ? "+" : ""}{formatUSD(pl)} ({plUp ? "+" : ""}{plPercent.toFixed(1)}%)
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 px-4 py-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold text-slate-200">{value}</p>
    </div>
  );
}
