import { useMemo } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { binReturns, normalPDF } from "../utils";

function HistogramTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="mono">{(d.x * 100).toFixed(2)}%</p>
      <p>Count: {d.count}</p>
      {d.normal != null && <p>Normal: {d.normal.toFixed(1)}</p>}
    </div>
  );
}

export default function ReturnHistogram({ data, confidence }) {
  const { timeseries, metrics } = data;
  const varValue = metrics[`var_${confidence}`];

  const chartData = useMemo(() => {
    const returns = timeseries.daily_returns;
    const numBins = Math.min(80, Math.max(40, Math.ceil(Math.sqrt(returns.length) * 1.5)));
    const bins = binReturns(returns, numBins);
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance =
      returns.reduce((a, b) => a + (b - mean) ** 2, 0) / (returns.length - 1);
    const std = Math.sqrt(variance);
    const binWidth = bins.length > 1 ? bins[1].x - bins[0].x : 0.001;

    return bins.map((bin) => ({
      ...bin,
      normal: normalPDF(bin.x, mean, std) * returns.length * binWidth,
      isInTail: bin.x <= varValue,
    }));
  }, [timeseries.daily_returns, varValue]);

  const varLineX = useMemo(() => {
    if (!chartData.length) return 0;
    let closest = chartData[0];
    let minDist = Math.abs(chartData[0].x - varValue);
    for (const bin of chartData) {
      const dist = Math.abs(bin.x - varValue);
      if (dist < minDist) {
        minDist = dist;
        closest = bin;
      }
    }
    return closest.x;
  }, [chartData, varValue]);

  return (
    <div className="glass chart-panel">
      <div className="chart-header">
        <h3>Return Distribution</h3>
        <span className="chart-tag mono">
          VaR {confidence}% = {(varValue * 100).toFixed(2)}%
        </span>
      </div>
      <ResponsiveContainer width="100%" height={360}>
        <ComposedChart
          data={chartData}
          margin={{ top: 20, right: 20, bottom: 20, left: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--grid-line)"
            vertical={false}
          />
          <XAxis
            dataKey="x"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(v) => `${(v * 100).toFixed(1)}%`}
            stroke="var(--text-dim)"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
            tickCount={10}
          />
          <YAxis
            stroke="var(--text-dim)"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
            allowDecimals={false}
          />
          <Tooltip content={<HistogramTooltip />} />
          <Bar dataKey="count" isAnimationActive={false} barSize={8}>
            {chartData.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.isInTail
                    ? "rgba(239, 68, 68, 0.75)"
                    : "rgba(94, 234, 212, 0.55)"
                }
                stroke={
                  entry.isInTail
                    ? "rgba(239, 68, 68, 0.9)"
                    : "rgba(94, 234, 212, 0.7)"
                }
                strokeWidth={0.5}
              />
            ))}
          </Bar>
          <Line
            dataKey="normal"
            type="monotone"
            dot={false}
            stroke="var(--accent-2)"
            strokeWidth={2}
            strokeDasharray="6 3"
            name="Normal fit"
          />
          <ReferenceLine
            x={varLineX}
            stroke="#ef4444"
            strokeWidth={2}
            strokeDasharray="8 4"
            label={{
              value: `VaR ${confidence}%`,
              position: "top",
              fill: "#ef4444",
              fontSize: 12,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: "rgba(94, 234, 212, 0.55)" }} />
          Returns
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: "rgba(239, 68, 68, 0.75)" }} />
          ES tail ({confidence}%)
        </span>
        <span className="legend-item">
          <span
            className="legend-line"
            style={{ borderColor: "var(--accent-2)" }}
          />
          Normal distribution
        </span>
      </div>
    </div>
  );
}
