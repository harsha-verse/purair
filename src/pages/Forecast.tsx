import { useMemo } from 'react';
import { useFarmStore } from '@/store/farmStore';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, ComposedChart, Line, ReferenceDot, Scatter } from 'recharts';
import { getConfidenceBands } from '@/lib/forecastEngine';
import { AlertTriangle, TrendingUp, TrendingDown, Thermometer, Skull } from 'lucide-react';

function ForecastTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="rounded-lg border border-border bg-background px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold text-foreground mb-1">{d.date}</p>
      {d.actual != null && <p className="text-muted-foreground">Actual: <span className="text-foreground font-medium">{d.actual}</span></p>}
      {d.predicted != null && <p className="text-muted-foreground">Predicted: <span className="text-primary font-medium">{d.predicted}</span></p>}
      {d.upper != null && <p className="text-muted-foreground">Band: {d.lower} – {d.upper}</p>}
      {d.confidence != null && <p className="text-muted-foreground">Confidence: <span className="text-primary">{d.confidence}%</span></p>}
      {d.anomaly && <p className="text-destructive">⚠ Anomaly: {(d.anomalyScore * 100).toFixed(0)}%</p>}
      {d.tempEvent && <p className="text-accent-foreground">🌡 Temp: {d.tempEvent}°C</p>}
      {d.mortalityEvent && <p className="text-destructive">💀 Mortality: {d.mortalityEvent}</p>}
    </div>
  );
}

export default function Forecast() {
  const { dailyLogs, forecasts } = useFarmStore();

  const confidenceBands = useMemo(() => getConfidenceBands(dailyLogs, forecasts), [dailyLogs, forecasts]);

  // Build combined chart data: actual (last 14 days) + predicted (7 days) with confidence bands
  const chartData = useMemo(() => {
    const historical = dailyLogs.slice(-14).map((l) => ({
      date: l.date.slice(5),
      actual: l.eggsProduced,
      predicted: null as number | null,
      upper: null as number | null,
      lower: null as number | null,
      confidence: null as number | null,
      anomaly: false,
      anomalyScore: 0,
      tempEvent: l.temperature > 33 ? l.temperature.toFixed(1) : null,
      mortalityEvent: l.mortality > 3 ? l.mortality : null,
    }));

    const predicted = forecasts.map((f, i) => ({
      date: f.date.slice(5),
      actual: null as number | null,
      predicted: f.predicted,
      upper: confidenceBands[i]?.upper || null,
      lower: confidenceBands[i]?.lower || null,
      confidence: f.confidence,
      anomaly: f.anomalyScore > 0.15,
      anomalyScore: f.anomalyScore,
      tempEvent: null as string | null,
      mortalityEvent: null as number | null,
    }));

    return [...historical, ...predicted];
  }, [dailyLogs, forecasts, confidenceBands]);

  // Event markers for historical data
  const events = useMemo(() => {
    return dailyLogs.slice(-14).filter(l => l.temperature > 33 || l.mortality > 3).map(l => ({
      date: l.date.slice(5),
      type: l.temperature > 33 ? 'heat' : 'mortality',
      value: l.temperature > 33 ? l.temperature : l.mortality,
    }));
  }, [dailyLogs]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Forecast Engine</h2>
        <p className="text-sm text-muted-foreground">Moving Average + Regression | Confidence-banded predictions</p>
      </div>

      {/* Forecast Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {forecasts.slice(0, 3).map((f, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-muted-foreground">{i === 0 ? 'Tomorrow' : `Day ${i + 1}`}</p>
              {f.anomalyScore > 0.15 && <AlertTriangle size={14} className="text-destructive" />}
            </div>
            <p className="text-3xl font-bold text-foreground">{f.predicted.toLocaleString()}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-primary font-medium">{f.confidence}% confidence</span>
              {confidenceBands[i] && (
                <span className="text-xs text-muted-foreground">({confidenceBands[i].lower} – {confidenceBands[i].upper})</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{f.reason}</p>
          </div>
        ))}
      </div>

      {/* Main Forecast Chart */}
      <div className="stat-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">14-Day Actual + 7-Day Forecast</h3>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-foreground" /> Actual</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary" /> Predicted</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary/20" /> Band</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={chartData}>
            <defs>
              <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(0,0%,18%)" stopOpacity={0.1} />
                <stop offset="95%" stopColor="hsl(0,0%,18%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(150,55%,36%)" stopOpacity={0.15} />
                <stop offset="95%" stopColor="hsl(150,55%,36%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(150,55%,36%)" stopOpacity={0.1} />
                <stop offset="95%" stopColor="hsl(150,55%,36%)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(0,0%,80%)" />
            <YAxis tick={{ fontSize: 10 }} stroke="hsl(0,0%,80%)" domain={['auto', 'auto']} />
            <Tooltip content={<ForecastTooltip />} />
            {/* Confidence band */}
            <Area type="monotone" dataKey="upper" stroke="none" fill="url(#bandGrad)" />
            <Area type="monotone" dataKey="lower" stroke="none" fill="transparent" />
            {/* Actual production */}
            <Area type="monotone" dataKey="actual" stroke="hsl(0,0%,18%)" fill="url(#actualGrad)" strokeWidth={2} dot={{ r: 3, fill: 'hsl(0,0%,18%)' }} connectNulls={false} />
            {/* Predicted */}
            <Line type="monotone" dataKey="predicted" stroke="hsl(150,55%,36%)" strokeWidth={2} strokeDasharray="6 3" dot={{ r: 4, fill: 'hsl(150,55%,36%)' }} connectNulls={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Event Markers */}
      {events.length > 0 && (
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-3">Event Markers (Last 14 Days)</h3>
          <div className="space-y-2">
            {events.map((e, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                {e.type === 'heat' ? <Thermometer size={16} className="text-destructive" /> : <Skull size={16} className="text-destructive" />}
                <span className="text-sm text-foreground">
                  {e.date}: {e.type === 'heat' ? `High temp ${Number(e.value).toFixed(1)}°C` : `${e.value} deaths`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Anomaly Detection */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-3">Anomaly Detection</h3>
        <div className="space-y-2">
          {forecasts.filter((f) => f.anomalyScore > 0.15).map((f, i) => (
            <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-destructive/5">
              <AlertTriangle size={16} className="text-destructive" />
              <div>
                <span className="text-sm text-foreground">{f.date}: Score {(f.anomalyScore * 100).toFixed(0)}%</span>
                <p className="text-xs text-muted-foreground">{f.reason}</p>
              </div>
            </div>
          ))}
          {forecasts.filter((f) => f.anomalyScore > 0.15).length === 0 && (
            <p className="text-sm text-muted-foreground">No anomalies detected ✓</p>
          )}
        </div>
      </div>
    </div>
  );
}
