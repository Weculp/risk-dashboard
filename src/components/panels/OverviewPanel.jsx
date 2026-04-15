import MetricCards from "../MetricCards";
import ReturnHistogram from "../ReturnHistogram";
import CumulativeChart from "../CumulativeChart";
import RollingVolChart from "../RollingVolChart";
import WorstBestTable from "../WorstBestTable";

export default function OverviewPanel({ data, confidence }) {
  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Portfolio Overview</h2>
          <p>
            Core risk metrics for your portfolio over the selected lookback.
            VaR and ES update with the confidence selector above.
          </p>
        </div>
        <span className="chart-tag chart-tag-info mono">
          {data.tickers.join(" · ")} &nbsp;|&nbsp; {data.lookback} trading days
        </span>
      </div>

      <MetricCards data={data} confidence={confidence} />

      <div className="charts-grid">
        <ReturnHistogram data={data} confidence={confidence} />
        <CumulativeChart data={data} />
      </div>

      <RollingVolChart data={data} />

      <WorstBestTable data={data} />
    </>
  );
}
