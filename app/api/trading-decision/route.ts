/**
 * AI-powered trading decision API
 *
 * Given market data, holdings, and cash, returns a single simulated trade decision
 * for demo purposes. Uses the configured AI provider (OpenAI or Gemini).
 * Never executes real trades.
 *
 * POST /api/trading-decision
 * Body: { marketData: { stocks, crypto }, holdings, cash, marketOpen }
 * Response: { action, symbol?, amount?, reason? }
 */

import { NextRequest, NextResponse } from "next/server";
import { generateText, isAIConfigured } from "@/lib/ai-provider";

const VALID_STOCKS = ["AAPL", "MSFT", "NVDA", "TSLA", "SPY"];
const VALID_CRYPTO = ["BTC", "ETH", "SOL"];
const VALID_REASONS = [
  "momentum", "earnings_trend", "volatility_spike", "sentiment_shift",
  "technical_breakout", "volume_spike", "news_catalyst", "rebalance",
  "risk_management", "ai_decision",
];

export async function POST(request: NextRequest) {
  try {
    const { ok, error } = isAIConfigured();
    if (!ok) {
      return NextResponse.json({ error }, { status: 503 });
    }

    const body = await request.json();
    const { marketData, holdings = [], cash = 1000, marketOpen = false } = body;

    const stocks = marketData?.stocks ?? [];
    const crypto = marketData?.crypto ?? [];

    const prompt = buildPrompt(stocks, crypto, holdings, cash, marketOpen);
    const text = (await generateText(prompt, {
      temperature: 0.6,
      maxOutputTokens: 512,
      jsonMode: true,
    })).trim() || "{}";
    let parsed: {
      action?: string;
      symbol?: string;
      amount?: number;
      reason?: string;
      considerBuy?: Array<{ symbol: string; reason?: string }>;
      avoid?: Array<{ symbol: string; reason?: string }>;
      redditSentiment?: string;
    };
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json({
        action: "hold",
        reason: "AI returned invalid response",
      });
    }

    const action = (parsed.action ?? "hold").toLowerCase();
    const symbol = (parsed.symbol ?? "").toUpperCase();
    const amount = Math.max(0, Math.min(parsed.amount ?? 0, cash));
    const reason = parsed.reason ?? "ai_decision";

    const considerBuy = (parsed.considerBuy ?? []).slice(0, 5).map((c) => ({
      symbol: (c.symbol ?? "").toUpperCase(),
      reason: c.reason ?? "momentum",
    }));
    const avoid = (parsed.avoid ?? []).slice(0, 5).map((a) => ({
      symbol: (a.symbol ?? "").toUpperCase(),
      reason: a.reason ?? "risk",
    }));
    const redditSentiment = typeof parsed.redditSentiment === "string"
      ? parsed.redditSentiment.slice(0, 500)
      : undefined;

    const safeReason = VALID_REASONS.includes(reason) ? reason : "ai_decision";
    const baseResponse = {
      action,
      symbol,
      amount: Math.round(amount * 100) / 100,
      reason: safeReason,
      considerBuy,
      avoid,
      redditSentiment,
    };

    if (action === "hold") {
      return NextResponse.json({ ...baseResponse, action: "hold", reason: safeReason });
    }

    const tradeableSymbols = marketOpen
      ? [...VALID_STOCKS, ...VALID_CRYPTO]
      : VALID_CRYPTO;

    if (!tradeableSymbols.includes(symbol)) {
      return NextResponse.json({
        ...baseResponse,
        action: "hold",
        reason: marketOpen
          ? `Invalid symbol ${symbol}`
          : `Market closed - only crypto (BTC, ETH, SOL) tradeable`,
      });
    }

    if (action === "buy" && amount < 10) {
      return NextResponse.json({ ...baseResponse, action: "hold", reason: "Amount too small" });
    }

    return NextResponse.json(baseResponse);
  } catch (error) {
    console.error("[trading-decision]", error);
    return NextResponse.json(
      { error: "Failed to get trading decision. Try again." },
      { status: 500 }
    );
  }
}

function buildPrompt(
  stocks: Array<{ symbol: string; name: string; price: number; changePercent?: number }>,
  crypto: Array<{ symbol: string; name: string; price: number; change24h?: number }>,
  holdings: Array<{ symbol: string; quantity: number; avgCost: number }>,
  cash: number,
  marketOpen: boolean
): string {
  const stockLines = stocks
    .map(
      (s) =>
        `  ${s.symbol}: $${s.price.toFixed(2)} (${(s.changePercent ?? 0) >= 0 ? "+" : ""}${(s.changePercent ?? 0).toFixed(2)}%)`
    )
    .join("\n");
  const cryptoLines = crypto
    .map(
      (c) =>
        `  ${c.symbol}: $${c.price.toLocaleString()} (24h ${(c.change24h ?? 0) >= 0 ? "+" : ""}${(c.change24h ?? 0).toFixed(2)}%)`
    )
    .join("\n");
  const holdingLines =
    holdings.length === 0
      ? "  None"
      : holdings
          .map((h) => `  ${h.symbol}: ${h.quantity} @ avg $${h.avgCost.toFixed(2)}`)
          .join("\n");

  const marketStatus = marketOpen
    ? "The US stock market is OPEN. You may trade stocks (AAPL, MSFT, NVDA, TSLA, SPY) and crypto (BTC, ETH, SOL)."
    : "The US stock market is CLOSED. You may ONLY trade crypto: BTC, ETH, SOL. Do NOT suggest buying or selling any stocks.";

  return `You are a simulated trading AI for a demo app. Return ONE action per call: buy, sell, or hold.
ALWAYS include considerBuy, avoid, and redditSentiment to show what to invest in vs avoid and Reddit-style sentiment.

${marketStatus}

Current market data:
Stocks:
${stockLines}

Crypto:
${cryptoLines}

Portfolio:
  Cash: $${cash.toFixed(2)}
  Holdings:
${holdingLines}

Rules:
- Return valid JSON only, no other text. Required shape:
  {"action":"buy"|"sell"|"hold","symbol":"SYMBOL","amount":number,"reason":"reason","considerBuy":[{"symbol":"X","reason":"brief"}],"avoid":[{"symbol":"Y","reason":"brief"}],"redditSentiment":"1-2 sentences: what Reddit/r/stocks r/investing r/cryptocurrency might say about these assets"}
- considerBuy: 1-4 symbols you'd consider buying with a short reason each (momentum, breakout, etc).
- avoid: 1-4 symbols to avoid and why (overvalued, risky, downtrend).
- redditSentiment: Brief retail sentiment summary as if from Reddit search.
- For "hold", omit symbol and amount. Use reason like "ai_decision", "momentum", etc.
- For buy: amount in USD (min $10, max cash). Valid symbols per market status.
- For sell: only sell symbols you hold. Amount = USD value.
- Make decisions faster: when signals are clear, return buy or sell. Don't always hold.
- Available reasons: momentum, earnings_trend, volatility_spike, sentiment_shift, technical_breakout, volume_spike, news_catalyst, rebalance, risk_management, ai_decision

Return one JSON object:`;
}
