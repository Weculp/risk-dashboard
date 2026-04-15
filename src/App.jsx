import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { fetchRiskMetrics } from "./api";
import Header from "./components/Header";
import Tabs, { TABS } from "./components/Tabs";
import OverviewPanel from "./components/panels/OverviewPanel";
import VarMatrixPanel from "./components/panels/VarMatrixPanel";
import VolModelsPanel from "./components/panels/VolModelsPanel";
import DrawdownsPanel from "./components/panels/DrawdownsPanel";
import DecompositionPanel from "./components/panels/DecompositionPanel";
import BacktestPanel from "./components/panels/BacktestPanel";
import StressPanel from "./components/panels/StressPanel";
import ForwardSimPanel from "./components/panels/ForwardSimPanel";
import { decodeUrlState, encodeUrlState } from "./utils";

const LOOKBACK_MAP = {
  "1Y": 252,
  "3Y": 756,
  "5Y": 1260,
  "10Y": 2520,
  "20Y": 5040,
};

export default function App() {
  const initialUrl = useMemo(() => decodeUrlState(), []);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("risk-dash-theme") || "dark",
  );
  const [tickers, setTickers] = useState(initialUrl.tickers || "SPY");
  const [weights, setWeights] = useState(initialUrl.weights || "1");
  const [lookback, setLookback] = useState(initialUrl.lookback || "5Y");
  const [confidence, setConfidence] = useState(initialUrl.confidence || "95");
  const [activeTab, setActiveTab] = useState(initialUrl.tab || "overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedHint, setCopiedHint] = useState(false);

  const lastFetchRef = useRef(null);

  // --- Theme management
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("risk-dash-theme", theme);
  }, [theme]);

  // --- URL hash sync (one-way: state -> URL)
  useEffect(() => {
    const hash = encodeUrlState({
      tickers,
      weights,
      lookback,
      confidence,
      tab: activeTab,
    });
    const newHash = "#" + hash;
    if (window.location.hash !== newHash) {
      // Use replaceState so we don't spam browser history
      history.replaceState(null, "", window.location.pathname + window.location.search + newHash);
    }
  }, [tickers, weights, lookback, confidence, activeTab]);

  // --- Data fetch
  const loadData = useCallback(async () => {
    const key = `${tickers}|${weights}|${lookback}`;
    lastFetchRef.current = key;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchRiskMetrics(
        tickers,
        weights,
        LOOKBACK_MAP[lookback] || 1260,
      );
      if (lastFetchRef.current === key) {
        setData(result);
      }
    } catch (e) {
      if (lastFetchRef.current === key) {
        setError(e.message);
      }
    } finally {
      if (lastFetchRef.current === key) {
        setLoading(false);
      }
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

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedHint(true);
      setTimeout(() => setCopiedHint(false), 1600);
    } catch {
      // Fallback: prompt
      window.prompt("Copy this link to share:", window.location.href);
    }
  };

  // Tabs requiring multi-asset portfolio
  const isSingle = (data?.tickers?.length ?? 1) < 2;
  const disabledKeys = new Set(isSingle ? ["decomposition"] : []);

  const renderPanel = () => {
    if (!data) return null;
    const shared = { data, confidence };
    switch (activeTab) {
      case "overview":      return <OverviewPanel {...shared} />;
      case "var_matrix":    return <VarMatrixPanel {...shared} />;
      case "vol_models":    return <VolModelsPanel {...shared} />;
      case "drawdowns":     return <DrawdownsPanel {...shared} />;
      case "decomposition": return <DecompositionPanel {...shared} />;
      case "backtest":      return <BacktestPanel {...shared} />;
      case "stress":        return <StressPanel {...shared} />;
      case "forward_sim":   return <ForwardSimPanel {...shared} />;
      default:              return <OverviewPanel {...shared} />;
    }
  };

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
        onShare={handleShare}
        copiedHint={copiedHint}
        loading={loading}
      />

      {error && <div className="error-banner">API error: {error}</div>}

      {loading && !data && (
        <div className="loading-state">
          <div className="spinner" />
          <p>Computing risk metrics&hellip;</p>
          <p style={{ fontSize: "0.76rem", opacity: 0.6 }}>
            Fitting GJR-GARCH, running Monte Carlo, scanning stress scenarios&hellip;
          </p>
        </div>
      )}

      {data && (
        <>
          <Tabs
            active={activeTab}
            onChange={setActiveTab}
            disabledKeys={disabledKeys}
          />
          {loading && (
            <div className="section-heading" style={{ opacity: 0.7 }}>
              <p className="mono" style={{ fontSize: "0.72rem" }}>
                <span className="spinner" style={{ width: 10, height: 10, display: "inline-block", marginRight: 8, borderWidth: 2, verticalAlign: "middle" }} />
                Recomputing for new portfolio…
              </p>
            </div>
          )}
          {renderPanel()}
        </>
      )}
    </div>
  );
}
