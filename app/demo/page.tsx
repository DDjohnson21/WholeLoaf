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

import { DemoDashboard } from "@/components/DemoDashboard";

export default function DemoPage() {
  return (
    <main className="min-h-screen">
      <DemoDashboard />
    </main>
  );
}
