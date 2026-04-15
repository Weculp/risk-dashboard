import { fmtPct, isoFormatDate } from "../utils";

export default function WorstBestTable({ data }) {
  const extremes = data.extremes || {};
  const worst = extremes.worst_days || [];
  const best = extremes.best_days || [];

  if (!worst.length && !best.length) return null;

  return (
    <div className="charts-grid">
      <div className="glass panel">
        <div className="panel-header">
          <h3>Worst 10 Days</h3>
          <span className="panel-subtitle mono">Days in the left tail of your return distribution</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th style={{ textAlign: "right" }}>Daily Return</th>
            </tr>
          </thead>
          <tbody>
            {worst.map((d, i) => (
              <tr key={d.date + i}>
                <td className="td-mute">{i + 1}</td>
                <td className="td-label">{isoFormatDate(d.date)}</td>
                <td style={{ textAlign: "right" }} className="td-neg">{fmtPct(d.return)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="glass panel">
        <div className="panel-header">
          <h3>Best 10 Days</h3>
          <span className="panel-subtitle mono">Days in the right tail of your return distribution</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th style={{ textAlign: "right" }}>Daily Return</th>
            </tr>
          </thead>
          <tbody>
            {best.map((d, i) => (
              <tr key={d.date + i}>
                <td className="td-mute">{i + 1}</td>
                <td className="td-label">{isoFormatDate(d.date)}</td>
                <td style={{ textAlign: "right" }} className="td-pos">{fmtPct(d.return)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
