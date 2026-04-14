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
  if (value == null || isNaN(value)) return "---";
  const pct = (value * 100).toFixed(decimals);
  return value >= 0 ? `+${pct}%` : `${pct}%`;
}

/** Format a number to fixed decimals. */
export function fmtNum(value, decimals = 4) {
  if (value == null || isNaN(value)) return "---";
  return value >= 0 ? `+${value.toFixed(decimals)}` : value.toFixed(decimals);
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
