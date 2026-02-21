/**
 * WholeLoaf AI Agent Header / Status Area
 *
 * Displays the agent branding and live status badge (online, syncing, etc).
 * Gives a premium fintech-terminal feel.
 */

"use client";

import { useEffect, useState } from "react";

type Status = "online" | "syncing" | "offline";

export function AgentHeader() {
  const [status, setStatus] = useState<Status>("online");

  // Demo: simulate syncing on mount, then online
  useEffect(() => {
    setStatus("syncing");
    const t = setTimeout(() => setStatus("online"), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30">
            <span className="text-lg font-bold">W</span>
          </div>
          <div>
            <h1 className="font-semibold text-slate-100">WholeLoaf AI Agent</h1>
            <p className="text-xs text-slate-400">Financial education & market insight</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
              status === "online"
                ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30"
                : status === "syncing"
                  ? "bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/30"
                  : "bg-slate-500/20 text-slate-400 ring-1 ring-slate-500/30"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                status === "online"
                  ? "bg-emerald-400"
                  : status === "syncing"
                    ? "animate-pulse bg-amber-400"
                    : "bg-slate-500"
              }`}
            />
            {status === "online"
              ? "Online"
              : status === "syncing"
                ? "Syncing"
                : "Offline"}
          </span>
        </div>
      </div>
    </header>
  );
}
