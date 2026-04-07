import { useFarmStore } from '@/store/farmStore';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function ProfitEngine() {
  const { dailyLogs, farm } = useFarmStore();
  if (!farm) return null;

  const profitData = dailyLogs.slice(-14).map((l) => {
    const revenue = l.eggsSold * l.eggPrice;
    const loss = (l.eggsBroken + l.eggsExpired) * l.eggPrice + l.mortality * 150;
    const feedCost = l.feedQty * farm.feedCostPerKg;
    return { date: l.date.slice(5), revenue: Math.round(revenue), loss: Math.round(loss), feedCost: Math.round(feedCost), profit: Math.round(revenue - loss - feedCost) };
  });

  const totals = profitData.reduce((a, d) => ({ rev: a.rev + d.revenue, loss: a.loss + d.loss, feed: a.feed + d.feedCost, prof: a.prof + d.profit }), { rev: 0, loss: 0, feed: 0, prof: 0 });

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Profit Intelligence</h2>
        <p className="text-sm text-muted-foreground">Revenue, costs, and margin analysis</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card"><p className="text-2xl font-bold text-primary">₹{totals.rev.toLocaleString()}</p><p className="text-xs text-muted-foreground">14-Day Revenue</p></div>
        <div className="stat-card"><p className="text-2xl font-bold text-destructive">₹{totals.loss.toLocaleString()}</p><p className="text-xs text-muted-foreground">14-Day Loss</p></div>
        <div className="stat-card"><p className="text-2xl font-bold text-accent-foreground">₹{totals.feed.toLocaleString()}</p><p className="text-xs text-muted-foreground">Feed Cost</p></div>
        <div className="stat-card"><p className="text-2xl font-bold text-foreground">₹{totals.prof.toLocaleString()}</p><p className="text-xs text-muted-foreground">Net Profit</p></div>
      </div>

      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Profit Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={profitData}>
            <defs>
              <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(150,55%,36%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(150,55%,36%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(0,0%,80%)" />
            <YAxis tick={{ fontSize: 10 }} stroke="hsl(0,0%,80%)" />
            <Tooltip />
            <Area type="monotone" dataKey="profit" stroke="hsl(150,55%,36%)" fill="url(#profGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
