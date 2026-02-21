/**
 * Mock/fallback market and portfolio data.
 * Used when external APIs fail or API keys are not configured.
 * All values are sample data for demo purposes only.
 */

/** Demo seed portfolio: $25k, 45% ETFs, 25% large-cap, 15% crypto, 15% cash */
export const DEMO_PORTFOLIO = {
  totalValue: 25000,
  riskProfile: "Balanced" as const,
  allocation: [
    { asset: "ETFs", percent: 45, value: 11250 },
    { asset: "Large-cap stocks", percent: 25, value: 6250 },
    { asset: "Crypto", percent: 15, value: 3750 },
    { asset: "Cash", percent: 15, value: 3750 },
  ],
};

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  source: string;
}

export interface CryptoQuote {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  source: string;
}

export interface NewsItem {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
}

/** Fallback stock quotes when Finnhub fails */
export const MOCK_STOCKS: StockQuote[] = [
  { symbol: "AAPL", name: "Apple Inc.", price: 178.72, change: 2.34, changePercent: 1.33, source: "WholeLoaf Demo (mock)" },
  { symbol: "MSFT", name: "Microsoft Corp.", price: 378.91, change: 4.12, changePercent: 1.10, source: "WholeLoaf Demo (mock)" },
  { symbol: "GOOGL", name: "Alphabet Inc.", price: 141.80, change: 1.45, changePercent: 1.03, source: "WholeLoaf Demo (mock)" },
];

/** Fallback crypto prices when CoinGecko fails */
export const MOCK_CRYPTO: CryptoQuote[] = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin", price: 68500, change24h: 1.06, source: "WholeLoaf Demo (mock)" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum", price: 1990, change24h: 1.09, source: "WholeLoaf Demo (mock)" },
];

/** Fallback news when news API fails */
export const MOCK_NEWS: NewsItem[] = [
  { title: "Markets Show Resilience Amid Economic Data", source: "WholeLoaf Demo (mock)", url: "#", publishedAt: new Date().toISOString() },
  { title: "Tech Earnings Season Highlights Growth Trajectory", source: "WholeLoaf Demo (mock)", url: "#", publishedAt: new Date().toISOString() },
  { title: "Fed Signals Continued Data-Dependent Stance", source: "WholeLoaf Demo (mock)", url: "#", publishedAt: new Date().toISOString() },
];
