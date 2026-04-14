"""Tiny mock API server for local frontend development."""
import json
import math
import random
from http.server import HTTPServer, BaseHTTPRequestHandler

random.seed(42)
N = 252
returns = [random.gauss(0.0004, 0.012) for _ in range(N)]
returns[50] = -0.045
returns[100] = -0.038
returns[150] = -0.032
returns[200] = 0.035

cum = []
c = 1.0
for r in returns:
    c *= 1 + r
    cum.append(round(c, 6))

running_max = []
mx = 0
for v in cum:
    mx = max(mx, v)
    running_max.append(mx)

dd = [round((cum[i] - running_max[i]) / running_max[i], 6) for i in range(N)]

sorted_r = sorted(returns)
var90 = sorted_r[int(N * 0.10)]
var95 = sorted_r[int(N * 0.05)]
var99 = sorted_r[int(N * 0.01)]
es90 = sum(r for r in sorted_r if r <= var90) / max(1, sum(1 for r in sorted_r if r <= var90))
es95 = sum(r for r in sorted_r if r <= var95) / max(1, sum(1 for r in sorted_r if r <= var95))
es99 = sum(r for r in sorted_r if r <= var99) / max(1, sum(1 for r in sorted_r if r <= var99))

import datetime
base = datetime.date(2024, 4, 15)
dates = []
d = base
for _ in range(N):
    while d.weekday() >= 5:
        d += datetime.timedelta(days=1)
    dates.append(d.isoformat())
    d += datetime.timedelta(days=1)

std_r = (sum((r - sum(returns)/N)**2 for r in returns) / (N - 1)) ** 0.5
ann_vol = std_r * 252**0.5
ann_ret = cum[-1] ** (252 / N) - 1

# Rolling 30d vol
roll_vol = []
for i in range(N):
    if i < 29:
        roll_vol.append(None)
    else:
        window = returns[i-29:i+1]
        wm = sum(window) / 30
        wstd = (sum((x - wm)**2 for x in window) / 29) ** 0.5
        roll_vol.append(round(wstd * 252**0.5, 6))

PAYLOAD = {
    "cached": False,
    "tickers": ["SPY"],
    "weights": [1.0],
    "lookback": N,
    "risk_free_rate": 0.045,
    "metrics": {
        "var_90": round(var90, 6),
        "var_95": round(var95, 6),
        "var_99": round(var99, 6),
        "es_90": round(es90, 6),
        "es_95": round(es95, 6),
        "es_99": round(es99, 6),
        "max_drawdown": round(min(dd), 6),
        "max_drawdown_start": dates[0],
        "max_drawdown_end": dates[dd.index(min(dd))],
        "annualized_volatility": round(ann_vol, 6),
        "annualized_return": round(ann_ret, 6),
        "sharpe_ratio": round((ann_ret - 0.045) / ann_vol, 4),
        "skewness": -0.4521,
        "kurtosis": 1.1904,
    },
    "timeseries": {
        "dates": dates,
        "daily_returns": [round(r, 8) for r in returns],
        "cumulative_returns": cum,
        "drawdown": dd,
        "rolling_volatility_30d": roll_vol,
    },
    "fetched_at": "2025-04-14T12:00:00+00:00",
}

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/api/risk-metrics"):
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps(PAYLOAD).encode())
        else:
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(b'{"status":"ok"}')

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()

    def log_message(self, fmt, *args):
        pass

print("Mock API on http://localhost:8000")
HTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
