import { useMemo } from "react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { sparseTickFormatter } from "../utils";

function CumTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="tooltip-date">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="mono">
          {p.name}: {p.value?.toFixed(2)}%
        </p>
      ))}
    </div>
  );
}

export default function CumulativeChart({ data }) {
  const { timeseries, metrics } = data;

  const chartData = useMemo(
    () =>
      timeseries.dates.map((date, i) => ({
        date,
        cumReturn: ((timeseries.cumulative_returns[i] || 1) - 1) * 100,
        drawdown: (timeseries.drawdown[i] || 0) * 100,
      })),
    [timeseries],
  );

  const tickFn = useMemo(
    () => sparseTickFormatter(timeseries.dates, 7),
    [timeseries.dates],
  );

  return (
    <div className="glass chart-panel">
      <div className="chart-header">
        <h3>Cumulative Returns & Drawdown</h3>
        <span className="chart-tag mono">
          MDD {(metrics.max_drawdown * 100).toFixed(2)}%
        </span>
      </div>
      <ResponsiveContainer width="100%" height={360}>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--grid-line)"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tickFormatter={tickFn}
            stroke="var(--text-dim)"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
            interval="preserveStartEnd"
          />
          <YAxis
            yAxisId="left"
            tickFormatter={(v) => `${v.toFixed(0)}%`}
            stroke="var(--accent)"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={(v) => `${v.toFixed(0)}%`}
            stroke="#ef4444"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
            domain={["dataMin", 0]}
          />
          <Tooltip content={<CumTooltip />} />
          <Area
            yAxisId="right"
            dataKey="drawdown"
            type="monotone"
            fill="rgba(239, 68, 68, 0.12)"
            stroke="#ef4444"
            strokeWidth={1}
            name="Drawdown"
            dot={false}
            isAnimationActive={false}
          />
          <Line
            yAxisId="left"
            dataKey="cumReturn"
            type="monotone"
            dot={false}
            stroke="var(--accent)"
            strokeWidth={2}
            name="Cumulative Return"
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: "var(--accent)" }} />
          Cumulative return
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: "rgba(239, 68, 68, 0.5)" }} />
          Drawdown (underwater)
        </span>
      </div>
    </div>
  );
}
