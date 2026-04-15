import { useState } from "react";
import { fmtPct } from "../../utils";

const HORIZONS = ["1d", "1w", "1m", "1q", "1y"];
const HORIZON_LABELS = { "1d": "1 Day", "1w": "1 Week", "1m": "1 Month", "1q": "1 Quarter", "1y": "1 Year" };
const METHODS = [
  { key: "historical",     label: "Historical",      hint: "Empirical percentile of past returns" },
  { key: "parametric",     label: "Parametric",      hint: "Gaussian (μ + σ·zα)" },
  { key: "cornish_fisher", label: "Cornish-Fisher",  hint: "Gaussian adjusted for skew + kurtosis" },
  { key: "garch_fhs",      label: "GARCH-FHS",       hint: "Filtered Historical Simulation via GJR-GARCH" },
  { key: "bootstrap",      label: "Bootstrap",       hint: "Resample-based; shows 95% CI on VaR estimate" },
];
const CONFIDENCES = ["90", "95", "99"];

export default function VarMatrixPanel({ data, confidence: defaultConf }) {
  const [mode, setMode] = useState("sqrt_time"); // "sqrt_time" | "overlapping"
  const [showES, setShowES] = useState(false);
  const [conf, setConf] = useState(defaultConf);

  const matrix = data.var_matrix;
  if (!matrix) return <div className="empty-state">VaR matrix not available.</div>;

  const valueAt = (horizon, method) => {
    const horizonData = matrix.horizons[horizon];
    if (!horizonData) return null;

    if (mode === "sqrt_time") {
      return horizonData.sqrt_time?.[conf]?.[method] || null;
    } else {
      // Overlapping only supports historical
      const overlap = horizonData.overlapping?.[conf];
      if (!overlap) return null;
      if (method === "historical") {
        return {
          ...overlap.historical,
          sample_size: overlap.sample_size,
        };
      }
      return null; // other methods not applicable to overlapping mode
    }
  };

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>VaR Matrix</h2>
          <p>
            Multi-horizon, multi-methodology VaR and Expected Shortfall at your chosen confidence level.
            Two scaling modes let you see where the textbook √time rule diverges from
            honest overlapping T-day returns — divergence is a fat-tails / serial-dependence
            signal.
          </p>
        </div>
      </div>

      <div className="glass panel">
        <div className="matrix-toggle-row">
          <div className="btn-group" role="group" aria-label="Scaling mode">
            <button
              className={`btn ${mode === "sqrt_time" ? "btn-active" : ""}`}
              onClick={() => setMode("sqrt_time")}
              title="Scale 1-day VaR by √T. Assumes iid returns; underestimates tails under vol clustering."
            >√Time scaling</button>
            <button
              className={`btn ${mode === "overlapping" ? "btn-active" : ""}`}
              onClick={() => setMode("overlapping")}
              title="Compute VaR from actual T-day overlapping compound returns. Honest but needs long samples."
            >Overlapping T-day</button>
          </div>
          <div className="btn-group" role="group" aria-label="Confidence">
            {CONFIDENCES.map(c => (
              <button
                key={c}
                className={`btn ${conf === c ? "btn-active" : ""}`}
                onClick={() => setConf(c)}
              >{c}%</button>
            ))}
          </div>
          <button
            className={`btn ${showES ? "btn-active" : ""}`}
            onClick={() => setShowES(!showES)}
            title="Toggle Expected Shortfall (CVaR) instead of VaR"
          >
            Show: {showES ? "ES (CVaR)" : "VaR"}
          </button>
        </div>

        <div className="var-matrix-wrapper">
          <table className="var-matrix">
            <thead>
              <tr>
                <th className="var-matrix-row-head">Method ↓ / Horizon →</th>
                {HORIZONS.map(h => (
                  <th key={h}>{HORIZON_LABELS[h]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {METHODS.map(m => (
                <tr key={m.key}>
                  <td className="var-matrix-row-head" title={m.hint}>{m.label}</td>
                  {HORIZONS.map(h => {
                    const v = valueAt(h, m.key);
                    if (!v) {
                      return <td key={h} className="var-matrix-na">—</td>;
                    }
                    const metric = showES ? v.es : v.var;
                    return (
                      <td key={h} className="var-matrix-cell var-matrix-cell-bad">
                        {fmtPct(metric)}
                        {!showES && v.ci_low != null && v.ci_high != null && (
                          <span className="var-matrix-ci">
                            [{fmtPct(v.ci_low)}, {fmtPct(v.ci_high)}]
                          </span>
                        )}
                        {v.sample_size != null && (
                          <span className="var-matrix-ci">n = {v.sample_size}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="chart-legend" style={{ marginTop: 16 }}>
          <span className="legend-item">
            <strong style={{ color: "var(--text-dim)" }}>Reading:</strong>
            &nbsp;negative numbers = losses at the chosen quantile.
          </span>
          <span className="legend-item" style={{ marginLeft: "auto", color: "var(--text-faint)" }}>
            Bootstrap shows 95% CI; overlapping shows sample size
          </span>
        </div>
      </div>

      <div className="glass panel">
        <div className="panel-header">
          <h3>Method notes</h3>
        </div>
        <div className="infoline">
          <span className="infoline-label">Historical</span>
          <span className="infoline-value">Pure empirical percentile — no distributional assumption. Limited to the worst observed event.</span>
        </div>
        <div className="infoline">
          <span className="infoline-label">Parametric</span>
          <span className="infoline-value">Assumes normality. Underestimates tails for almost every financial return series.</span>
        </div>
        <div className="infoline">
          <span className="infoline-label">Cornish-Fisher</span>
          <span className="infoline-value">Normal VaR adjusted for skew and excess kurtosis via a 4th-order expansion.</span>
        </div>
        <div className="infoline">
          <span className="infoline-label">GARCH-FHS</span>
          <span className="infoline-value">Filtered Historical Simulation: μ<sub>t+1</sub> + σ<sub>t+1</sub>·Q<sub>α</sub>(standardized residuals). Captures vol clustering.</span>
        </div>
        <div className="infoline">
          <span className="infoline-label">Bootstrap</span>
          <span className="infoline-value">500 resamples; reports mean VaR and a 95% confidence interval around the estimate itself.</span>
        </div>
      </div>
    </>
  );
}
