/**
 * Live AI Demo Page
 *
 * Gemini-driven simulated trading with real market prices.
 * When the US stock market is closed, only crypto is traded.
 * Polls every 6 seconds to stay under rate limits. Includes Stop Trading button.
 */

import { SignInGate } from "@/components/SignInGate";
import { LiveAIDemoDashboard } from "@/components/LiveAIDemoDashboard";

export default function LiveAIDemoPage() {
  return (
    <SignInGate signInPath="/signin?redirect=%2Flive-ai-demo">
      <main className="min-h-screen">
        <LiveAIDemoDashboard />
      </main>
    </SignInGate>
  );
}
