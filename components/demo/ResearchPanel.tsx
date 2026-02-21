"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Brain, Newspaper, TrendingUp, TrendingDown, Shield, Zap } from "lucide-react";
import type { MarketResearch } from "@/lib/demo-data";

interface ResearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
  research: MarketResearch | null;
  isLoading: boolean;
}

const sectionConfig: Array<{
  key: keyof MarketResearch;
  label: string;
  icon: typeof Brain;
  gradient: string;
}> = [
  { key: "marketSnapshot", label: "Market Snapshot", icon: Brain, gradient: "from-blue-500/20 to-slate-800" },
  { key: "newsSentiment", label: "News + Sentiment Summary", icon: Newspaper, gradient: "from-purple-500/20 to-slate-800" },
  { key: "whyBuying", label: "Why the AI is Buying", icon: TrendingUp, gradient: "from-emerald-500/20 to-slate-800" },
  { key: "whySelling", label: "Why the AI is Selling", icon: TrendingDown, gradient: "from-red-500/20 to-slate-800" },
  { key: "riskNotes", label: "Risk Notes", icon: Shield, gradient: "from-amber-500/20 to-slate-800" },
  { key: "nextActions", label: "Next Actions", icon: Zap, gradient: "from-cyan-500/20 to-slate-800" },
];

export function ResearchPanel({
  isOpen,
  onClose,
  research,
  isLoading,
}: ResearchPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-slate-700/60 bg-slate-900 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700/60 bg-slate-900/95 px-6 py-4 backdrop-blur-sm">
              <h2 className="text-lg font-semibold text-slate-100">AI Market Research</h2>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="space-y-6">
                  <div className="flex flex-col items-center justify-center py-16">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="mb-4 h-12 w-12 rounded-full border-2 border-emerald-500 border-t-transparent"
                    />
                    <p className="text-sm text-slate-400">
                      AI scanning market data, news, and sentiment…
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Generating research report</p>
                  </div>
                </div>
              ) : research ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-6"
                >
                  {sectionConfig.map(({ key, label, icon: Icon, gradient }) => {
                    const content = research[key];
                    if (typeof content !== "string") return null;
                    return (
                      <motion.div
                        key={key}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-xl border border-slate-700/50 bg-gradient-to-br ${gradient} p-4`}
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <Icon className="h-4 w-4 text-slate-400" />
                          <h3 className="text-sm font-semibold text-slate-200">{label}</h3>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-300">{content}</p>
                      </motion.div>
                    );
                  })}
                  <p className="text-right text-xs text-slate-500">
                    Generated {research.generatedAt.toLocaleTimeString()}
                  </p>
                </motion.div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-500">
                  No research available.
                </p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
