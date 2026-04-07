import { useState } from 'react';
import { useFarmStore } from '@/store/farmStore';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

const urgencyColors: Record<string, string> = {
  critical: 'bg-destructive/10 border-destructive/20',
  high: 'bg-accent/10 border-accent/20',
  medium: 'bg-primary/5 border-primary/20',
  low: 'bg-muted border-border',
};

const typeIcons: Record<string, string> = {
  sell: '💰', hold: '📦', alert: '⚠️', action: '🔧',
};

export default function Insights() {
  const { recommendations, refreshIntelligence } = useFarmStore();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">🧠 Smart Recommendations</h2>
          <p className="text-sm text-muted-foreground">Data-driven actions from all intelligence engines</p>
        </div>
        <button onClick={refreshIntelligence} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {recommendations.length === 0 && (
        <div className="stat-card text-center py-8">
          <p className="text-muted-foreground">No data yet. Add daily logs to generate recommendations.</p>
        </div>
      )}

      <div className="space-y-3">
        {recommendations.map((r) => (
          <div
            key={r.id}
            className={`rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer ${urgencyColors[r.urgency]}`}
            onClick={() => setExpanded(expanded === r.id ? null : r.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-2">
                <span className="text-lg">{typeIcons[r.type] || '📌'}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{r.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${r.urgency === 'critical' ? 'bg-destructive text-destructive-foreground' : r.urgency === 'high' ? 'bg-accent text-accent-foreground' : 'bg-primary/10 text-primary'}`}>
                  {r.urgency}
                </span>
                {expanded === r.id ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
              </div>
            </div>
            {expanded === r.id && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <p className="text-xs text-primary font-medium">💡 Why: {r.reason}</p>
                <p className="text-xs text-muted-foreground mt-1">Generated: {new Date(r.timestamp).toLocaleString()}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
