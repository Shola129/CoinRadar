# CoinRadar

Crypto & blockchain intelligence platform. Pure HTML5, CSS3 and vanilla JavaScript ES Modules. No build step, no backend, no authentication.

## Features

- **Market Dashboard** — total market cap, BTC/ETH dominance, 24h volume, trending coins, top gainers/losers.
- **Coin Explorer** — search, category filter, sort by market cap / price / 24h change.
- **Coin Detail** — price, market stats, description, explorer links, watchlist.
- **Portfolio Tracker** — add/edit/delete holdings, live valuation, P&L, asset allocation bar. Stored in LocalStorage.
- **10 Calculators** — P&L, BTC investment, percent change, converter, DCA, trading fee, market cap, break-even, position sizing, mining profitability.
- **Blockchain Tools** — address validator (ETH/BTC/SOL/TRX), tx hash validator, gas oracle links, glossary. Never asks for private keys or seed phrases.
- **Education Center** — 8 lessons with quizzes, progress saved locally.
- **Articles** — editorial content with categories, reading time, related articles.
- **Watchlist & Theme** — persisted in LocalStorage. Dark/light themes.

## Setup

Must be served over HTTP (ES Modules fail under `file://`).

```bash
npx serve .
# or
python3 -m http.server 8000