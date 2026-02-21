/**
 * Market Data API Route
 *
 * Fetches stocks, crypto, and news from external APIs.
 * Uses caching to respect rate limits. Returns mock data on failure.
 * All data is for informational/educational use. No trading execution.
 *
 * GET /api/market
 * Response: { stocks, crypto, news }
 */

import { NextResponse } from "next/server";
import { fetchStocks, fetchCrypto, fetchNews } from "@/lib/market-api";

export async function GET() {
  try {
    // Fetch all market data in parallel (cached responses are fast)
    const [stocks, crypto, news] = await Promise.all([
      fetchStocks(),
      fetchCrypto(),
      fetchNews(),
    ]);

    return NextResponse.json({ stocks, crypto, news });
  } catch (error) {
    console.error("[WholeLoaf Market API Error]", error);
    return NextResponse.json(
      { error: "Failed to fetch market data. Try again later." },
      { status: 500 }
    );
  }
}
