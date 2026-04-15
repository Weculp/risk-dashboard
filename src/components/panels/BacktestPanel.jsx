import { useMemo, useState } from "react";
import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { sparseTickFormatter, isoFormatDate, fmtPct } from "../../utils";

function ExceedTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="tooltip-date">{isoFormatDate(label)}</p>
      {payload.map((p) => (
        <div key={p.name} className="tooltip-row">
          <span style={{ color: p.color }}>{p.name}</span>
          <span>{p.value != null ? `${(p.value * 100).toFixed(2)}%` : "—"}</span>
        </div>
      ))}
    </div>
  );
}

function QQTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="glass chart-tooltip">
      <div className="tooltip-row"><span>Theoretical</span><span>{(d.theo * 100).toFixed(3)}%</span></div>
      <div className="tooltip-row"><span>Empirical</span><span>{(d.emp * 100).toFixed(3)}%</span></div>
    </div>
  );
}

function TrafficLight({ zone }) {
  const cls = `traffic-light tl-${zone}`;
  return (
    <span className={cls}>
      <span className="tl-dot" />
      {zone === "green" && "Green — model OK"}
      {zone === "yellow" && "Yellow — warning"}
      {zone === "red" && "Red — reject model"}
      {zone === "n/a" && "Insufficient data"}
    </span>
  );
}

export default function BacktestPanel({ data }) {
  const bt = data.backtest;
  const diag = data.diagnostics;
  const { timeseries } = data;
  const [level, setLevel] = useState("95");

  const bin = level === "95" ? bt?.var_95 : bt?.var_99;

  const alpha = level === "95" ? 0.05 : 0.01;
  const varLevel = bin?.var_level ?? 0;

  const chartData = useMemo(() => {
    const breachSet = new Set(bin?.breach_indices || []);
    return timeseries.dates.map((date, i) => ({
      date,
      r: timeseries.daily_returns[i],
      breach: breachSet.has(i) ? timeseries.daily_returns[i] : null,
    }));
  }, [bin, timeseries]);

  const tickFn = useMemo(
    () => sparseTickFormatter(timeseries.dates, 8),
    [timeseries.dates],
  );

  if (!bt) return <div className="empty-state">Backtest not available.</div>;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Backtest &amp; Diagnostics</h2>
          <p>
            A VaR model is only useful if it's calibrated. Kupiec tests unconditional coverage;
            Christoffersen tests whether breaches cluster in time (they shouldn't). Q-Q vs.
            normal + Jarque-Bera + Hill tail index diagnose the shape of the return
            distribution.
          </p>
        </div>
        <div className="btn-group">
          <button className={`btn ${level === "95" ? "btn-active" : ""}`} onClick={() => setLevel("95")}>95% VaR</button>
          <button className={`btn ${level === "99" ? "btn-active" : ""}`} onClick={() => setLevel("99")}>99% VaR</button>
        </div>
      </div>

      <div className="backtest-row">
        <div className="glass metric-card metric-accent-red">
          <div className="metric-label">Breaches / Expected</div>
          <div className="metric-value mono">{bin.n_breaches} / {(bin.expected_rate * bin.n_obs).toFixed(1)}</div>
          <div className="metric-desc">Observed rate {(bin.observed_rate * 100).toFixed(2)}% vs. expected {(bin.expected_rate * 100).toFixed(2)}%</div>
        </div>
        <div className="glass metric-card metric-accent-cyan">
          <div className="metric-label">Kupiec POF p-value</div>
          <div className="metric-value mono">{bin.kupiec.p_value?.toFixed(4) ?? "—"}</div>
          <div className="metric-desc">
            {bin.kupiec.reject_5pct === null ? "—" : bin.kupiec.reject_5pct ? "Reject H₀ (wrong rate)" : "Cannot reject (OK)"}
          </div>
        </div>
        <div className="glass metric-card metric-accent-blue">
          <div className="metric-label">Christoffersen p-value</div>
          <div className="metric-value mono">{bin.christoffersen.p_value?.toFixed(4) ?? "—"}</div>
          <div className="metric-desc">
            {bin.christoffersen.reject_5pct === null ? "—" : bin.christoffersen.reject_5pct ? "Reject H₀ (clustering)" : "Independent breaches"}
          </div>
        </div>
        <div className="glass metric-card metric-accent-yellow">
          <div className="metric-label">Basel Zone</div>
          <div className="metric-value mono" style={{ fontSize: "1.05rem" }}>
            <TrafficLight zone={bin.basel.zone} />
          </div>
          <div className="metric-desc">Cumulative Binom prob = {bin.basel.p_cumulative?.toFixed(4)}</div>
        </div>
      </div>

      <div className="glass chart-panel">
        <div className="chart-header">
          <h3>Daily Returns vs. VaR Threshold</h3>
          <span className="chart-tag">VaR {level}% = {fmtPct(varLevel)}</span>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" vertical={false} />
            <XAxis dataKey="date" tickFormatter={tickFn}
              stroke="var(--text-dim)" fontSize={11}
              fontFamily="'JetBrains Mono', monospace"
              interval="preserveStartEnd" />
            <YAxis tickFormatter={(v) => `${(v * 100).toFixed(1)}%`}
              stroke="var(--text-dim)" fontSize={11}
              fontFamily="'JetBrains Mono', monospace" />
            <Tooltip content={<ExceedTooltip />} cursor={{ stroke: "var(--accent)", strokeDasharray: "4 4" }} />
            <ReferenceLine y={varLevel} stroke="var(--red)" strokeDasharray="6 3"
              label={{ value: `VaR ${level}%`, fill: "var(--red)", fontSize: 11, position: "insideTopRight" }} />
            <Line dataKey="r" type="linear" stroke="var(--accent-2)" strokeWidth={0.8}
              dot={false} isAnimationActive={false} name="Daily Return" />
            <Scatter dataKey="breach" fill="var(--red)" name="Breach" shape="circle" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="charts-grid">
        <div className="glass chart-panel">
          <div className="chart-header">
            <h3>Q-Q Plot vs. Normal</h3>
            <span className="chart-tag chart-tag-info">
              Deviation from diagonal = non-normality
            </span>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={diag?.qq_plot?.points || []}
              margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
              <XAxis
                type="number"
                dataKey="theo"
                stroke="var(--text-dim)" fontSize={11}
                fontFamily="'JetBrains Mono', monospace"
                tickFormatter={(v) => `${(v * 100).toFixed(1)}%`}
                label={{ value: "Theoretical (Normal)", fill: "var(--text-dim)", fontSize: 11, position: "insideBottom", offset: -5 }}
              />
              <YAxis
                type="number"
                dataKey="emp"
                stroke="var(--text-dim)" fontSize={11}
                fontFamily="'JetBrains Mono', monospace"
                tickFormatter={(v) => `${(v * 100).toFixed(1)}%`}
                label={{ value: "Empirical", angle: -90, fill: "var(--text-dim)", fontSize: 11, position: "insideLeft" }}
              />
              <Tooltip content={<QQTooltip />} />
              <Scatter data={diag?.qq_plot?.points || []} fill="var(--accent)" shape="circle" />
              {diag?.qq_plot?.line && (
                <Line
                  data={[diag.qq_plot.line.from, diag.qq_plot.line.to]}
                  dataKey="y"
                  type="linear"
                  stroke="var(--red)"
                  strokeDasharray="6 3"
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
          <div className="qq-summary">
            <div className="qq-summary-item">
              <span className="qq-summary-label">Jarque-Bera p</span>
              <span className="qq-summary-value">
                {diag?.jarque_bera?.p_value != null ? diag.jarque_bera.p_value.toFixed(4) : "—"}
              </span>
            </div>
            <div className="qq-summary-item">
              <span className="qq-summary-label">Reject normal (5%)</span>
              <span className="qq-summary-value">
                {diag?.jarque_bera?.reject_normal_5pct ? "Yes" : "No"}
              </span>
            </div>
            <div className="qq-summary-item">
              <span className="qq-summary-label">Hill tail α</span>
              <span className="qq-summary-value">
                {diag?.hill_tail_index?.alpha != null ? diag.hill_tail_index.alpha.toFixed(2) : "—"}
              </span>
            </div>
            <div className="qq-summary-item">
              <span className="qq-summary-label">Skew</span>
              <span className="qq-summary-value">
                {data.metrics.skewness?.toFixed(3)}
              </span>
            </div>
            <div className="qq-summary-item">
              <span className="qq-summary-label">Excess Kurt</span>
              <span className="qq-summary-value">
                {data.metrics.kurtosis?.toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        <div className="glass panel">
          <div className="panel-header">
            <h3>Interpretation</h3>
            <span className="panel-subtitle mono">What these tests mean</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Kupiec POF</span>
            <span className="infoline-value">Does the breach rate match α?</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Christoffersen</span>
            <span className="infoline-value">Are breaches independent (no clustering)?</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Basel Zone</span>
            <span className="infoline-value">Green / yellow / red depending on how extreme the breach count is under a Binomial(n, α).</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Q-Q Plot</span>
            <span className="infoline-value">Points curving away from the diagonal at the extremes = fat tails.</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Jarque-Bera</span>
            <span className="infoline-value">p &lt; 0.05 rejects normality. Almost every equity series rejects.</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Hill α</span>
            <span className="infoline-value">Tail index of loss distribution. Gaussian → ∞. Equities often 3–5.</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Transitions</span>
            <span className="infoline-value">
              n₀₀={bin.christoffersen.n00}, n₀₁={bin.christoffersen.n01}, n₁₀={bin.christoffersen.n10}, n₁₁={bin.christoffersen.n11}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
