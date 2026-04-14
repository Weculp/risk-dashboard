import { fmtPct, fmtNum } from "../utils";

export default function MetricCards({ data, confidence }) {
  const { metrics } = data;
  const varKey = `var_${confidence}`;
  const esKey = `es_${confidence}`;

  const cards = [
    {
      label: `Value at Risk (${confidence}%)`,
      value: metrics[varKey],
      format: "pct",
      accent: "red",
      description: `${confidence}% daily VaR`,
    },
    {
      label: `Expected Shortfall (${confidence}%)`,
      value: metrics[esKey],
      format: "pct",
      accent: "red",
      description: `Avg loss beyond VaR`,
    },
    {
      label: "Max Drawdown",
      value: metrics.max_drawdown,
      format: "pct",
      accent: "orange",
      description: `${metrics.max_drawdown_start || "?"} to ${metrics.max_drawdown_end || "?"}`,
    },
    {
      label: "Ann. Volatility",
      value: metrics.annualized_volatility,
      format: "pctUnsigned",
      accent: "yellow",
      description: "Annualized std dev",
    },
    {
      label: "Ann. Return",
      value: metrics.annualized_return,
      format: "pct",
      accent: "green",
      description: "CAGR over period",
    },
    {
      label: "Sharpe Ratio",
      value: metrics.sharpe_ratio,
      format: "num",
      accent: "cyan",
      description: `Rf = ${((data.risk_free_rate || 0) * 100).toFixed(2)}%`,
    },
    {
      label: "Skewness",
      value: metrics.skewness,
      format: "num",
      accent: "blue",
      description: metrics.skewness < 0 ? "Left-skewed (tail risk)" : "Right-skewed",
    },
    {
      label: "Excess Kurtosis",
      value: metrics.kurtosis,
      format: "num",
      accent: "blue",
      description: metrics.kurtosis > 0 ? "Fat tails vs normal" : "Thin tails",
    },
  ];

  return (
    <div className="metric-cards">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`glass metric-card metric-accent-${card.accent}`}
        >
          <div className="metric-label">{card.label}</div>
          <div className="metric-value mono">
            {card.format === "pct"
              ? fmtPct(card.value)
              : card.format === "pctUnsigned"
                ? `${(card.value * 100).toFixed(2)}%`
                : fmtNum(card.value)}
          </div>
          <div className="metric-desc">{card.description}</div>
        </div>
      ))}
    </div>
  );
}
