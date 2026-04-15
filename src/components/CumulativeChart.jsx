import { useMemo } from "react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Brush,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { sparseTickFormatter, isoFormatDate } from "../utils";

function CumTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="tooltip-date">{isoFormatDate(label)}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="tooltip-row">
          <span style={{ color: p.color }}>{p.name}</span>
          <span>{p.value?.toFixed(2)}%</span>
        </div>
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

  // Reference line at MDD trough
  const mddTroughDate = metrics.max_drawdown_end;

  return (
    <div className="glass chart-panel">
      <div className="chart-header">
        <h3>Cumulative Returns & Drawdown</h3>
        <span className="chart-tag mono">
          MDD {(metrics.max_drawdown * 100).toFixed(2)}%
        </span>
      </div>
      <ResponsiveContainer width="100%" height={420}>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 20, bottom: 50, left: 10 }}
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
            stroke="var(--red)"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
            domain={["dataMin", 0]}
          />
          <Tooltip content={<CumTooltip />} cursor={{ stroke: "var(--accent)", strokeDasharray: "4 4" }} />
          <Area
            yAxisId="right"
            dataKey="drawdown"
            type="monotone"
            fill="rgba(239, 68, 68, 0.14)"
            stroke="var(--red)"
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
          {mddTroughDate && (
            <ReferenceLine
              yAxisId="left"
              x={mddTroughDate}
              stroke="var(--red)"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              label={{ value: "MDD", fill: "var(--red)", fontSize: 10, position: "top" }}
            />
          )}
          <Brush
            dataKey="date"
            height={26}
            stroke="var(--accent)"
            travellerWidth={8}
            tickFormatter={tickFn}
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
        <span className="legend-item" style={{ marginLeft: "auto", color: "var(--text-faint)" }}>
          Drag the brush below to zoom
        </span>
      </div>
    </div>
  );
}
