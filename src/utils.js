/**
 * Bin an array of returns into a histogram.
 * Returns [{ x: binCenter, count, isInTail }].
 */
export function binReturns(returns, numBins = 60) {
  if (!returns || returns.length === 0) return [];
  const min = Math.min(...returns);
  const max = Math.max(...returns);
  const range = max - min || 0.001;
  const binWidth = range / numBins;

  const bins = Array.from({ length: numBins }, (_, i) => ({
    x: min + binWidth * (i + 0.5),
    count: 0,
  }));

  for (const r of returns) {
    let idx = Math.floor((r - min) / binWidth);
    if (idx >= numBins) idx = numBins - 1;
    if (idx < 0) idx = 0;
    bins[idx].count++;
  }

  return bins;
}

/** Normal probability density function. */
export function normalPDF(x, mean, std) {
  const exp = Math.exp(-0.5 * ((x - mean) / std) ** 2);
  return exp / (std * Math.sqrt(2 * Math.PI));
}

/** Format a decimal as a signed percentage string. */
export function fmtPct(value, decimals = 2) {
  if (value == null || Number.isNaN(value)) return "---";
  const pct = (value * 100).toFixed(decimals);
  return value >= 0 ? `+${pct}%` : `${pct}%`;
}

/** Format a decimal as an unsigned percentage (for vol, etc.). */
export function fmtPctUnsigned(value, decimals = 2) {
  if (value == null || Number.isNaN(value)) return "---";
  return `${(value * 100).toFixed(decimals)}%`;
}

/** Format a number to fixed decimals. */
export function fmtNum(value, decimals = 4) {
  if (value == null || Number.isNaN(value)) return "---";
  return value >= 0 ? `+${value.toFixed(decimals)}` : value.toFixed(decimals);
}

/** Format a ratio (Sharpe/Sortino/etc.) — signed, 2 decimals. */
export function fmtRatio(value, decimals = 2) {
  if (value == null || Number.isNaN(value)) return "---";
  return value >= 0 ? `+${value.toFixed(decimals)}` : value.toFixed(decimals);
}

/** Format an integer count or positive number. */
export function fmtInt(value) {
  if (value == null || Number.isNaN(value)) return "---";
  return Number(value).toLocaleString();
}

/** Thin out date labels for charts — show roughly `maxTicks` evenly spaced. */
export function sparseTickFormatter(dates, maxTicks = 8) {
  const step = Math.max(1, Math.floor(dates.length / maxTicks));
  const visible = new Set(
    Array.from({ length: maxTicks + 1 }, (_, i) =>
      Math.min(i * step, dates.length - 1),
    ),
  );
  return (value, index) => {
    if (!visible.has(index)) return "";
    const d = new Date(value + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  };
}

/** Color for a diverging correlation value in [-1, 1]. */
export function corrColor(v) {
  if (v == null || Number.isNaN(v)) return "rgba(120,120,120,0.25)";
  const x = Math.max(-1, Math.min(1, v));
  // positive: teal-ish; negative: red/orange
  if (x >= 0) {
    const alpha = 0.15 + 0.75 * x;
    return `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
  } else {
    const alpha = 0.15 + 0.75 * Math.abs(x);
    return `rgba(239, 68, 68, ${alpha.toFixed(3)})`;
  }
}

/** Color for a diverging % return cell (stress tests). */
export function returnColor(v) {
  if (v == null || Number.isNaN(v)) return "transparent";
  if (v >= 0) {
    const a = Math.min(0.7, 0.1 + Math.abs(v) * 4);
    return `rgba(34, 197, 94, ${a.toFixed(3)})`;
  } else {
    const a = Math.min(0.7, 0.1 + Math.abs(v) * 4);
    return `rgba(239, 68, 68, ${a.toFixed(3)})`;
  }
}

/** URL hash state encoding / decoding. */
export function encodeUrlState(state) {
  const params = new URLSearchParams();
  if (state.tickers) params.set("t", state.tickers);
  if (state.weights) params.set("w", state.weights);
  if (state.lookback) params.set("lb", state.lookback);
  if (state.confidence) params.set("c", state.confidence);
  if (state.tab) params.set("tab", state.tab);
  return params.toString();
}

export function decodeUrlState() {
  const h = window.location.hash.replace(/^#/, "");
  const params = new URLSearchParams(h);
  const out = {};
  if (params.get("t")) out.tickers = params.get("t");
  if (params.get("w")) out.weights = params.get("w");
  if (params.get("lb")) out.lookback = params.get("lb");
  if (params.get("c")) out.confidence = params.get("c");
  if (params.get("tab")) out.tab = params.get("tab");
  return out;
}

/** Shift an ISO date string by N days (approx — chart-only use). */
export function isoFormatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
