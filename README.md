# Risk Dashboard

Portfolio risk analytics (VaR, Expected Shortfall, Max Drawdown, Sharpe, rolling vol) with a dark-mode, neon-accented quant-finance theme. Matches the [Volatility Surface Visualizer](../volatility-surface/) aesthetic.

- **Frontend:** React + Vite + Recharts → GitHub Pages
- **Backend:** FastAPI + yfinance (`curl_cffi` anti-bot) → hosted alongside the volatility-surface API on Fly.io. Endpoint: `GET /api/risk-metrics`.

## Features

- Multi-ticker portfolio input with custom weights (blank = equal-weighted)
- Preset portfolios: SPY, 60/40, 3-ETF
- Lookback: 1Y / 3Y / 5Y — Confidence: 90 / 95 / 99 %
- 8 metric cards: VaR, ES, MDD, Ann. Vol, Ann. Return, Sharpe, Skew, Excess Kurtosis
- Return distribution histogram with VaR line + shaded ES tail + normal-fit overlay
- Cumulative return chart with underwater drawdown shading
- 30-day rolling volatility chart
- Dark / light theme toggle (persisted)

## Local development

```bash
npm install
npm run dev            # Vite dev server on http://localhost:5173
```

By default the frontend points at the production API (`vol-surface-api-weculp.fly.dev`). To use the in-repo mock server instead:

```bash
python mock_server.py                       # serves on :8000
VITE_API_URL=http://localhost:8000 npm run dev
```

## Backend

The `/api/risk-metrics` endpoint lives in [../volatility-surface/main.py](../volatility-surface/main.py) (same FastAPI app, same Fly deployment). Query params:

| param      | default | description                                           |
|------------|---------|-------------------------------------------------------|
| `tickers`  | `SPY`   | comma-separated symbols, e.g. `SPY,QQQ,IWM`           |
| `weights`  | `1.0`   | comma-separated weights, normalized server-side       |
| `lookback` | `252`   | trading days (30 – 2520)                              |

## Deploy to GitHub Pages

1. Push this folder to `github.com/WeCulp/risk-dashboard` (the repo name must match the `base` in [vite.config.js](vite.config.js) and the `homepage` in [package.json](package.json)).
2. In the repo settings, enable Pages → source = `gh-pages` branch.
3. Run:

   ```bash
   npm run deploy
   ```

   This builds to `dist/` and pushes to the `gh-pages` branch via the `gh-pages` package.

## API URL override

The API base is read from `VITE_API_URL` at build time, falling back to the Fly.io URL. To point the GitHub Pages build at a different backend:

```bash
VITE_API_URL=https://your-api.example.com npm run deploy
```
