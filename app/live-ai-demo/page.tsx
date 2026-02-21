/**
 * Live AI Demo Page
 *
 * Gemini-driven simulated trading with real market prices.
 * When the US stock market is closed, only crypto is traded.
 * Polls every 6 seconds to stay under rate limits. Includes Stop Trading button.
 */

import { LiveAIDemoDashboard } from "@/components/LiveAIDemoDashboard";

export default function LiveAIDemoPage() {
  return (
    <main className="min-h-screen">
      <LiveAIDemoDashboard />
    </main>
  );
}
