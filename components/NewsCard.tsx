/**
 * News Card
 *
 * Displays market/financial news with source attribution.
 * Links to original articles when URL is valid.
 */

"use client";

interface NewsItem {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
}

interface NewsCardProps {
  items: NewsItem[];
  isLoading?: boolean;
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString();
  } catch {
    return "";
  }
}

export function NewsCard({ items, isLoading }: NewsCardProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
        <h2 className="text-sm font-semibold text-slate-200">Market News</h2>
        <div className="mt-3 flex h-20 items-center justify-center text-slate-500">
          <span className="animate-pulse text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
        <h2 className="text-sm font-semibold text-slate-200">Market News</h2>
        <p className="mt-3 text-xs text-slate-500">No news available.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-4 shadow-lg">
      <h2 className="mb-2 text-sm font-semibold text-slate-200">Market News</h2>
      <ul className="space-y-2">
        {items.slice(0, 5).map((item, i) => (
          <li key={i} className="border-b border-slate-700/30 pb-2 last:border-0 last:pb-0">
            <a
              href={item.url.startsWith("http") ? item.url : "#"}
              target={item.url.startsWith("http") ? "_blank" : undefined}
              rel={item.url.startsWith("http") ? "noopener noreferrer" : undefined}
              className="text-xs text-slate-300 hover:text-emerald-400"
            >
              {item.title}
            </a>
            <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
              <span>{item.source}</span>
              <span>·</span>
              <span>{formatDate(item.publishedAt)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
