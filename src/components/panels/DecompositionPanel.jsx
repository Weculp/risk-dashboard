import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { fmtPct, fmtPctUnsigned, corrColor } from "../../utils";

function ComponentTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass chart-tooltip">
      <p className="mono" style={{ fontWeight: 700, marginBottom: 6 }}>{d.ticker}</p>
      <div className="tooltip-row"><span>Weight</span><span>{fmtPctUnsigned(d.weight)}</span></div>
      <div className="tooltip-row"><span>Ann. Vol</span><span>{fmtPctUnsigned(d.ann_vol)}</span></div>
      <div className="tooltip-row"><span>Marginal VaR</span><span>{fmtPct(d.marginal_var_95)}</span></div>
      <div className="tooltip-row"><span>Component VaR</span><span>{fmtPct(d.component_var_95)}</span></div>
      <div className="tooltip-row"><span>Risk Contrib</span><span>{d.risk_contribution_pct?.toFixed(1)}%</span></div>
    </div>
  );
}

export default function DecompositionPanel({ data }) {
  const dec = data.decomposition;

  if (!dec || !dec.available) {
    return (
      <div className="empty-state">
        <h4>Single-asset portfolio</h4>
        <p>Decomposition analytics require at least two tickers. Add more assets to see component VaR, correlation, and diversification metrics.</p>
      </div>
    );
  }

  const { tickers, per_asset, correlation_matrix } = dec;
  const n = tickers.length;

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Portfolio Decomposition</h2>
          <p>
            Which holdings are actually driving your portfolio's risk?
            Component VaR (Euler decomposition) splits total portfolio VaR by asset.
            Correlations show whether your holdings truly diversify.
            Diversification Ratio and Effective N quantify it.
          </p>
        </div>
      </div>

      <div className="metric-cards">
        <div className="glass metric-card metric-accent-cyan">
          <div className="metric-label">Diversification Ratio</div>
          <div className="metric-value mono">{dec.diversification_ratio?.toFixed(3)}</div>
          <div className="metric-desc">Σw·σ / σ<sub>p</sub> — higher = more diversified</div>
        </div>
        <div className="glass metric-card metric-accent-blue">
          <div className="metric-label">Effective N (HHI)</div>
          <div className="metric-value mono">{dec.effective_n_hhi?.toFixed(2)}</div>
          <div className="metric-desc">1 / Σw² — equivalent # of equal-weight bets</div>
        </div>
        <div className="glass metric-card metric-accent-purple">
          <div className="metric-label">Effective N (Entropy)</div>
          <div className="metric-value mono">{dec.effective_n_entropy?.toFixed(2)}</div>
          <div className="metric-desc">exp(−Σw·ln w)</div>
        </div>
        <div className="glass metric-card metric-accent-red">
          <div className="metric-label">Portfolio Ann. Vol</div>
          <div className="metric-value mono">{fmtPctUnsigned(dec.portfolio_ann_vol)}</div>
          <div className="metric-desc">Measured vs weighted-avg</div>
        </div>
      </div>

      <div className="glass chart-panel">
        <div className="chart-header">
          <h3>Component VaR (95%)</h3>
          <span className="panel-subtitle mono">How much each holding contributes to portfolio VaR</span>
        </div>
        <ResponsiveContainer width="100%" height={Math.max(220, 60 * n)}>
          <BarChart
            data={per_asset}
            layout="vertical"
            margin={{ top: 10, right: 30, bottom: 20, left: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(v) => `${(v * 100).toFixed(2)}%`}
              stroke="var(--text-dim)"
              fontSize={11}
              fontFamily="'JetBrains Mono', monospace"
            />
            <YAxis
              dataKey="ticker"
              type="category"
              stroke="var(--text-dim)"
              fontSize={12}
              fontFamily="'JetBrains Mono', monospace"
              width={90}
            />
            <Tooltip content={<ComponentTooltip />} cursor={{ fill: "var(--accent-soft)" }} />
            <Bar dataKey="component_var_95" isAnimationActive={false} radius={[0, 6, 6, 0]}>
              {per_asset.map((_, i) => (
                <Cell key={i} fill="rgba(239, 68, 68, 0.75)" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="charts-grid">
        <div className="glass panel">
          <div className="panel-header">
            <h3>Per-Asset Breakdown</h3>
            <span className="panel-subtitle mono">Weights, vols, and risk contribution</span>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th style={{ textAlign: "right" }}>Weight</th>
                  <th style={{ textAlign: "right" }}>Ann. Vol</th>
                  <th style={{ textAlign: "right" }}>Comp. VaR</th>
                  <th style={{ textAlign: "right" }}>Contrib %</th>
                </tr>
              </thead>
              <tbody>
                {per_asset.map((a) => (
                  <tr key={a.ticker}>
                    <td className="td-label" style={{ fontWeight: 600 }}>{a.ticker}</td>
                    <td style={{ textAlign: "right" }}>{fmtPctUnsigned(a.weight)}</td>
                    <td style={{ textAlign: "right" }}>{fmtPctUnsigned(a.ann_vol)}</td>
                    <td style={{ textAlign: "right" }} className="td-neg">{fmtPct(a.component_var_95)}</td>
                    <td style={{ textAlign: "right" }}>{a.risk_contribution_pct?.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass panel">
          <div className="panel-header">
            <h3>Correlation Matrix</h3>
            <span className="panel-subtitle mono">Pairwise ρ of daily returns. Higher = less diversification.</span>
          </div>
          <div className="heatmap-wrapper">
            <div
              className="heatmap"
              style={{ gridTemplateColumns: `auto repeat(${n}, minmax(48px, 1fr))` }}
            >
              {/* Header row */}
              <div />
              {tickers.map((t) => (
                <div key={"h" + t} className="heatmap-label">{t}</div>
              ))}
              {/* Body */}
              {correlation_matrix.map((row, i) => (
                <>
                  <div key={"l" + tickers[i]} className="heatmap-label heatmap-label-row">{tickers[i]}</div>
                  {row.map((v, j) => (
                    <div
                      key={`c${i}-${j}`}
                      className="heatmap-cell mono"
                      style={{ background: corrColor(v) }}
                      title={`${tickers[i]} × ${tickers[j]} : ${v?.toFixed(3)}`}
                    >
                      {v != null ? v.toFixed(2) : "—"}
                    </div>
                  ))}
                </>
              ))}
            </div>
          </div>
          <div className="chart-legend" style={{ marginTop: 12 }}>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: corrColor(1) }} />
              ρ = +1
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: corrColor(0) }} />
              ρ = 0
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: corrColor(-1) }} />
              ρ = −1
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
