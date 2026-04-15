import { fmtPct, fmtPctUnsigned, fmtRatio, fmtNum } from "../utils";

export default function MetricCards({ data, confidence }) {
  const { metrics } = data;
  const varKey = `var_${confidence}`;
  const esKey = `es_${confidence}`;

  const cards = [
    {
      label: `Value at Risk (${confidence}%)`,
      value: metrics[varKey],
      fmt: "pct",
      accent: "red",
      tooltip: `At ${confidence}% confidence, only ${100 - Number(confidence)}% of daily returns were worse than this threshold.`,
      description: `Daily 1-day historical VaR`,
    },
    {
      label: `Expected Shortfall (${confidence}%)`,
      value: metrics[esKey],
      fmt: "pct",
      accent: "red",
      tooltip: "Average return on days that breached VaR (also called CVaR). Measures how bad the tail actually is, not just where it starts.",
      description: "Avg loss in the tail beyond VaR",
    },
    {
      label: "Max Drawdown",
      value: metrics.max_drawdown,
      fmt: "pct",
      accent: "orange",
      tooltip: "Worst peak-to-trough decline over the lookback window.",
      description: `${metrics.max_drawdown_start || "?"} → ${metrics.max_drawdown_end || "?"}`,
    },
    {
      label: "Ann. Volatility",
      value: metrics.annualized_volatility,
      fmt: "pctUnsigned",
      accent: "yellow",
      tooltip: "Sample standard deviation of daily returns, scaled by √252.",
      description: "Annualized std dev",
    },
    {
      label: "Ann. Return",
      value: metrics.annualized_return,
      fmt: "pct",
      accent: "green",
      tooltip: "CAGR — compound annual growth rate over the lookback.",
      description: "CAGR over period",
    },
    {
      label: "Sharpe Ratio",
      value: metrics.sharpe_ratio,
      fmt: "ratio",
      accent: "cyan",
      tooltip: "Excess return over the risk-free rate per unit of total volatility. >1 good, >2 strong.",
      description: `Rf = ${((data.risk_free_rate || 0) * 100).toFixed(2)}%`,
    },
    {
      label: "Sortino Ratio",
      value: metrics.sortino,
      fmt: "ratio",
      accent: "cyan",
      tooltip: "Like Sharpe but only penalizes downside volatility. Upside vol isn't 'risk'.",
      description: "Downside-only risk adjusted",
    },
    {
      label: "Calmar Ratio",
      value: metrics.calmar,
      fmt: "ratio",
      accent: "purple",
      tooltip: "Ann. return divided by |Max Drawdown|. A drawdown-sensitive performance ratio.",
      description: "Return / |MDD|",
    },
    {
      label: "Ulcer Index",
      value: metrics.ulcer_index,
      fmt: "num2",
      accent: "orange",
      tooltip: "Root-mean-square of drawdown depths (%). Captures duration of pain, not just magnitude.",
      description: "RMS drawdown (%)",
    },
    {
      label: "Omega Ratio",
      value: metrics.omega_0,
      fmt: "num2",
      accent: "green",
      tooltip: "Probability-weighted gains / probability-weighted losses at zero threshold. >1 = favorable.",
      description: "Gains / losses ratio",
    },
    {
      label: "Skewness",
      value: metrics.skewness,
      fmt: "num2",
      accent: "blue",
      tooltip: "Asymmetry of the return distribution. Negative = big losses are more likely than big gains of the same magnitude.",
      description: metrics.skewness < 0 ? "Left-skewed (tail risk)" : "Right-skewed",
    },
    {
      label: "Excess Kurtosis",
      value: metrics.kurtosis,
      fmt: "num2",
      accent: "blue",
      tooltip: "Extra 'fat-tailedness' vs. a normal distribution. Positive = extremes happen more than a bell curve predicts.",
      description: metrics.kurtosis > 0 ? "Fat tails vs normal" : "Thin tails",
    },
    {
      label: "Tail Ratio",
      value: metrics.tail_ratio,
      fmt: "num2",
      accent: "pink",
      tooltip: "|P95 return| / |P5 return|. Symmetry of the tails. <1 means the bad tail is heavier than the good.",
      description: "|P95| / |P5|",
    },
    {
      label: "Gain / Pain",
      value: metrics.gain_to_pain,
      fmt: "num2",
      accent: "pink",
      tooltip: "Sum of positive daily returns divided by absolute sum of negative ones. Schwager's GPR.",
      description: "Σgains / |Σlosses|",
    },
  ];

  const renderValue = (v, fmt) => {
    switch (fmt) {
      case "pct":         return fmtPct(v);
      case "pctUnsigned": return fmtPctUnsigned(v);
      case "ratio":       return fmtRatio(v, 2);
      case "num2":        return fmtNum(v, 2);
      default:            return fmtNum(v, 4);
    }
  };

  return (
    <div className="metric-cards">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`glass metric-card metric-accent-${card.accent}`}
          title={card.tooltip}
        >
          <div className="metric-label">{card.label}</div>
          <div className="metric-value mono">{renderValue(card.value, card.fmt)}</div>
          <div className="metric-desc">{card.description}</div>
        </div>
      ))}
    </div>
  );
}
