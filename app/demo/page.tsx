/**
 * WholeLoaf Demo Page
 *
 * Fintech-style terminal layout:
 * - WholeLoaf AI Agent header with status
 * - Demo portfolio card ($25k, balanced allocation)
 * - Real market data (stocks, crypto) with source attribution
 * - Market news from reputable sources
 * - Chat interface for AI financial education
 */

import { SignInGate } from "@/components/SignInGate";
import { DemoDashboard } from "@/components/DemoDashboard";

export default function DemoPage() {
  return (
    <SignInGate signInPath="/signin?redirect=%2Fdemo">
      <main className="min-h-screen">
        <DemoDashboard />
      </main>
    </SignInGate>
  );
}
