import { useState, useEffect, useCallback } from "react";
import { fetchRiskMetrics } from "./api";
import Header from "./components/Header";
import MetricCards from "./components/MetricCards";
import ReturnHistogram from "./components/ReturnHistogram";
import CumulativeChart from "./components/CumulativeChart";
import RollingVolChart from "./components/RollingVolChart";

const LOOKBACK_MAP = { "1Y": 252, "3Y": 756, "5Y": 1260 };

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("risk-dash-theme") || "dark",
  );
  const [tickers, setTickers] = useState("SPY");
  const [weights, setWeights] = useState("1");
  const [lookback, setLookback] = useState("1Y");
  const [confidence, setConfidence] = useState("95");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("risk-dash-theme", theme);
  }, [theme]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchRiskMetrics(
        tickers,
        weights,
        LOOKBACK_MAP[lookback],
      );
      setData(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [tickers, weights, lookback]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePortfolioChange = (newTickers, newWeights) => {
    setTickers(newTickers);
    setWeights(newWeights);
  };

  const toggleTheme = () =>
    setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <div className="app">
      <Header
        tickers={tickers}
        weights={weights}
        onPortfolioChange={handlePortfolioChange}
        lookback={lookback}
        onLookbackChange={setLookback}
        confidence={confidence}
        onConfidenceChange={setConfidence}
        onSubmit={loadData}
        theme={theme}
        onToggleTheme={toggleTheme}
        loading={loading}
      />

      {error && <div className="error-banner">{error}</div>}

      {loading && !data && (
        <div className="loading-state">
          <div className="spinner" />
          <p>Fetching risk metrics&hellip;</p>
        </div>
      )}

      {data && (
        <>
          <MetricCards data={data} confidence={confidence} />
          <div className="charts-grid">
            <ReturnHistogram data={data} confidence={confidence} />
            <CumulativeChart data={data} />
          </div>
          <RollingVolChart data={data} />
        </>
      )}
    </div>
  );
}
