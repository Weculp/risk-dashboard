import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { fmtPct, isoFormatDate, sparseTickFormatter } from "../../utils";

function DDTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="tooltip-date">{isoFormatDate(label)}</p>
      <div className="tooltip-row">
        <span style={{ color: "var(--red)" }}>Drawdown</span>
        <span>{(payload[0]?.value ?? 0).toFixed(2)}%</span>
      </div>
    </div>
  );
}

export default function DrawdownsPanel({ data }) {
  const dd = data.drawdown_analytics;
  const { metrics, timeseries } = data;

  const chartData = useMemo(
    () =>
      timeseries.dates.map((date, i) => ({
        date,
        drawdown: (timeseries.drawdown[i] || 0) * 100,
      })),
    [timeseries],
  );

  const tickFn = useMemo(
    () => sparseTickFormatter(timeseries.dates, 8),
    [timeseries.dates],
  );

  if (!dd) return <div className="empty-state">Drawdown analytics not available.</div>;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Drawdown Deep-Dive</h2>
          <p>
            Peak-to-trough declines ranked, with recovery time. Underwater time % tells
            you how often you were nursing losses, not just the worst moment. CDaR₉₅
            averages the worst 5% of drawdown depths — a smoother, more robust sibling
            of Max Drawdown.
          </p>
        </div>
      </div>

      <div className="metric-cards">
        <div className="glass metric-card metric-accent-orange">
          <div className="metric-label">Max Drawdown</div>
          <div className="metric-value mono">{fmtPct(metrics.max_drawdown)}</div>
          <div className="metric-desc">{metrics.max_drawdown_start} → {metrics.max_drawdown_end}</div>
        </div>
        <div className="glass metric-card metric-accent-red">
          <div className="metric-label">CDaR (95%)</div>
          <div className="metric-value mono">{fmtPct(dd.cdar_95)}</div>
          <div className="metric-desc">Avg of worst 5% DD depths</div>
        </div>
        <div className="glass metric-card metric-accent-yellow">
          <div className="metric-label">Avg Drawdown</div>
          <div className="metric-value mono">{fmtPct(dd.avg_drawdown)}</div>
          <div className="metric-desc">Mean of negative DDs</div>
        </div>
        <div className="glass metric-card metric-accent-blue">
          <div className="metric-label">Underwater Time</div>
          <div className="metric-value mono">{dd.underwater_pct?.toFixed(1)}%</div>
          <div className="metric-desc">% of days not at ATH</div>
        </div>
        <div className="glass metric-card metric-accent-purple">
          <div className="metric-label">DD Episodes</div>
          <div className="metric-value mono">{dd.n_episodes}</div>
          <div className="metric-desc">Distinct drawdown periods</div>
        </div>
        <div className="glass metric-card metric-accent-cyan">
          <div className="metric-label">Ulcer Index</div>
          <div className="metric-value mono">{metrics.ulcer_index?.toFixed(2)}</div>
          <div className="metric-desc">RMS drawdown (%)</div>
        </div>
      </div>

      <div className="glass chart-panel">
        <div className="chart-header">
          <h3>Underwater Plot</h3>
          <span className="chart-tag mono">MDD = {fmtPct(metrics.max_drawdown)}</span>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <defs>
              <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--red)" stopOpacity={0.05} />
                <stop offset="100%" stopColor="var(--red)" stopOpacity={0.35} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" vertical={false} />
            <XAxis dataKey="date" tickFormatter={tickFn}
              stroke="var(--text-dim)" fontSize={11}
              fontFamily="'JetBrains Mono', monospace"
              interval="preserveStartEnd" />
            <YAxis tickFormatter={(v) => `${v.toFixed(0)}%`}
              stroke="var(--text-dim)" fontSize={11}
              fontFamily="'JetBrains Mono', monospace" domain={["dataMin", 0]} />
            <Tooltip content={<DDTooltip />} cursor={{ stroke: "var(--red)", strokeDasharray: "4 4" }} />
            <ReferenceLine y={(dd.cdar_95 || 0) * 100} stroke="var(--orange)" strokeDasharray="5 3"
              label={{ value: "CDaR 95%", fill: "var(--orange)", fontSize: 10, position: "left" }} />
            <Area dataKey="drawdown" type="monotone" stroke="var(--red)" strokeWidth={1.5}
              fill="url(#ddFill)" dot={false} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="glass panel">
        <div className="panel-header">
          <h3>Top 5 Drawdown Episodes</h3>
          <span className="panel-subtitle mono">Peak → trough → recovery</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Peak</th>
                <th>Trough</th>
                <th>Recovery</th>
                <th style={{ textAlign: "right" }}>Depth</th>
                <th style={{ textAlign: "right" }}>Peak→Trough (days)</th>
                <th style={{ textAlign: "right" }}>Recovery (days)</th>
                <th style={{ textAlign: "right" }}>Total (days)</th>
              </tr>
            </thead>
            <tbody>
              {(dd.top_drawdowns || []).map((d, i) => (
                <tr key={i}>
                  <td className="td-mute">{i + 1}</td>
                  <td className="td-label">{isoFormatDate(d.peak_date)}</td>
                  <td className="td-label">{isoFormatDate(d.trough_date)}</td>
                  <td className="td-label">
                    {d.recovered ? isoFormatDate(d.end_date) : (
                      <span className="td-badge td-badge-yellow">ongoing</span>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }} className="td-neg">{fmtPct(d.depth)}</td>
                  <td style={{ textAlign: "right" }}>{d.time_to_trough_days}</td>
                  <td style={{ textAlign: "right" }}>{d.recovery_days ?? <span className="td-mute">—</span>}</td>
                  <td style={{ textAlign: "right" }}>{d.duration_days}</td>
                </tr>
              ))}
              {(dd.top_drawdowns || []).length === 0 && (
                <tr><td colSpan={8} className="td-mute" style={{ textAlign: "center" }}>No distinct drawdown episodes found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
