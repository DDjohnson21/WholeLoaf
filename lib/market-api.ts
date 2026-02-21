/**
 * Market data API client.
 * Fetches stocks (Finnhub), crypto (CoinGecko), and news (Finnhub).
 * Uses caching to respect rate limits. Falls back to mock data on failure.
 */

import { getCached, setCache } from "./cache";
import {
  MOCK_STOCKS,
  MOCK_CRYPTO,
  MOCK_NEWS,
  type StockQuote,
  type CryptoQuote,
  type NewsItem,
} from "./mock-data";

/** Finnhub quote response shape */
interface FinnhubQuote {
  c: number; // current price
  d: number; // change
  dp: number; // percent change
}

/** Finnhub news item */
interface FinnhubNewsItem {
  headline: string;
  source: string;
  url: string;
  datetime: number;
}

const STOCK_SYMBOLS = ["AAPL", "MSFT", "NVDA", "TSLA", "SPY"];
const CRYPTO_IDS = ["bitcoin", "ethereum", "solana"];
const CACHE_TTL = 60; // 1 minute cache for market data

/**
 * Fetch stock quotes from Finnhub.
 * Requires FINNHUB_API_KEY. Falls back to mock if key missing or API fails.
 */
export async function fetchStocks(): Promise<StockQuote[]> {
  const cacheKey = "stocks";
  const cached = getCached<StockQuote[]>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey || apiKey === "your-finnhub-api-key-here") {
    setCache(cacheKey, MOCK_STOCKS, CACHE_TTL);
    return MOCK_STOCKS;
  }

  try {
    const quotes: StockQuote[] = [];
    const names: Record<string, string> = {
      AAPL: "Apple Inc.",
      MSFT: "Microsoft Corp.",
      NVDA: "NVIDIA Corp.",
      TSLA: "Tesla Inc.",
      SPY: "SPDR S&P 500",
    };
    for (const symbol of STOCK_SYMBOLS) {
      const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`
      );
      if (!res.ok) throw new Error(`Finnhub ${res.status}`);
      const data: FinnhubQuote = await res.json();
      if (data.c == null) continue;
      quotes.push({
        symbol,
        name: names[symbol] ?? symbol,
        price: data.c,
        change: data.d ?? 0,
        changePercent: data.dp ?? 0,
        source: "Finnhub",
      });
    }
    if (quotes.length === 0) throw new Error("No quotes returned");
    setCache(cacheKey, quotes, CACHE_TTL);
    return quotes;
  } catch {
    setCache(cacheKey, MOCK_STOCKS, CACHE_TTL);
    return MOCK_STOCKS;
  }
}

/**
 * Fetch crypto prices from CoinGecko (no API key required for basic use).
 * Falls back to mock on failure.
 */
export async function fetchCrypto(): Promise<CryptoQuote[]> {
  const cacheKey = "crypto";
  const cached = getCached<CryptoQuote[]>(cacheKey);
  if (cached) return cached;

  try {
    const ids = CRYPTO_IDS.join(",");
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
    );
    if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
    const data: Record<string, { usd: number; usd_24h_change?: number }> =
      await res.json();
    const names: Record<string, string> = {
      bitcoin: "Bitcoin",
      ethereum: "Ethereum",
      solana: "Solana",
    };
    const symbols: Record<string, string> = {
      bitcoin: "BTC",
      ethereum: "ETH",
      solana: "SOL",
    };
    const quotes: CryptoQuote[] = CRYPTO_IDS.map((id) => ({
      id,
      symbol: symbols[id] ?? id,
      name: names[id] ?? id,
      price: data[id]?.usd ?? 0,
      change24h: data[id]?.usd_24h_change ?? 0,
      source: "CoinGecko",
    })).filter((q) => q.price > 0);
    if (quotes.length === 0) throw new Error("No crypto data");
    setCache(cacheKey, quotes, CACHE_TTL);
    return quotes;
  } catch {
    setCache(cacheKey, MOCK_CRYPTO, CACHE_TTL);
    return MOCK_CRYPTO;
  }
}

/**
 * Fetch market news from Finnhub.
 * Requires FINNHUB_API_KEY. Falls back to mock if key missing or API fails.
 */
export async function fetchNews(): Promise<NewsItem[]> {
  const cacheKey = "news";
  const cached = getCached<NewsItem[]>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey || apiKey === "your-finnhub-api-key-here") {
    setCache(cacheKey, MOCK_NEWS, CACHE_TTL);
    return MOCK_NEWS;
  }

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/news?category=general&token=${apiKey}`
    );
    if (!res.ok) throw new Error(`Finnhub ${res.status}`);
    const raw: FinnhubNewsItem[] = await res.json();
    const items: NewsItem[] = (raw.slice(0, 5) ?? []).map((n) => ({
      title: n.headline,
      source: n.source,
      url: n.url,
      publishedAt: new Date(n.datetime * 1000).toISOString(),
    }));
    if (items.length === 0) throw new Error("No news returned");
    setCache(cacheKey, items, CACHE_TTL);
    return items;
  } catch {
    setCache(cacheKey, MOCK_NEWS, CACHE_TTL);
    return MOCK_NEWS;
  }
}
