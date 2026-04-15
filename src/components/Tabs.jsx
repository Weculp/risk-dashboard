export const TABS = [
  { key: "overview",     label: "Overview",      num: "01" },
  { key: "var_matrix",   label: "VaR Matrix",    num: "02" },
  { key: "vol_models",   label: "Vol Models",    num: "03" },
  { key: "drawdowns",    label: "Drawdowns",     num: "04" },
  { key: "decomposition",label: "Decomposition", num: "05" },
  { key: "backtest",     label: "Backtest",      num: "06" },
  { key: "stress",       label: "Stress Test",   num: "07" },
  { key: "forward_sim",  label: "Forward Sim",   num: "08" },
];

export default function Tabs({ active, onChange, disabledKeys = new Set() }) {
  return (
    <nav className="tabs-nav" role="tablist" aria-label="Risk sections">
      {TABS.map((tab) => {
        const disabled = disabledKeys.has(tab.key);
        return (
          <button
            key={tab.key}
            role="tab"
            aria-selected={active === tab.key}
            disabled={disabled}
            className={`tab-button ${active === tab.key ? "tab-active" : ""}`}
            onClick={() => !disabled && onChange(tab.key)}
            title={disabled ? "Not available for single-ticker portfolio" : undefined}
          >
            <span className="tab-button-num mono">{tab.num}</span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
