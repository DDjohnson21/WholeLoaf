/**
 * Demo-specific data for WholeLoaf autonomous AI investing experience.
 * Structured for easy swap to live API later.
 */

export type RiskProfile = "Conservative" | "Balanced" | "Aggressive";
export type TradeReason =
  | "momentum"
  | "earnings_trend"
  | "volatility_spike"
  | "sentiment_shift"
  | "technical_breakout"
  | "volume_spike"
  | "news_catalyst"
  | "rebalance"
  | "risk_management";

export interface Trade {
  id: string;
  type: "buy" | "sell";
  symbol: string;
  amount: number;
  quantity?: number;
  unit?: string;
  reason: TradeReason;
  timestamp: Date;
  /** Fake AI reasoning shown in demo for transparency */
  reasoning?: string;
}

export interface Holding {
  symbol: string;
  name: string;
  quantity: number;
  avgCost: number;
  currentPrice: number;
  assetType: "stock" | "crypto";
}

export interface MarketAsset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  sparkline: number[];
  source: string;
}

export interface MarketResearch {
  marketSnapshot: string;
  newsSentiment: string;
  whyBuying: string;
  whySelling: string;
  riskNotes: string;
  nextActions: string;
  generatedAt: Date;
}

/** Initial $1,000 portfolio state */
export const INITIAL_BALANCE = 1000;

/** Pre-generated trades for the demo timeline (played sequentially) */
export const DEMO_TRADES: Trade[] = [
  {
    id: "1",
    type: "buy",
    symbol: "NVDA",
    amount: 120,
    quantity: 0.15,
    unit: "shares",
    reason: "technical_breakout",
    timestamp: new Date(Date.now() - 420000),
    reasoning:
      "NVDA broke above key resistance at ~$780 on above-average volume. RSI exiting oversold with bullish divergence. Institutional flow data shows accumulation. Small position to capture breakout upside while keeping portfolio risk in check.",
  },
  {
    id: "2",
    type: "buy",
    symbol: "BTC",
    amount: 150,
    quantity: 0.002,
    unit: "BTC",
    reason: "momentum",
    timestamp: new Date(Date.now() - 360000),
    reasoning:
      "Bitcoin holding above $67k with improving on-chain metrics. ETF inflows resumed after brief pause. Fear & Greed index neutral—room for upside. Adding modest exposure to diversify crypto allocation.",
  },
  {
    id: "3",
    type: "sell",
    symbol: "TSLA",
    amount: 85,
    quantity: 0.25,
    unit: "shares",
    reason: "volatility_spike",
    timestamp: new Date(Date.now() - 300000),
    reasoning:
      "TSLA IV percentile spiked above 80—options market pricing elevated uncertainty. Price whipsawing ±5% on macro headlines. Reducing position to lock partial gains and free capital for lower-volatility names. Will reassess after earnings.",
  },
  {
    id: "4",
    type: "buy",
    symbol: "SPY",
    amount: 180,
    quantity: 0.4,
    unit: "shares",
    reason: "rebalance",
    timestamp: new Date(Date.now() - 240000),
    reasoning:
      "Portfolio drift: crypto and single stocks overweight vs target allocation. Adding SPY to restore broad-market exposure and reduce concentration risk. SPY pullback to ~$450 offered attractive entry.",
  },
  {
    id: "5",
    type: "buy",
    symbol: "MSFT",
    amount: 95,
    quantity: 0.25,
    unit: "shares",
    reason: "earnings_trend",
    timestamp: new Date(Date.now() - 180000),
    reasoning:
      "MSFT beat on cloud revenue; Azure growth stabilizing. Management raised FY outlook. Valuation reasonable vs peers. Quality compounder with AI tailwind—adding to tech allocation with defensive tilt.",
  },
  {
    id: "6",
    type: "sell",
    symbol: "ETH",
    amount: 60,
    quantity: 0.025,
    unit: "ETH",
    reason: "risk_management",
    timestamp: new Date(Date.now() - 120000),
    reasoning:
      "ETH up ~15% in 2 weeks; taking partial profit. Crypto allocation approaching upper band of risk profile. Rotating into BTC (larger, more institutional) and trimming ETH to rebalance. Keeping core position.",
  },
  {
    id: "7",
    type: "buy",
    symbol: "AAPL",
    amount: 110,
    quantity: 0.6,
    unit: "shares",
    reason: "sentiment_shift",
    timestamp: new Date(Date.now() - 60000),
    reasoning:
      "Consumer sentiment improving; iPhone upgrade cycle likely. AAPL lagged mega-cap peers—catching-up potential. Strong balance sheet and capital return. Adding on weakness below $180.",
  },
  {
    id: "8",
    type: "buy",
    symbol: "SOL",
    amount: 45,
    quantity: 0.25,
    unit: "SOL",
    reason: "volume_spike",
    timestamp: new Date(Date.now() - 30000),
    reasoning:
      "SOL volume 2x 20-day average; breakout above $175. DeFi TVL growing; network activity healthy. Small speculative position with defined stop. Higher risk/reward—position size kept small.",
  },
];

/** Reason labels for UI */
export const TRADE_REASON_LABELS: Record<TradeReason, string> = {
  momentum: "Momentum",
  earnings_trend: "Earnings trend",
  volatility_spike: "Volatility spike",
  sentiment_shift: "Sentiment shift",
  technical_breakout: "Technical breakout",
  volume_spike: "Volume spike",
  news_catalyst: "News catalyst",
  rebalance: "Rebalance",
  risk_management: "Risk management",
};

/** Generate holdings from demo state (updated as trades play) */
export function getDemoHoldings(
  marketPrices: Record<string, number>,
  tradeIndex: number
): Holding[] {
  const prices = {
    NVDA: marketPrices.NVDA ?? 800,
    BTC: marketPrices.BTC ?? 68000,
    TSLA: marketPrices.TSLA ?? 340,
    SPY: marketPrices.SPY ?? 450,
    MSFT: marketPrices.MSFT ?? 380,
    ETH: marketPrices.ETH ?? 2000,
    AAPL: marketPrices.AAPL ?? 178,
    SOL: marketPrices.SOL ?? 180,
  };

  // Simulate accumulated positions up to tradeIndex
  const pos: Record<string, { qty: number; cost: number }> = {};
  const buys: Record<string, { amount: number; qty: number }> = {
    NVDA: { amount: 120, qty: 0.15 },
    BTC: { amount: 150, qty: 0.002 },
    SPY: { amount: 180, qty: 0.4 },
    MSFT: { amount: 95, qty: 0.25 },
    AAPL: { amount: 110, qty: 0.6 },
    SOL: { amount: 45, qty: 0.25 },
  };
  const sells: Record<string, number> = { TSLA: 0.25, ETH: 0.025 };

  let invested = 0;
  const holdings: Holding[] = [];
  const names: Record<string, string> = {
    NVDA: "NVIDIA Corp",
    BTC: "Bitcoin",
    TSLA: "Tesla Inc",
    SPY: "SPDR S&P 500",
    MSFT: "Microsoft Corp",
    ETH: "Ethereum",
    AAPL: "Apple Inc",
    SOL: "Solana",
  };

  if (tradeIndex >= 1) {
    holdings.push({
      symbol: "NVDA",
      name: names.NVDA,
      quantity: 0.15,
      avgCost: buys.NVDA.amount / buys.NVDA.qty,
      currentPrice: prices.NVDA,
      assetType: "stock",
    });
    invested += 0.15 * prices.NVDA;
  }
  if (tradeIndex >= 2) {
    holdings.push({
      symbol: "BTC",
      name: names.BTC,
      quantity: 0.002,
      avgCost: buys.BTC.amount / buys.BTC.qty,
      currentPrice: prices.BTC,
      assetType: "crypto",
    });
    invested += 0.002 * prices.BTC;
  }
  if (tradeIndex >= 4) {
    holdings.push({
      symbol: "SPY",
      name: names.SPY,
      quantity: 0.4,
      avgCost: buys.SPY.amount / buys.SPY.qty,
      currentPrice: prices.SPY,
      assetType: "stock",
    });
    invested += 0.4 * prices.SPY;
  }
  if (tradeIndex >= 5) {
    holdings.push({
      symbol: "MSFT",
      name: names.MSFT,
      quantity: 0.25,
      avgCost: buys.MSFT.amount / buys.MSFT.qty,
      currentPrice: prices.MSFT,
      assetType: "stock",
    });
    invested += 0.25 * prices.MSFT;
  }
  if (tradeIndex >= 7) {
    holdings.push({
      symbol: "AAPL",
      name: names.AAPL,
      quantity: 0.6,
      avgCost: buys.AAPL.amount / buys.AAPL.qty,
      currentPrice: prices.AAPL,
      assetType: "stock",
    });
    invested += 0.6 * prices.AAPL;
  }
  if (tradeIndex >= 8) {
    holdings.push({
      symbol: "SOL",
      name: names.SOL,
      quantity: 0.25,
      avgCost: buys.SOL.amount / buys.SOL.qty,
      currentPrice: prices.SOL,
      assetType: "crypto",
    });
    invested += 0.25 * prices.SOL;
  }

  return holdings;
}

/** Sample sparkline data (7 points for mini chart) */
export function getSparklineData(changePercent: number): number[] {
  const base = 100;
  const variance = Math.abs(changePercent) * 0.5;
  return [base, base + variance * 0.3, base - 0.2, base + variance, base, base + variance * 1.2, base + changePercent];
}

/** Market research content (rotates for "fresh" feel) */
export const DEMO_RESEARCH: MarketResearch[] = [
  {
    marketSnapshot:
      "Markets opened higher on strong tech earnings. S&P 500 up 0.4%, Nasdaq +0.6%. VIX at 14.2. Sector rotation favoring growth with defensive names lagging. Treasury yields steady.",
    newsSentiment:
      "Headlines lean bullish: Fed signals data-dependent stance, inflation easing. NVDA earnings beat drives AI narrative. Crypto sentiment improving amid institutional inflows.",
    whyBuying:
      "Momentum in NVDA and SPY; adding exposure on pullbacks. BTC showing institutional accumulation. MSFT and AAPL offer quality at reasonable valuations. SOL volume spike suggests short-term momentum.",
    whySelling:
      "Reduced TSLA on elevated volatility. Trimmed ETH position to lock gains and manage crypto allocation. Rotating into large-cap tech for stability.",
    riskNotes:
      "VIX low—complacency risk. Geopolitical events could spark volatility. Crypto exposure capped per risk profile. Position sizing kept modest.",
    nextActions:
      "Monitor NVDA support at $780. Consider adding SPY if dip to $445. Watch BTC for breakout above $70k. Reassess allocation after next Fed meeting.",
    generatedAt: new Date(),
  },
  {
    marketSnapshot:
      "Broad market consolidation. S&P flat, tech mixed. Volatility compressed. Commodities strong; dollar weakening slightly. Risk-on mood with selective profit-taking in mega-caps.",
    newsSentiment:
      "Mixed: earnings beats in tech offset by macro concerns. Crypto news positive—ETF flows steady. Fed speakers emphasize patience. Sentiment gauge: Cautiously optimistic.",
    whyBuying:
      "Dip-buying in quality names. SPY for broad exposure. AAPL and MSFT defensive growth. BTC accumulation on weakness. SOL momentum play with tight stop.",
    whySelling:
      "TSLA reduced due to volatility. ETH trimmed to rebalance. Locking partial gains in extended positions.",
    riskNotes:
      "Earnings season volatility. Concentration in tech. Crypto remains speculative. Maintain cash buffer.",
    nextActions:
      "Hold current positions. Add on 2% SPY pullback. Set trailing stops on SOL. Review after earnings week.",
    generatedAt: new Date(),
  },
];

/** Demo workflow states */
export type DemoPhase =
  | "ready"
  | "scanning"
  | "opening"
  | "rebalancing"
  | "research";

/** Toast notifications for demo */
export const DEMO_TOASTS = [
  { id: "t1", msg: "AI reduced TSLA exposure due to volatility spike", type: "info" as const },
  { id: "t2", msg: "AI rotated funds into BTC after momentum breakout", type: "success" as const },
  { id: "t3", msg: "Rebalancing portfolio toward large-cap stability", type: "info" as const },
  { id: "t4", msg: "NVDA position added on technical breakout", type: "success" as const },
];
