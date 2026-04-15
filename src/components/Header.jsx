import { useEffect, useState } from "react";

export default function Header({
  tickers,
  weights,
  onPortfolioChange,
  lookback,
  onLookbackChange,
  confidence,
  onConfidenceChange,
  onSubmit,
  theme,
  onToggleTheme,
  onShare,
  copiedHint,
  loading,
}) {
  const [tickersInput, setTickersInput] = useState(tickers);
  const [weightsInput, setWeightsInput] = useState(weights);
  const [validationError, setValidationError] = useState(null);

  // Keep local inputs in sync when parent changes (e.g. preset click)
  useEffect(() => setTickersInput(tickers), [tickers]);
  useEffect(() => setWeightsInput(weights), [weights]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const tlist = tickersInput
      .split(",")
      .map((t) => t.trim().toUpperCase())
      .filter(Boolean);
    if (!tlist.length) {
      setValidationError("Enter at least one ticker.");
      return;
    }

    let wlist;
    const rawWeights = weightsInput.trim();
    if (!rawWeights) {
      // Auto equal-weight if weights field is empty
      const eq = (1 / tlist.length).toFixed(4);
      wlist = Array(tlist.length).fill(eq);
    } else {
      wlist = rawWeights.split(",").map((w) => w.trim()).filter(Boolean);
      if (wlist.length !== tlist.length) {
        setValidationError(
          `Weights count (${wlist.length}) must match tickers count (${tlist.length}).`,
        );
        return;
      }
      if (wlist.some((w) => Number.isNaN(Number(w)))) {
        setValidationError("Weights must be numeric.");
        return;
      }
    }

    setValidationError(null);
    onPortfolioChange(tlist.join(","), wlist.join(","));
  };

  const applyPreset = (preset) => {
    setTickersInput(preset.tickers);
    setWeightsInput(preset.weights);
    onPortfolioChange(preset.tickers, preset.weights);
  };

  const presets = [
    { label: "SPY", tickers: "SPY", weights: "1" },
    { label: "60/40", tickers: "SPY,TLT", weights: "0.6,0.4" },
    { label: "3-ETF", tickers: "SPY,QQQ,IWM", weights: "0.5,0.3,0.2" },
  ];

  return (
    <header className="glass header">
      <div className="header-brand">
        <h1 className="logo">
          <span className="logo-icon">&#9632;</span> Risk Dashboard
        </h1>
        <span className="header-subtitle mono">Portfolio Risk Analytics</span>
      </div>

      <form onSubmit={handleSubmit} className="header-controls">
        <div className="control-group control-group-wide">
          <label className="control-label">Tickers</label>
          <input
            type="text"
            value={tickersInput}
            onChange={(e) => setTickersInput(e.target.value.toUpperCase())}
            placeholder="SPY,QQQ,IWM"
            className="ticker-input mono"
            spellCheck={false}
          />
        </div>

        <div className="control-group control-group-wide">
          <label className="control-label">
            Weights <span className="control-hint">(blank = equal)</span>
          </label>
          <input
            type="text"
            value={weightsInput}
            onChange={(e) => setWeightsInput(e.target.value)}
            placeholder="0.5,0.3,0.2"
            className="ticker-input mono"
            spellCheck={false}
          />
        </div>

        <div className="control-group">
          <label className="control-label">Presets</label>
          <div className="btn-group">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                className="btn"
                onClick={() => applyPreset(p)}
                title={`${p.tickers} @ ${p.weights}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label className="control-label">Lookback</label>
          <div className="btn-group">
            {["1Y", "3Y", "5Y", "10Y", "20Y"].map((v) => (
              <button
                key={v}
                type="button"
                className={`btn ${lookback === v ? "btn-active" : ""}`}
                onClick={() => onLookbackChange(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label className="control-label">Confidence</label>
          <div className="btn-group">
            {["90", "95", "99"].map((v) => (
              <button
                key={v}
                type="button"
                className={`btn ${confidence === v ? "btn-active" : ""}`}
                onClick={() => onConfidenceChange(v)}
              >
                {v}%
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? "Loading\u2026" : "Analyze"}
        </button>
      </form>

      {validationError && (
        <div className="header-validation mono">{validationError}</div>
      )}

      {onShare && (
        <button onClick={onShare} className="share-btn" title="Copy shareable link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
            <polyline points="16 6 12 2 8 6"/>
            <line x1="12" y1="2" x2="12" y2="15"/>
          </svg>
          {copiedHint ? "Copied" : "Share"}
        </button>
      )}

      <button
        onClick={onToggleTheme}
        className="theme-toggle"
        aria-label="Toggle theme"
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        )}
      </button>
    </header>
  );
}
