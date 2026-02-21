"use client";

import { motion } from "framer-motion";
import type { RiskProfile } from "@/lib/demo-data";

interface StrategyControlsProps {
  risk: RiskProfile;
  onRiskChange: (r: RiskProfile) => void;
  maxInvestment: number;
  onMaxInvestmentChange: (n: number) => void;
}

const riskOptions: { value: RiskProfile; label: string; desc: string }[] = [
  { value: "Conservative", label: "Conservative", desc: "Fewer trades · more cash · lower volatility" },
  { value: "Balanced", label: "Balanced", desc: "Moderate exposure · diversified" },
  { value: "Aggressive", label: "Aggressive", desc: "More trades · higher crypto · bigger swings" },
];

export function StrategyControls({
  risk,
  onRiskChange,
  maxInvestment,
  onMaxInvestmentChange,
}: StrategyControlsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5 shadow-xl backdrop-blur-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-slate-100">AI Strategy</h2>

      <div className="mb-5">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
          Risk preference
        </p>
        <div className="flex gap-2">
          {riskOptions.map((opt) => {
            const isActive = risk === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onRiskChange(opt.value)}
                className={`flex-1 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                  isActive
                    ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "border-slate-700/50 bg-slate-800/40 text-slate-400 hover:border-slate-600 hover:text-slate-300"
                }`}
              >
                <p className="font-medium">{opt.label}</p>
                <p className="mt-0.5 text-[10px] opacity-80">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Max investment
          </p>
          <span className="font-semibold text-slate-200">${maxInvestment}</span>
        </div>
        <input
          type="range"
          min={250}
          max={1000}
          step={250}
          value={maxInvestment}
          onChange={(e) => onMaxInvestmentChange(Number(e.target.value))}
          className="w-full cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-500">
          <span>$250</span>
          <span>$500</span>
          <span>$1000</span>
        </div>
      </div>
    </motion.div>
  );
}
