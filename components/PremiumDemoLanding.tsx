"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CandlestickChart,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Gauge,
  Globe,
  LineChart as LineIcon,
  LockKeyhole,
  Newspaper,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  WalletCards,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ─────────────────────────── Types ─────────────────────────── */

type TradeEvent = {
  id: string;
  time: string;
  asset: string;
  market: "Stock" | "Crypto";
  side: "BUY" | "SELL";
  amount: number;
  impact: number;
  confidence: number;
  reason: string;
};

type ResearchItem = {
  headline: string;
  source: string;
  sentiment: "Bullish" | "Neutral" | "Cautious";
  summary: string;
  confidence: number;
};

/* ─────────────────────────── Static data ───────────────────── */

const TRADE_STREAM: TradeEvent[] = [
  { id: "t-01", time: "09:32", asset: "MSFT", market: "Stock", side: "BUY", amount: 180, impact: 16.2, confidence: 91, reason: "Earnings momentum + strong AI infrastructure demand." },
  { id: "t-02", time: "09:46", asset: "BTC",  market: "Crypto", side: "BUY", amount: 140, impact: 12.7, confidence: 88, reason: "Trend continuation confirmed across volume and futures basis." },
  { id: "t-03", time: "10:05", asset: "AAPL", market: "Stock", side: "BUY", amount: 120, impact: 8.5,  confidence: 84, reason: "Risk-adjusted mean reversion entry after oversold signal." },
  { id: "t-04", time: "10:17", asset: "SOL",  market: "Crypto", side: "SELL", amount: 95, impact: -6.4, confidence: 79, reason: "Volatility spike breached intraday risk guardrails." },
  { id: "t-05", time: "10:39", asset: "NVDA", market: "Stock", side: "BUY", amount: 170, impact: 19.3, confidence: 94, reason: "Breakout + positive options flow with healthy market breadth." },
  { id: "t-06", time: "11:08", asset: "ETH",  market: "Crypto", side: "BUY", amount: 120, impact: 9.8,  confidence: 85, reason: "Improving network activity and stable funding rate profile." },
  { id: "t-07", time: "11:34", asset: "TSLA", market: "Stock", side: "SELL", amount: 75,  impact: 5.6,  confidence: 83, reason: "Locking gains as short-term sentiment cooled." },
  { id: "t-08", time: "11:58", asset: "BTC",  market: "Crypto", side: "SELL", amount: 110, impact: 7.1,  confidence: 86, reason: "Partial take-profit after target band reached." },
];

const DECISION_FACTORS = [
  { key: "Market Movement",  baseScore: 82, detail: "Cross-asset momentum mapping" },
  { key: "News Sentiment",   baseScore: 76, detail: "LLM-scored macro + company signals" },
  { key: "Risk Profile",     baseScore: 88, detail: "Limits, drawdown & exposure caps" },
  { key: "Volatility",       baseScore: 69, detail: "Real-time regime detection" },
  { key: "Trend Detection",  baseScore: 91, detail: "Multi-timeframe model consensus" },
];

const RESEARCH_FEED: ResearchItem[] = [
  { headline: "Mega-cap earnings resilience supports AI hardware demand", source: "Bloomberg + SEC Filings", sentiment: "Bullish", summary: "Revenue guidance remains firm while capex signals continued demand for compute-heavy platforms.", confidence: 93 },
  { headline: "Crypto derivatives skew normalizes as liquidity deepens", source: "CoinDesk + Kaiko", sentiment: "Neutral", summary: "Risk premium declined with tighter spreads, indicating healthier order books and fewer panic prints.", confidence: 87 },
  { headline: "Treasury yields stabilize, easing pressure on growth assets", source: "Reuters + FRED", sentiment: "Bullish", summary: "Rate volatility cooled this session, improving conditions for high-duration technology positions.", confidence: 90 },
  { headline: "Social chatter spikes around speculative small caps", source: "Reddit + X sentiment stream", sentiment: "Cautious", summary: "Narrative intensity rose faster than fundamentals, triggering stricter filters on position sizing.", confidence: 82 },
];

const ALLOCATION_SERIES = [
  { label: "Mon", stocks: 58, crypto: 32, cash: 10 },
  { label: "Tue", stocks: 56, crypto: 34, cash: 10 },
  { label: "Wed", stocks: 61, crypto: 29, cash: 10 },
  { label: "Thu", stocks: 63, crypto: 27, cash: 10 },
  { label: "Fri", stocks: 60, crypto: 30, cash: 10 },
];

const TRUST_SOURCES = ["IEX Cloud", "Polygon", "Coinbase", "CoinGecko", "Reuters", "Bloomberg", "SEC Filings", "FRED", "Kaiko", "Finnhub"];

const TICKER_ITEMS = [
  { symbol: "AAPL",  price: "$178.72", change: +1.33 },
  { symbol: "MSFT",  price: "$378.91", change: +1.10 },
  { symbol: "NVDA",  price: "$800.50", change: +1.56 },
  { symbol: "TSLA",  price: "$340.20", change: -1.31 },
  { symbol: "SPY",   price: "$450.10", change: +0.40 },
  { symbol: "BTC",   price: "$68,500", change: +1.06 },
  { symbol: "ETH",   price: "$1,990",  change: +1.09 },
  { symbol: "SOL",   price: "$180.25", change: +2.15 },
  { symbol: "QQQ",   price: "$384.60", change: +0.88 },
  { symbol: "AMZN",  price: "$186.40", change: +0.65 },
];

const HOW_IT_WORKS = [
  { icon: Search,       step: "01", title: "Continuous Research", desc: "AI scans 1,200+ sources every 90 seconds — earnings, news, on-chain data, and macro signals." },
  { icon: BrainCircuit, step: "02", title: "Intelligent Decisions", desc: "A five-factor scoring pipeline evaluates every position for momentum, sentiment, risk, and trend." },
  { icon: Zap,          step: "03", title: "Automated Execution", desc: "Disciplined trades execute within your defined limits. No emotion. No delays. Full audit trail." },
];

/* ─────────────────────────── Formatters ────────────────────── */

const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const fmt  = (v: number) => USD.format(v);
const fmtTooltip = (v: number | string | undefined) => (typeof v === "number" ? fmt(v) : typeof v === "string" ? v : "-");

/* ─────────────────────────── Utility ───────────────────────── */

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ─────────────────────────── Sub-components ────────────────── */

function LiveDot({ size = "sm" }: { size?: "sm" | "md" }) {
  const s = size === "md" ? "h-2.5 w-2.5" : "h-2 w-2";
  return (
    <span className="relative flex shrink-0">
      <span className={cx("absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70")} />
      <span className={cx("relative inline-flex rounded-full bg-emerald-400", s)} />
    </span>
  );
}

function SectionDivider({ label }: { label?: string }) {
  return (
    <div className="relative flex items-center gap-4 py-2">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
      {label && (
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-0.5 text-[10px] font-medium uppercase tracking-widest text-emerald-400/70">
          {label}
        </span>
      )}
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
    </div>
  );
}

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl"
    >
      <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/[0.08] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
        <Sparkles className="h-3.5 w-3.5" />
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl">{title}</h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">{subtitle}</p>
    </motion.div>
  );
}

function Surface({
  className,
  children,
  glow = false,
  topBorder = false,
}: {
  className?: string;
  children: React.ReactNode;
  glow?: boolean;
  topBorder?: boolean;
}) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.055] to-white/[0.01] backdrop-blur-xl",
        glow
          ? "shadow-[0_0_0_1px_rgba(34,197,94,0.2),0_24px_80px_rgba(0,0,0,0.55),0_0_35px_rgba(34,197,94,0.07)]"
          : "shadow-[0_16px_64px_rgba(0,0,0,0.5)]",
        className
      )}
    >
      {topBorder && (
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,197,94,0.08),transparent_55%)]" />
      <div className="relative p-5 md:p-6">{children}</div>
    </div>
  );
}

function CTAButton({ href, label, variant = "primary", onClick }: { href?: string; label: string; variant?: "primary" | "secondary"; onClick?: () => void }) {
  const shared = "group inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 md:px-6 md:py-3.5 md:text-base";
  const styles =
    variant === "primary"
      ? "bg-emerald-400 text-slate-950 shadow-[0_0_0_1px_rgba(74,222,128,0.5),0_0_30px_rgba(74,222,128,0.35)] hover:bg-emerald-300 hover:-translate-y-0.5 active:translate-y-0"
      : "border border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-400/[0.16] hover:-translate-y-0.5 active:translate-y-0";

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cx(shared, styles)}>
        {label}
        <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      </button>
    );
  }
  return (
    <a href={href} className={cx(shared, styles)}>
      {label}
      <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
    </a>
  );
}

function SentimentBadge({ sentiment }: { sentiment: ResearchItem["sentiment"] }) {
  const styles = {
    Bullish:  "border-emerald-400/35 bg-emerald-400/[0.12] text-emerald-200",
    Neutral:  "border-slate-400/35  bg-slate-400/[0.12]  text-slate-300",
    Cautious: "border-amber-400/35  bg-amber-400/[0.12]  text-amber-200",
  }[sentiment];
  return (
    <span className={cx("rounded-full border px-2.5 py-0.5 text-xs font-semibold", styles)}>
      {sentiment}
    </span>
  );
}

/* ─────────────────────────── Main Component ────────────────── */

export function PremiumDemoLanding() {
  const [mounted,          setMounted]          = useState(false);
  const [tradeCursor,      setTradeCursor]      = useState(3);
  const [researchIndex,    setResearchIndex]    = useState(0);
  const [researchVisible,  setResearchVisible]  = useState(false);
  const [researchTime,     setResearchTime]     = useState("");
  const [riskTolerance,    setRiskTolerance]    = useState(58);
  const [maxInvestment,    setMaxInvestment]    = useState(1400);
  const [dailyTradeLimit,  setDailyTradeLimit]  = useState(8);
  const [cryptoAllocation, setCryptoAllocation] = useState(35);
  const [capitalProtection, setCapitalProtection] = useState(true);
  const [newsGuardrail,    setNewsGuardrail]    = useState(true);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTradeCursor((c) => (c >= TRADE_STREAM.length ? 3 : c + 1));
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const liveTrades = useMemo(
    () => TRADE_STREAM.slice(Math.max(tradeCursor - 5, 0), tradeCursor).reverse(),
    [tradeCursor]
  );

  const chartPoints = useMemo(() => {
    const pts = [{ label: "Start", value: 1000 }];
    let rolling = 1000;
    for (let i = 0; i < tradeCursor; i++) {
      rolling += TRADE_STREAM[i].impact;
      pts.push({ label: TRADE_STREAM[i].time, value: Number(rolling.toFixed(2)) });
    }
    return pts;
  }, [tradeCursor]);

  const portfolioValue      = chartPoints[chartPoints.length - 1]?.value ?? 1000;
  const totalReturnPercent  = ((portfolioValue - 1000) / 1000) * 100;
  const totalReturnAbs      = portfolioValue - 1000;
  const isPositive          = totalReturnPercent >= 0;

  const aiConfidence = Math.min(98, Math.max(72,
    Math.round(84 + (riskTolerance - 50) * 0.15 + (capitalProtection ? 2 : -3))
  ));

  const decisionScores = DECISION_FACTORS.map((f) => {
    const score =
      f.key === "Risk Profile"
        ? Math.max(55, Math.min(98, f.baseScore + Math.round((70 - riskTolerance) * 0.2)))
        : f.key === "Volatility"
          ? Math.max(45, Math.min(95, f.baseScore - Math.round(cryptoAllocation * 0.18)))
          : f.baseScore;
    return { ...f, score };
  });

  const researchItem = RESEARCH_FEED[researchIndex];

  const strategySummary = `${riskTolerance > 66 ? "Growth-tilted" : riskTolerance > 45 ? "Balanced" : "Capital-preservation"} profile — ${cryptoAllocation}% crypto cap, ${dailyTradeLimit} max daily trades, ${fmt(maxInvestment)} per-order cap.`;

  /* ── Render ─────────────────────────────────────────────── */

  return (
    <main className="relative overflow-x-hidden bg-[#030704] text-slate-100">

      {/* ── Ambient atmosphere ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="animate-float-slow absolute left-1/2 top-[-18%] h-[650px] w-[650px] -translate-x-1/2 rounded-full bg-emerald-500/[0.09] blur-[110px]" />
        <div className="animate-float-slow absolute right-[-12%] top-[28%] h-[420px] w-[420px] rounded-full bg-emerald-400/[0.06] blur-[90px]" style={{ animationDelay: "-5s" }} />
        <div className="animate-float-slow absolute left-[-10%] top-[62%] h-[360px] w-[360px] rounded-full bg-emerald-500/[0.05] blur-[80px]" style={{ animationDelay: "-10s" }} />
      </div>
      <div className="pointer-events-none fixed inset-0 dot-grid opacity-[0.35]" aria-hidden />

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#030704]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 md:px-8">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-400/[0.1] transition-all group-hover:border-emerald-400/70 group-hover:bg-emerald-400/[0.18]">
              <div className="h-3 w-3 rounded-sm bg-emerald-400 group-hover:bg-emerald-300 transition-colors" />
            </div>
            <span className="text-sm font-bold tracking-[0.28em] text-emerald-100">WHOLELOAF</span>
          </a>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            {[
              ["Simulation", "#portfolio"],
              ["AI Engine",  "#engine"],
              ["Insights",   "#insights"],
              ["Trust",      "#trust"],
            ].map(([label, href]) => (
              <a key={label} href={href} className="transition-colors hover:text-emerald-300">{label}</a>
            ))}
          </nav>

          <CTAButton href="#final-cta" label="Request Access" variant="secondary" />
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative mx-auto w-full max-w-6xl px-5 pb-24 pt-20 md:px-8 md:pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">

          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Live badge */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/30 bg-emerald-400/[0.07] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200">
              <LiveDot />
              Autonomous Wealth Intelligence
            </div>

            {/* Headline */}
            <h1 className="mt-7 text-5xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[4.25rem]">
              Your AI Financial<br />
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-green-300 bg-clip-text text-transparent">
                Manager, 24/7.
              </span>
            </h1>

            {/* Subheadline */}
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-400">
              WholeLoaf continuously researches stocks and crypto, executes disciplined
              trades, and enforces your risk rules—all in real time, all on autopilot.
            </p>

            {/* CTAs */}
            <div className="mt-9 flex flex-wrap gap-3">
              <CTAButton href="#portfolio" label="Start Demo" />
              <CTAButton href="#engine"    label="View AI Activity" variant="secondary" />
            </div>

            {/* Stats row */}
            <div className="mt-10 grid grid-cols-3 gap-3">
              {[
                { label: "Sources Tracked", value: "1,200+" },
                { label: "AI Confidence",   value: `${aiConfidence}%` },
                { label: "Response Time",   value: "420ms" },
              ].map((stat) => (
                <Surface key={stat.label} topBorder>
                  <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">{stat.label}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-white">{stat.value}</p>
                </Surface>
              ))}
            </div>
          </motion.div>

          {/* Right: live portfolio panel */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            <Surface glow topBorder className="overflow-visible">
              {/* Panel header */}
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Live Portfolio</p>
                  <p className="mt-2 font-mono text-4xl font-bold text-white">{fmt(portfolioValue)}</p>
                  <p className={cx("mt-1 flex items-center gap-1.5 text-sm font-semibold", isPositive ? "text-emerald-400" : "text-red-400")}>
                    <TrendingUp className="h-3.5 w-3.5" />
                    {isPositive ? "+" : ""}{totalReturnPercent.toFixed(2)}% today
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/[0.1] px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  <LiveDot size="sm" /> AI Live
                </div>
              </div>

              {/* Chart */}
              <div className="h-52">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartPoints}>
                      <defs>
                        <linearGradient id="heroGrowth" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#4ade80" stopOpacity={0.42} />
                          <stop offset="95%" stopColor="#4ade80" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => `$${v}`} />
                      <Tooltip
                        cursor={{ stroke: "rgba(74,222,128,0.4)", strokeWidth: 1 }}
                        contentStyle={{ background: "#0c1a10", border: "1px solid rgba(74,222,128,0.3)", borderRadius: "10px", color: "#e2e8f0", fontSize: "12px" }}
                        formatter={fmtTooltip}
                      />
                      <Area type="monotone" dataKey="value" stroke="#4ade80" strokeWidth={2.2} fill="url(#heroGrowth)" dot={false} activeDot={{ r: 4, fill: "#4ade80", stroke: "#030704", strokeWidth: 2 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full rounded-xl border border-white/[0.06] bg-black/20" />
                )}
              </div>

              {/* Live trades mini-feed */}
              <div className="mt-5 space-y-2">
                {liveTrades.slice(0, 3).map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/30 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-semibold text-white">
                        <span className={cx("rounded px-1.5 py-0.5 text-[10px] font-bold", trade.side === "BUY" ? "bg-emerald-400/20 text-emerald-300" : "bg-amber-400/20 text-amber-300")}>
                          {trade.side}
                        </span>
                        {trade.asset}
                        <span className="text-xs font-normal text-slate-500">{trade.time}</span>
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">{trade.reason}</p>
                    </div>
                    <div className="ml-4 shrink-0 text-right">
                      <p className="text-sm font-semibold text-slate-200">{fmt(trade.amount)}</p>
                      <p className={cx("text-xs font-bold", trade.impact >= 0 ? "text-emerald-400" : "text-red-400")}>
                        {trade.impact >= 0 ? "+" : ""}{trade.impact.toFixed(1)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Surface>
          </motion.div>
        </div>
      </section>

      {/* ── Market Ticker Strip ── */}
      <div className="border-y border-emerald-500/[0.12] bg-emerald-500/[0.03] py-3 overflow-hidden">
        <div className="flex animate-ticker whitespace-nowrap">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="mx-7 inline-flex items-center gap-2.5 text-xs">
              <span className="font-semibold tracking-wide text-slate-400">{item.symbol}</span>
              <span className="font-mono font-semibold text-white">{item.price}</span>
              <span className={cx("font-semibold", item.change >= 0 ? "text-emerald-400" : "text-red-400")}>
                {item.change >= 0 ? "▲" : "▼"} {Math.abs(item.change).toFixed(2)}%
              </span>
              <span className="text-slate-700">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── How It Works ── */}
      <section className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <div className="mb-12 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/[0.07] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
            <Zap className="h-3.5 w-3.5" />
            How It Works
          </p>
          <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">Three steps. Zero manual effort.</h2>
        </div>
        <div className="relative grid gap-6 md:grid-cols-3">
          {/* connector lines (desktop only) */}
          <div className="pointer-events-none absolute left-[33.3%] top-10 hidden h-px w-[33.3%] -translate-y-1/2 border-t border-dashed border-emerald-500/20 md:block" />
          <div className="pointer-events-none absolute left-[66.6%] top-10 hidden h-px w-[33.3%] -translate-y-1/2 border-t border-dashed border-emerald-500/20 md:block" />

          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
            >
              <Surface topBorder className="h-full text-center">
                <div className="relative mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/[0.08]">
                  <step.icon className="h-5 w-5 text-emerald-400" />
                  <span className="absolute -right-1 -top-1 rounded-full bg-[#030704] px-1.5 py-0.5 text-[9px] font-bold text-emerald-500">{step.step}</span>
                </div>
                <h3 className="text-base font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.desc}</p>
              </Surface>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Portfolio Simulation ── */}
      <section id="portfolio" className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <SectionDivider label="Portfolio Simulation" />
        <div className="mt-10">
          <SectionHeader
            eyebrow="Live Portfolio Simulation"
            title="AI trading a demo account from $1,000 in real time."
            subtitle="This simulation streams buys and sells across stocks and crypto, shows the confidence score behind every decision, and continuously marks portfolio value to market."
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.45fr_1fr]">
          {/* Chart panel */}
          <Surface topBorder>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Portfolio Value</p>
                <p className="mt-1.5 font-mono text-4xl font-bold text-white">{fmt(portfolioValue)}</p>
                <p className={cx("mt-1 flex items-center gap-1.5 text-sm font-semibold", isPositive ? "text-emerald-400" : "text-red-400")}>
                  <TrendingUp className="h-3.5 w-3.5" />
                  {isPositive ? "+" : ""}{totalReturnPercent.toFixed(2)}%
                  <span className="font-normal text-slate-500 ml-1">from initial capital</span>
                </p>
              </div>
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-2.5">
                <p className="text-[10px] uppercase tracking-widest text-emerald-400/70">Starting Balance</p>
                <p className="mt-1 font-mono text-xl font-bold text-white">$1,000.00</p>
              </div>
            </div>

            <div className="h-64">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartPoints}>
                    <defs>
                      <linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} width={64} domain={["dataMin - 12", "dataMax + 12"]} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={fmtTooltip}
                      contentStyle={{ background: "#0c1a10", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "10px", color: "#e2e8f0", fontSize: "12px" }}
                    />
                    <Area type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2.2} fill="url(#portfolioFill)" dot={false} activeDot={{ r: 4, fill: "#22c55e", stroke: "#030704", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full rounded-xl border border-white/[0.06] bg-black/20" />
              )}
            </div>

            {/* Quick metrics */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Gain / Loss",    value: `${isPositive ? "+" : ""}${fmt(totalReturnAbs)}`, tone: isPositive ? "text-emerald-400" : "text-red-400" },
                { label: "Trades Exec.",   value: `${tradeCursor}`, tone: "text-white" },
                { label: "Win Rate",       value: "71%",            tone: "text-white" },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2.5 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-slate-600">{m.label}</p>
                  <p className={cx("mt-1.5 font-mono text-lg font-bold", m.tone)}>{m.value}</p>
                </div>
              ))}
            </div>
          </Surface>

          {/* Transaction feed */}
          <Surface>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Transaction Feed</h3>
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/[0.08] px-3 py-1 text-xs font-semibold text-emerald-300">
                <LiveDot /> {liveTrades.length} active
              </span>
            </div>
            <div className="space-y-2.5">
              <AnimatePresence mode="popLayout">
                {liveTrades.map((trade) => (
                  <motion.div
                    key={trade.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cx("rounded px-1.5 py-0.5 text-[10px] font-bold", trade.side === "BUY" ? "bg-emerald-400/20 text-emerald-300" : "bg-amber-400/20 text-amber-300")}>
                          {trade.side}
                        </span>
                        <p className="font-semibold text-white">{trade.asset}</p>
                        <span className="text-xs text-slate-600">{trade.market}</span>
                      </div>
                      <p className={cx("text-xs font-bold", trade.impact >= 0 ? "text-emerald-400" : "text-red-400")}>
                        {trade.impact >= 0 ? "+" : ""}{trade.impact.toFixed(1)}
                      </p>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                      <span>{trade.time}</span>
                      <span className="font-mono font-semibold text-slate-300">{fmt(trade.amount)}</span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{trade.reason}</p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700"
                        style={{ width: `${trade.confidence}%` }}
                      />
                    </div>
                    <p className="mt-1 text-right text-[10px] text-slate-600">{trade.confidence}% confidence</p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Surface>
        </div>
      </section>

      {/* ── AI Decision Engine ── */}
      <section id="engine" className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <SectionDivider label="AI Engine" />
        <div className="mt-10">
          <SectionHeader
            eyebrow="AI Decision Engine"
            title="Every trade scored by a multi-factor intelligence pipeline."
            subtitle="WholeLoaf evaluates market momentum, news sentiment, volatility regime, and your personal risk constraints before allocating a single dollar."
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Factor weights */}
          <Surface topBorder>
            <div className="mb-6 flex items-center gap-3">
              <BrainCircuit className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Factor Weights</h3>
              <span className="ml-auto text-xs text-slate-600">Adjust Risk Controls below to see live updates</span>
            </div>
            <div className="space-y-4">
              {decisionScores.map((factor, i) => (
                <motion.div
                  key={factor.key}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                  className="rounded-xl border border-white/[0.07] bg-black/20 p-4"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <p className="font-semibold text-white">{factor.key}</p>
                    <p className="font-mono text-sm font-bold text-emerald-300">{factor.score}%</p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800/80">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${factor.score}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: i * 0.07 }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-300"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">{factor.detail}</p>
                </motion.div>
              ))}
            </div>
          </Surface>

          {/* Status panel */}
          <div className="flex flex-col gap-4">
            <Surface>
              <div className="mb-4 flex items-center gap-2">
                <Cpu className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Decision Status</h3>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: "Execution latency", value: "412ms",    icon: Activity    },
                  { label: "Model confidence",  value: `${aiConfidence}%`, icon: Gauge      },
                  { label: "Risk guardrails",   value: capitalProtection ? "Active" : "Soft", icon: ShieldCheck },
                  { label: "Position health",   value: "Stable",   icon: CheckCircle2 },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/25 px-3.5 py-3">
                    <p className="flex items-center gap-2 text-sm text-slate-400">
                      <row.icon className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      {row.label}
                    </p>
                    <p className="font-mono text-sm font-bold text-white">{row.value}</p>
                  </div>
                ))}
              </div>
            </Surface>

            <Surface topBorder glow>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400/80">Current Strategy</p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                Momentum-biased rotation with volatility dampening and dynamic crypto sizing tuned to your risk profile.
              </p>
            </Surface>
          </div>
        </div>
      </section>

      {/* ── Market Research Feed ── */}
      <section id="research" className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <SectionDivider label="Research Feed" />
        <div className="mt-10">
          <SectionHeader
            eyebrow="Market Research Feed"
            title="Live AI intelligence with sentiment and confidence scoring."
            subtitle="Continuously refreshed market research built from reputable data sources, summarized for fast decision loops and transparent reasoning."
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* Control panel */}
          <Surface topBorder>
            <div className="mb-5 flex items-center justify-between gap-4">
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                <Newspaper className="h-5 w-5 text-emerald-400" />
                Research Control
              </h3>
              <button
                type="button"
                onClick={() => {
                  setResearchVisible(true);
                  setResearchIndex((c) => (c + 1) % RESEARCH_FEED.length);
                  setResearchTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.1] px-4 py-2 text-sm font-semibold text-emerald-200 transition-all hover:border-emerald-400/60 hover:bg-emerald-400/[0.18]"
              >
                Show Research
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Every fetch returns a refreshed AI summary including macro context, narrative shifts, and confidence scoring from multiple models.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "Coverage",        value: "1,200+ sources",   icon: Globe       },
                { label: "Refresh cadence", value: "Every 90 sec",     icon: Activity    },
                { label: "Safety filters",  value: newsGuardrail ? "Enabled" : "Limited", icon: ShieldCheck },
                { label: "Model ensemble",  value: "3-model blend",    icon: BrainCircuit },
              ].map((card) => (
                <div key={card.label} className="rounded-xl border border-white/[0.07] bg-black/25 p-3.5">
                  <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-slate-500">
                    <card.icon className="h-3.5 w-3.5 text-emerald-400" />
                    {card.label}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">{card.value}</p>
                </div>
              ))}
            </div>
          </Surface>

          {/* Research reveal panel */}
          <Surface>
            <AnimatePresence mode="wait">
              {!researchVisible ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full min-h-[320px] items-center justify-center text-center"
                >
                  <div>
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/[0.06]">
                      <CandlestickChart className="h-6 w-6 text-emerald-400/60" />
                    </div>
                    <p className="text-sm font-semibold text-slate-300">Research panel ready</p>
                    <p className="mt-1 text-xs text-slate-600">Click &ldquo;Show Research&rdquo; to reveal the latest AI feed</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`${researchItem.headline}-${researchTime}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] uppercase tracking-widest text-slate-500">Latest Intelligence</p>
                    <SentimentBadge sentiment={researchItem.sentiment} />
                  </div>
                  <h3 className="text-xl font-bold text-white">{researchItem.headline}</h3>
                  <p className="text-sm leading-relaxed text-slate-400">{researchItem.summary}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">Source</p>
                      <p className="mt-1.5 text-sm font-semibold text-white">{researchItem.source}</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">Confidence</p>
                      <p className="mt-1.5 font-mono text-sm font-bold text-emerald-300">{researchItem.confidence}% certainty</p>
                    </div>
                  </div>
                  <p className="text-right text-[11px] text-slate-600">Generated at {researchTime || "now"}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </Surface>
        </div>
      </section>

      {/* ── Risk Controls ── */}
      <section className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <SectionDivider label="Risk Controls" />
        <div className="mt-10">
          <SectionHeader
            eyebrow="Risk Controls"
            title="Institutional-grade preferences. User-first control."
            subtitle="Define exactly how aggressive your AI should be. Set risk tolerance, max investment, trading limits, and crypto allocation — all interactive."
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Sliders */}
          <Surface topBorder>
            <div className="mb-6 flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Preferences Dashboard</h3>
            </div>
            <div className="space-y-7">
              <ControlSlider label="Risk tolerance"      valueLabel={`${riskTolerance}%`}       min={20}  max={90}   value={riskTolerance}    onChange={setRiskTolerance} />
              <ControlSlider label="Max investment/trade" valueLabel={fmt(maxInvestment)}        min={400} max={5000} value={maxInvestment}    onChange={setMaxInvestment} step={100} />
              <ControlSlider label="Daily trading limit" valueLabel={`${dailyTradeLimit} orders`} min={2}   max={14}   value={dailyTradeLimit}  onChange={setDailyTradeLimit} />
              <ControlSlider label="Crypto allocation"   valueLabel={`${cryptoAllocation}%`}    min={10}  max={65}   value={cryptoAllocation} onChange={setCryptoAllocation} />
            </div>
          </Surface>

          {/* Guardrails */}
          <div className="flex flex-col gap-4">
            <Surface>
              <h3 className="mb-4 text-base font-bold text-white">Active Guardrails</h3>
              <div className="space-y-3">
                <ToggleRow
                  title="Capital protection mode"
                  description="Enforces tighter stop-loss and max drawdown limits."
                  checked={capitalProtection}
                  onToggle={() => setCapitalProtection((v) => !v)}
                />
                <ToggleRow
                  title="News anomaly guardrail"
                  description="Blocks entries during unusually noisy headline bursts."
                  checked={newsGuardrail}
                  onToggle={() => setNewsGuardrail((v) => !v)}
                />
              </div>
            </Surface>

            <Surface topBorder glow>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400/80">Strategy Summary</p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{strategySummary}</p>
            </Surface>
          </div>
        </div>
      </section>

      {/* ── Performance + Insights ── */}
      <section id="insights" className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <SectionDivider label="Insights" />
        <div className="mt-10">
          <SectionHeader
            eyebrow="Performance + Insights"
            title="Elegant analytics for returns, execution quality, and confidence."
            subtitle="Track performance with KPI cards and clean visualizations built for executive walkthroughs and investor demos."
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          {/* Allocation chart */}
          <Surface topBorder>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                <LineIcon className="h-4 w-4 text-emerald-400" />
                Allocation Trend
              </h3>
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1"><span className="h-2 w-3 rounded bg-emerald-500" /> Stocks</span>
                <span className="flex items-center gap-1"><span className="h-2 w-3 rounded bg-lime-400" />   Crypto</span>
                <span className="flex items-center gap-1"><span className="h-2 w-3 rounded bg-slate-600" /> Cash</span>
              </div>
            </div>
            <div className="h-64">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ALLOCATION_SERIES}>
                    <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#0c1a10", border: "1px solid rgba(34,197,94,0.25)", borderRadius: "10px", color: "#f8fafc", fontSize: "12px" }} />
                    <Line type="monotone" dataKey="stocks" stroke="#4ade80" strokeWidth={2.2} dot={false} />
                    <Line type="monotone" dataKey="crypto" stroke="#a3e635" strokeWidth={2.2} dot={false} />
                    <Line type="monotone" dataKey="cash"   stroke="#475569" strokeWidth={1.8} dot={false} strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full rounded-xl border border-white/[0.06] bg-black/20" />
              )}
            </div>
          </Surface>

          {/* KPI cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {[
              { label: "Daily Return",   value: `${isPositive ? "+" : ""}${totalReturnPercent.toFixed(2)}%`, tone: isPositive ? "text-emerald-400" : "text-red-400", icon: TrendingUp  },
              { label: "Total Return",   value: fmt(totalReturnAbs),                                        tone: isPositive ? "text-emerald-400" : "text-red-400", icon: WalletCards  },
              { label: "Win Rate",       value: "71%",                                                       tone: "text-white",                                    icon: CheckCircle2 },
              { label: "Assets Traded", value: "12",                                                        tone: "text-white",                                    icon: CandlestickChart },
              { label: "AI Confidence", value: `${aiConfidence}%`,                                          tone: "text-emerald-400",                              icon: BrainCircuit },
            ].map((kpi) => (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, x: 12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
              >
                <Surface>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-widest text-slate-500">{kpi.label}</p>
                      <p className={cx("mt-1.5 font-mono text-2xl font-bold", kpi.tone)}>{kpi.value}</p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07]">
                      <kpi.icon className="h-4.5 w-4.5 text-emerald-400" />
                    </div>
                  </div>
                </Surface>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust + Transparency ── */}
      <section id="trust" className="relative mx-auto w-full max-w-6xl px-5 py-20 md:px-8">
        <SectionDivider label="Trust" />
        <div className="mt-10">
          <SectionHeader
            eyebrow="Trust + Transparency"
            title="Built on real market data and explainable AI actions."
            subtitle="WholeLoaf is designed to be auditable, source-aware, and clear about why every action happens — no black boxes."
          />
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* Source integrity */}
          <Surface topBorder>
            <h3 className="text-base font-bold text-white">Source Integrity</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              We combine reputable market feeds, on-chain data, and trusted news publishers to generate explainable recommendations and execution logic.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {TRUST_SOURCES.map((source) => (
                <span
                  key={source}
                  className="rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-1 text-xs font-medium text-emerald-200 transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/[0.14]"
                >
                  {source}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-white/[0.07] bg-black/30 px-4 py-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Every trade logged with source context, model score, and timestamp
              </p>
            </div>
          </Surface>

          {/* Why WholeLoaf */}
          <Surface>
            <h3 className="text-base font-bold text-white">Why WholeLoaf</h3>
            <div className="mt-4 space-y-2.5">
              {[
                { title: "Smart by default",      desc: "AI-native portfolio logic that adapts to market regimes without manual tuning.",         icon: BrainCircuit },
                { title: "Reliable execution",    desc: "Rules-first automation with configurable caps and dynamic risk controls.",              icon: ShieldCheck  },
                { title: "Transparent decisions", desc: "Clear rationale, confidence score, and source context behind every move.",              icon: CheckCircle2 },
                { title: "Future-facing",         desc: "Structured to plug into live brokers, exchanges, and institutional policy engines.",    icon: Zap          },
              ].map((b) => (
                <div key={b.title} className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-black/25 p-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/[0.07]">
                    <b.icon className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{b.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Surface>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section id="final-cta" className="relative mx-auto w-full max-w-6xl px-5 pb-24 pt-12 md:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/[0.15] via-emerald-400/[0.06] to-transparent p-8 shadow-[0_0_0_1px_rgba(34,197,94,0.12),0_32px_100px_rgba(0,0,0,0.6)] md:p-12">
          {/* Glow accent */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-96 -translate-x-1/2 bg-emerald-500/10 blur-3xl" />

          <div className="relative grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-400/80">Final CTA</p>
              <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">
                Let WholeLoaf manage the noise.<br />
                <span className="text-emerald-300">Focus on long-term wealth.</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-400">
                Premium automation for modern investors. Fast to demo, clear to trust, and engineered to scale into production.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <CTAButton href="#portfolio"  label="Launch Demo" />
              <CTAButton href="#trust"      label="Why WholeLoaf" variant="secondary" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-600 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-400/30 bg-emerald-400/[0.08]">
              <div className="h-2 w-2 rounded-sm bg-emerald-400" />
            </div>
            <span className="font-semibold tracking-widest text-slate-500">WHOLELOAF</span>
          </div>
          <p>© {new Date().getFullYear()} WholeLoaf. Simulated performance for product demonstration only. Not financial advice.</p>
        </footer>
      </section>
    </main>
  );
}

/* ─────────────────────────── Control helpers ───────────────── */

function ControlSlider({
  label, valueLabel, min, max, value, onChange, step = 1,
}: {
  label: string; valueLabel: string; min: number; max: number;
  value: number; onChange: (v: number) => void; step?: number;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="font-mono text-sm font-semibold text-emerald-300">{valueLabel}</p>
      </div>
      <input
        type="range" min={min} max={max} value={value} step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  );
}

function ToggleRow({
  title, description, checked, onToggle,
}: {
  title: string; description: string; checked: boolean; onToggle: () => void;
}) {
  return (
    <button
      type="button" onClick={onToggle}
      className="w-full rounded-xl border border-white/[0.07] bg-black/25 p-3.5 text-left transition-colors hover:bg-black/40"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        </div>
        <span
          className={cx(
            "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-all duration-300",
            checked ? "border-emerald-400/50 bg-emerald-400/40" : "border-slate-600/40 bg-slate-700/40"
          )}
        >
          <span
            className={cx(
              "inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-all duration-300",
              checked ? "translate-x-6" : "translate-x-1"
            )}
          />
        </span>
      </div>
    </button>
  );
}
