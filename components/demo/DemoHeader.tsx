"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { DemoPhase } from "@/lib/demo-data";

interface DemoHeaderProps {
  phase: DemoPhase;
  aiConfidence: number;
  marketSentiment: "bullish" | "neutral" | "bearish";
}

const phaseLabels: Record<DemoPhase, string> = {
  ready: "AI Agent Ready",
  scanning: "Scanning Market",
  opening: "Opening Positions",
  rebalancing: "Rebalancing",
  research: "Generating Research",
};

const phaseSteps: DemoPhase[] = [
  "ready",
  "scanning",
  "opening",
  "rebalancing",
  "research",
];

export function DemoHeader({
  phase,
  aiConfidence,
  marketSentiment,
}: DemoHeaderProps) {
  const phaseIndex = phaseSteps.indexOf(phase);

  return (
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
              <h1 className="text-lg font-semibold text-slate-100">WholeLoaf AI Agent</h1>
              <p className="text-xs text-slate-400">Autonomous portfolio management</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.span
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/30"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Autopilot Active
            </motion.span>

            <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1.5">
              <span className="text-xs text-slate-400">AI Confidence</span>
              <span className="font-semibold text-emerald-400">{aiConfidence}%</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  marketSentiment === "bullish"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : marketSentiment === "bearish"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-slate-500/20 text-slate-300"
                }`}
              >
                {marketSentiment === "bullish"
                  ? "Bullish"
                  : marketSentiment === "bearish"
                    ? "Bearish"
                    : "Neutral"}
              </span>
              <span className="text-xs text-slate-500">Sentiment</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Demo workflow
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {phaseSteps.map((p, i) => {
              const isPast = i < phaseIndex;
              const isCurrent = p === phase;
              return (
                <div key={p} className="flex items-center gap-2">
                  <span
                    className={`rounded px-2.5 py-1 text-xs font-medium ${
                      isCurrent
                        ? "bg-emerald-500/30 text-emerald-300 ring-1 ring-emerald-500/50"
                        : isPast
                          ? "bg-slate-600/50 text-slate-400"
                          : "bg-slate-800/80 text-slate-500"
                    }`}
                  >
                    {phaseLabels[p]}
                  </span>
                  {i < phaseSteps.length - 1 && (
                    <ChevronRight className="h-3 w-3 text-slate-600" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
