import { fmtPct, returnColor, isoFormatDate } from "../../utils";

export default function StressPanel({ data }) {
  const stress = data.stress_test || [];
  const avail = stress.filter((s) => s.available);
  const notAvail = stress.filter((s) => !s.available);

  // Summary: worst scenario
  const worst = avail.reduce(
    (acc, s) => (s.portfolio_return < (acc?.portfolio_return ?? 0) ? s : acc),
    null,
  );

  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Historical Stress Scenarios</h2>
          <p>
            What would your <em>current</em> portfolio have done during past market shocks?
            Each card reconstructs the windowed cumulative return of your weights
            across that historical event. Scenarios outside your data history are marked n/a.
          </p>
        </div>
        {worst && (
          <span className="chart-tag">
            Worst: {worst.name} &middot; {fmtPct(worst.portfolio_return)}
          </span>
        )}
      </div>

      <div className="stress-grid">
        {avail.map((sc) => (
          <div key={sc.key} className="glass stress-card">
            <div>
              <div className="stress-title">{sc.name}</div>
              <div className="stress-date mono">
                {isoFormatDate(sc.window_start)} → {isoFormatDate(sc.window_end)}
              </div>
            </div>
            <div
              className={`stress-return ${sc.portfolio_return < 0 ? "stress-return-neg" : "stress-return-pos"}`}
              style={{
                background: returnColor(sc.portfolio_return),
                padding: "6px 10px",
                borderRadius: 6,
                display: "inline-block",
              }}
            >
              {fmtPct(sc.portfolio_return)}
            </div>
            <div className="stress-breakdown">
              <span>Worst day: <strong>{fmtPct(sc.worst_day)}</strong></span>
            </div>
            {sc.per_asset?.length > 1 && (
              <div className="stress-breakdown">
                {sc.per_asset.map((a) => (
                  <span key={a.ticker} className="stress-breakdown-chip">
                    {a.ticker}: {fmtPct(a.return)}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {notAvail.map((sc) => (
          <div key={sc.key} className="glass stress-card stress-card-na">
            <div>
              <div className="stress-title">{sc.name}</div>
              <div className="stress-date mono">{sc.date}</div>
            </div>
            <div className="stress-return" style={{ color: "var(--text-faint)" }}>
              n/a
            </div>
            <div className="stress-breakdown">Scenario predates ticker history</div>
          </div>
        ))}
      </div>

      {avail.length === 0 && (
        <div className="empty-state">
          <h4>No stress scenarios in range</h4>
          <p>None of the curated historical shocks fall within your tickers' available history.</p>
        </div>
      )}
    </>
  );
}
