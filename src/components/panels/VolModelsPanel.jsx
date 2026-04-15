import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { sparseTickFormatter, isoFormatDate, fmtPctUnsigned } from "../../utils";

function VolOverlayTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass chart-tooltip">
      <p className="tooltip-date">{isoFormatDate(label)}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="tooltip-row">
          <span style={{ color: p.color }}>{p.name}</span>
          <span>{p.value != null ? `${p.value.toFixed(2)}%` : "—"}</span>
        </div>
      ))}
    </div>
  );
}

export default function VolModelsPanel({ data }) {
  const vm = data.volatility_models;
  const [show, setShow] = useState({ rolling: true, ewma: true, garch: true });

  const series = useMemo(() => {
    if (!vm) return [];
    const s = vm.series;
    return data.timeseries.dates.map((date, i) => ({
      date,
      rolling: s.rolling_30d[i] != null ? s.rolling_30d[i] * 100 : null,
      ewma:    s.ewma_094[i]    != null ? s.ewma_094[i]    * 100 : null,
      garch:   s.garch[i]       != null ? s.garch[i]       * 100 : null,
    }));
  }, [vm, data.timeseries.dates]);

  const tickFn = useMemo(
    () => sparseTickFormatter(data.timeseries.dates, 8),
    [data.timeseries.dates],
  );

  if (!vm) return <div className="empty-state">Volatility model data not available.</div>;

  const forecast = vm.forecast_1d_annualized || {};
  const params = vm.garch_params || {};
  const diag = vm.garch_diagnostics || {};

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Volatility Models</h2>
          <p>
            Three estimators of conditional volatility on the same axis. Sample rolling σ
            (naive 30-day std dev) vs. EWMA (λ=0.94, RiskMetrics) vs. GJR-GARCH(1,1) with
            Student-t innovations. GARCH reacts fastest to shocks; the others lag.
          </p>
        </div>
      </div>

      <div className="glass chart-panel">
        <div className="chart-header">
          <h3>Annualized Volatility — Model Comparison</h3>
          <div className="btn-group">
            <button
              className={`btn ${show.rolling ? "btn-active" : ""}`}
              onClick={() => setShow(s => ({ ...s, rolling: !s.rolling }))}
            >Rolling 30d</button>
            <button
              className={`btn ${show.ewma ? "btn-active" : ""}`}
              onClick={() => setShow(s => ({ ...s, ewma: !s.ewma }))}
            >EWMA (0.94)</button>
            <button
              className={`btn ${show.garch ? "btn-active" : ""}`}
              onClick={() => setShow(s => ({ ...s, garch: !s.garch }))}
              disabled={!diag.ok}
            >GJR-GARCH</button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={380}>
          <LineChart data={series} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" vertical={false} />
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
            <Tooltip content={<VolOverlayTooltip />} cursor={{ stroke: "var(--accent)", strokeDasharray: "4 4" }} />
            {show.rolling && (
              <Line dataKey="rolling" type="monotone" dot={false} stroke="var(--yellow)"
                    strokeWidth={1.5} name="Rolling 30d" connectNulls isAnimationActive={false} />
            )}
            {show.ewma && (
              <Line dataKey="ewma" type="monotone" dot={false} stroke="var(--accent-2)"
                    strokeWidth={1.75} name="EWMA 0.94" connectNulls isAnimationActive={false} />
            )}
            {show.garch && (
              <Line dataKey="garch" type="monotone" dot={false} stroke="var(--accent)"
                    strokeWidth={2} name="GJR-GARCH" connectNulls isAnimationActive={false} />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="charts-grid">
        <div className="glass panel">
          <div className="panel-header">
            <h3>1-Day Forecasts (Annualized)</h3>
            <span className="panel-subtitle mono">Predicted volatility for tomorrow</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">Rolling 30d</span>
            <span className="infoline-value">{fmtPctUnsigned(forecast.rolling_30d)}</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">EWMA (λ=0.94)</span>
            <span className="infoline-value">{fmtPctUnsigned(forecast.ewma_094)}</span>
          </div>
          <div className="infoline">
            <span className="infoline-label">GJR-GARCH</span>
            <span className="infoline-value">
              {diag.ok ? fmtPctUnsigned(forecast.garch) : <em style={{ color: "var(--text-faint)" }}>n/a</em>}
            </span>
          </div>
        </div>

        <div className="glass panel">
          <div className="panel-header">
            <h3>GJR-GARCH Fit</h3>
            <span className="panel-subtitle mono">
              {diag.ok ? "Student-t innovations" : "fit failed — fallback used"}
            </span>
          </div>
          {diag.ok ? (
            <>
              <div className="infoline"><span className="infoline-label">μ (mean)</span><span className="infoline-value">{params.mu?.toExponential(3)}</span></div>
              <div className="infoline"><span className="infoline-label">ω (omega)</span><span className="infoline-value">{params.omega?.toExponential(3)}</span></div>
              <div className="infoline"><span className="infoline-label">α (ARCH)</span><span className="infoline-value">{params["alpha[1]"]?.toFixed(4)}</span></div>
              <div className="infoline"><span className="infoline-label">γ (asymmetry)</span><span className="infoline-value">{params["gamma[1]"]?.toFixed(4)}</span></div>
              <div className="infoline"><span className="infoline-label">β (persistence)</span><span className="infoline-value">{params["beta[1]"]?.toFixed(4)}</span></div>
              <div className="infoline"><span className="infoline-label">ν (t-df)</span><span className="infoline-value">{params.nu?.toFixed(2)}</span></div>
              <div className="infoline"><span className="infoline-label">LogLik / AIC / BIC</span>
                <span className="infoline-value">{diag.loglik?.toFixed(1)} / {diag.aic?.toFixed(1)} / {diag.bic?.toFixed(1)}</span>
              </div>
              <div className="infoline">
                <span className="infoline-label">Persistence (α + γ/2 + β)</span>
                <span className="infoline-value">
                  {((params["alpha[1]"] || 0) + (params["gamma[1]"] || 0) / 2 + (params["beta[1]"] || 0)).toFixed(4)}
                </span>
              </div>
            </>
          ) : (
            <div className="empty-state" style={{ padding: 16 }}>
              GARCH fit unavailable. Fallback: rolling-30d vol with zero-mean residuals.
              {diag.error && <div style={{ fontSize: "0.72rem", marginTop: 8, color: "var(--text-faint)" }}>{diag.error}</div>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
