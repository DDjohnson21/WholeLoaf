/**
 * Portfolio Card
 *
 * Displays demo seed portfolio: $25k, 45% ETFs, 25% large-cap, 15% crypto, 15% cash.
 * Shows allocation pie chart (via bar representation) and risk badge.
 * For demo/pitch only—simulated, not live trading.
 */

"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { DEMO_PORTFOLIO } from "@/lib/mock-data";

export function PortfolioCard() {
  const data = DEMO_PORTFOLIO.allocation.map((a) => ({
    name: a.asset,
    value: a.value,
    percent: `${a.percent}%`,
  }));

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">Demo Portfolio</h2>
        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400 ring-1 ring-emerald-500/30">
          Simulated
        </span>
      </div>
      <div className="mb-2 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-slate-100">
          ${DEMO_PORTFOLIO.totalValue.toLocaleString()}
        </span>
        <span className="text-xs text-slate-400">total value</span>
      </div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs text-slate-500">Risk profile:</span>
        <span className="rounded bg-slate-700/80 px-2 py-0.5 text-xs text-slate-300">
          {DEMO_PORTFOLIO.riskProfile}
        </span>
      </div>
      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={80} tick={{ fill: "#94a3b8", fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "8px",
              }}
              formatter={(value?: number) => [`$${(value ?? 0).toLocaleString()}`, ""]}
              labelStyle={{ color: "#e2e8f0" }}
            />
            <Bar dataKey="value" fill="#22c55e" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-[10px] text-slate-500">
        Demo data for educational purposes. Not financial advice.
      </p>
    </div>
  );
}
