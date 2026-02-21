# WholeLoaf

WholeLoaf is an AI financial education assistant that helps users understand investing, budgeting, risk, and portfolio decisions. The demo uses **real market data** for stocks and crypto, **reputable news sources**, and **Gemini** for summarization—with source attribution throughout.

---

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your keys
   ```

3. **Run the app**
   ```bash
   npm run dev
   ```

4. **Open the demo**
   - [http://localhost:3000/demo](http://localhost:3000/demo)
   - Or click "Demo" in the navbar

---

## Required API Keys

| Key              | Purpose                 | Where to get it                                      |
|------------------|-------------------------|------------------------------------------------------|
| `GEMINI_API_KEY` | Chat / AI summarization | [Google AI Studio](https://aistudio.google.com/apikey) |
| `FINNHUB_API_KEY`| Stocks + market news    | [Finnhub](https://finnhub.io/register) (free tier)   |

**Notes:**
- CoinGecko (crypto) does **not** require an API key for basic use.
- If `FINNHUB_API_KEY` is missing, stocks and news use **mock fallback data**.
- If `GEMINI_API_KEY` is missing, the chat will show an error.

---

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── chat/route.ts    # POST → Gemini (AI chat)
│   │   └── market/route.ts  # GET  → stocks, crypto, news
│   ├── demo/page.tsx        # Fintech demo dashboard
│   ├── layout.tsx
│   ├── page.tsx             # Marketing landing page
│   └── globals.css
├── components/
│   ├── AgentHeader.tsx      # WholeLoaf AI Agent header + status
│   ├── ChatInterface.tsx    # Chat UI (fintech style)
│   ├── DemoDashboard.tsx    # Demo page layout (market data + chat)
│   ├── MarketDataCard.tsx   # Stocks / crypto tables + source attribution
│   ├── NewsCard.tsx         # Market news + source attribution
│   ├── PortfolioCard.tsx    # Demo portfolio (simulated)
│   └── ...                  # Landing page components
├── lib/
│   ├── cache.ts             # In-memory cache for rate limiting
│   ├── market-api.ts        # Fetch stocks, crypto, news
│   ├── mock-data.ts         # Fallback demo data
│   └── wholeloaf-prompt.ts  # System prompt + guardrails
├── .env.example
├── DEMO_SAMPLES.md
└── README.md
```

---

## APIs Used

| Data      | API      | Key required? | Rate limit (free) |
|-----------|----------|---------------|-------------------|
| Stocks    | Finnhub  | Yes           | 60 req/min        |
| Crypto    | CoinGecko| No            | ~10–50 req/min    |
| News      | Finnhub  | Yes           | 60 req/min        |
| AI chat   | Gemini   | Yes           | See Google quota  |

**Source attribution:** All market and news cards display the data source (e.g. "via Finnhub", "via CoinGecko") in the UI.

---

## Example Screenshots (What Each Page Should Show)

### Demo page (`/demo`)

1. **Header:** "WholeLoaf AI Agent" with green W logo, status badge (Online / Syncing).
2. **Portfolio card:** $25,000 total, Balanced risk, allocation bar chart (45% ETFs, 25% large-cap, 15% crypto, 15% cash), "Simulated" badge.
3. **Stocks card:** Table with AAPL, MSFT, GOOGL, price, % change, source "via Finnhub" (or "via WholeLoaf Demo (mock)" if no key).
4. **Crypto card:** Table with BTC, ETH, price, % change, source "via CoinGecko" (or mock).
5. **News card:** List of headlines with source and time, links to articles when available.
6. **Chat:** Dark theme, emerald accents, input at bottom, sample prompts visible when empty.
7. **Disclaimer:** "Simulated recommendations · Demo only" and "Past performance does not guarantee future results."

### Landing page (`/`)

Marketing layout with hero, features, FAQ, and Demo CTA.

---

## MVP Checklist

Use this to verify the demo works end-to-end.

- [ ] `npm install` succeeds
- [ ] `cp .env.example .env.local` and set `GEMINI_API_KEY`
- [ ] `npm run dev` runs without errors
- [ ] `/` loads (landing page)
- [ ] `/demo` loads (fintech demo)
- [ ] Demo shows: Agent header, Portfolio card, Stocks card, Crypto card, News card
- [ ] Source attribution visible on market cards (e.g. "via Finnhub" or "via WholeLoaf Demo (mock)")
- [ ] Chat accepts input and returns AI response
- [ ] Chat refuses "Buy 100 shares of AAPL" (no trade execution)
- [ ] Chat includes risk disclaimer when discussing investments
- [ ] No hardcoded secrets in code
- [ ] Loading states shown while data fetches

---

## Safety Guardrails

- **No trade execution:** Refuses buy/sell/order requests.
- **No guaranteed returns:** Explains that all investments carry risk.
- **Risk disclaimer:** Included when discussing investments.
- **Simulated label:** Portfolio actions labeled as simulated recommendations for demo purposes only—not live trading instructions.
- **Source attribution:** Market and news data show their source in the UI.

---

## Phase 2 Ideas

- **RAG with internal WholeLoaf policy docs:** Add document-based answers using Gemini File Search or embeddings.
- **User-specific preferences and goals:** Saved risk profile, time horizon, goals.
- **Historical performance simulation:** Simulate portfolio performance over past periods.
- **Strategy backtesting mode:** Test hypothetical strategies against historical data.
- **Broker integration (read-only first):** Connect to Robinhood, etc., for read-only balance/position data.
- **Compliance guardrails and audit logs:** Record user interactions for compliance and auditability.

---

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS, Recharts
- **Backend:** Next.js API routes
- **AI:** Google Gemini API
- **Market data:** Finnhub (stocks, news), CoinGecko (crypto)
