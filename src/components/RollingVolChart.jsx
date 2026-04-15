import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { sparseTickFormatter, isoFormatDate } from "../utils";

function VolTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="tooltip-date">{isoFormatDate(label)}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="tooltip-row">
          <span style={{ color: p.color }}>{p.name}</span>
          <span>{p.value != null ? `${p.value.toFixed(2)}%` : "---"}</span>
        </div>
      ))}
    </div>
  );
}

export default function RollingVolChart({ data }) {
  const { timeseries } = data;

  const chartData = useMemo(
    () =>
      timeseries.dates.map((date, i) => ({
        date,
        vol:
          timeseries.rolling_volatility_30d[i] != null
            ? timeseries.rolling_volatility_30d[i] * 100
            : null,
      })),
    [timeseries],
  );

  const tickFn = useMemo(
    () => sparseTickFormatter(timeseries.dates, 8),
    [timeseries.dates],
  );

  return (
    <div className="glass chart-panel chart-full-width">
      <div className="chart-header">
        <h3>Rolling 30-Day Volatility (Annualized)</h3>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
        >
          <defs>
            <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-2)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--accent-2)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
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
            tickFormatter={(v) => `${v.toFixed(0)}%`}
            stroke="var(--text-dim)"
            fontSize={11}
            fontFamily="'JetBrains Mono', monospace"
          />
          <Tooltip content={<VolTooltip />} />
          <Area
            dataKey="vol"
            type="monotone"
            stroke="var(--accent-2)"
            strokeWidth={2}
            fill="url(#volGrad)"
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
