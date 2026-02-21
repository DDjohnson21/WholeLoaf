/**
 * Market Data Card
 *
 * Displays stocks or crypto quotes in a table with source attribution.
 * Shows price, change, and change percent. Green for positive, red for negative.
 */

"use client";

interface StockRow {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  source: string;
}

interface CryptoRow {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  source: string;
}

interface MarketDataCardProps {
  title: string;
  stocks?: StockRow[];
  crypto?: CryptoRow[];
  isLoading?: boolean;
}

function formatPrice(n: number): string {
  if (n >= 1000) return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  return `$${n.toFixed(2)}`;
}

export function MarketDataCard({ title, stocks, crypto, isLoading }: MarketDataCardProps) {
  const hasStocks = stocks && stocks.length > 0;
  const hasCrypto = crypto && crypto.length > 0;
  const rows: Array<{
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    source: string;
  }> = hasStocks
    ? stocks.map((s) => ({
        symbol: s.symbol,
        name: s.name,
        price: s.price,
        change: s.change,
        changePercent: s.changePercent,
        source: s.source,
      }))
    : hasCrypto
      ? crypto.map((c) => ({
          symbol: c.symbol,
          name: c.name,
          price: c.price,
          change: c.change24h,
          changePercent: c.change24h,
          source: c.source,
        }))
      : [];

  const sourceLabel = rows.length > 0 ? rows[0].source : null;

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
        <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
        <div className="mt-3 flex h-24 items-center justify-center text-slate-500">
          <span className="animate-pulse text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
        <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
        <p className="mt-3 text-xs text-slate-500">No data available.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
        {sourceLabel && (
          <span className="text-[10px] text-slate-500" title="Source attribution">
            via {sourceLabel}
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-700/50 text-slate-400">
              <th className="pb-2 pr-2 font-medium">Symbol</th>
              <th className="pb-2 pr-2 font-medium">Price</th>
              <th className="pb-2 font-medium">Chg %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const up = r.changePercent >= 0;
              return (
                <tr key={r.symbol} className="border-b border-slate-700/30 last:border-0">
                  <td className="py-2 pr-2">
                    <span className="font-medium text-slate-200">{r.symbol}</span>
                    <br />
                    <span className="text-slate-500">{r.name}</span>
                  </td>
                  <td className="py-2 pr-2 text-slate-300">{formatPrice(r.price)}</td>
                  <td className={`py-2 font-medium ${up ? "text-emerald-400" : "text-red-400"}`}>
                    {up ? "+" : ""}
                    {r.changePercent.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
