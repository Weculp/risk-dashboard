const API_BASE =
  import.meta.env.VITE_API_URL || "https://vol-surface-api-weculp.fly.dev";

export async function fetchRiskMetrics(
  tickers = "SPY",
  weights = "1.0",
  lookback = 252,
) {
  const params = new URLSearchParams({
    tickers,
    weights,
    lookback: String(lookback),
  });
  const res = await fetch(`${API_BASE}/api/risk-metrics?${params}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API request failed");
  }
  return res.json();
}
