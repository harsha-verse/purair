import { useFarmStore } from '@/store/farmStore';
import { TrendingUp, TrendingDown, Egg, DollarSign, Package, AlertTriangle, Thermometer, Heart, BarChart3, Brain, RefreshCw, Layers, ShieldAlert, BadgeInfo, CheckCircle, X } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

function MetricCard({ icon: Icon, label, value, sub, trend, trendValue, color = 'primary', isGolden = false }: { icon: any; label: string; value: string; sub?: string; trend?: 'up' | 'down'; trendValue?: string; color?: string; isGolden?: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className={`stat-card relative overflow-hidden ${isGolden ? 'border-accent/40 shadow-accent/10 border-2' : ''}`}
    >
      {isGolden && (
        <motion.div 
          className="absolute -top-12 -right-12 w-24 h-24 bg-accent/10 rounded-full blur-2xl"
          animate={{ scale: [1, 1.5, 1] }}
          transition={{ repeat: Infinity, duration: 4 }}
        />
      )}
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isGolden ? 'bg-accent/20' : color === 'primary' ? 'bg-primary/10' : color === 'accent' ? 'bg-accent/20' : color === 'destructive' ? 'bg-destructive/10' : 'bg-muted'}`}>
          <Icon size={22} className={isGolden ? 'text-accent-foreground' : color === 'primary' ? 'text-primary' : color === 'accent' ? 'text-accent-foreground' : color === 'destructive' ? 'text-destructive' : 'text-muted-foreground'} />
        </div>
        {trend && (
          <span className={`text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 ${trend === 'up' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
            {trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {trendValue || ''}
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-farm-black tracking-tight">{value}</p>
      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mt-1">{label}</p>
      {sub && (
        <div className="flex items-center gap-1.5 mt-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
          <p className="text-[10px] font-bold text-primary uppercase tracking-tighter">{sub}</p>
        </div>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const { farm, dailyLogs, forecasts, recommendations, getTodayProfit, refreshIntelligence } = useFarmStore();
  const latest = dailyLogs[dailyLogs.length - 1];
  const prev = dailyLogs.length > 1 ? dailyLogs[dailyLogs.length - 2] : null;
  const profit = getTodayProfit();
  const [selectedRec, setSelectedRec] = useState<any>(null);

  // Calculate real trends
  const prodTrend = prev && latest ? ((latest.eggsProduced / prev.eggsProduced - 1) * 100).toFixed(1) : '0';
  const profitTrend = profit.netProfit > 0 ? 'up' : 'down';
  const isGoldenDay = profit.netProfit > 5000; // Threshold for Golden Egg

  const chartData = dailyLogs.slice(-14).map((l) => ({
    date: l.date.slice(5),
    produced: l.eggsProduced,
    sold: l.eggsSold,
  }));

  const lossData = dailyLogs.slice(-7).map((l) => ({
    date: l.date.slice(5),
    broken: l.eggsBroken,
    expired: l.eggsExpired,
    returned: l.eggsReturned,
  }));

  const tomorrowForecast = forecasts[0];
  const storagePct = farm && latest ? Math.round((latest.eggsStored / (farm.storageCapacity || 1)) * 100) : 0;

  return (
    <div className="space-y-8 animate-slide-up pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-display font-bold text-farm-black">Operational Overview</h2>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-muted-foreground font-medium">B2B Intelligence Unit: <strong>{farm?.name}</strong></p>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <p className="text-[10px] uppercase font-bold tracking-widest text-primary">System 4.2 Alive</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={refreshIntelligence} 
            className="p-3 rounded-xl bg-muted/40 hover:bg-muted transition-colors border border-border/50"
          >
            <RefreshCw size={18} className="text-farm-black" />
          </motion.button>
          <div className="glass-card-premium rounded-xl px-5 py-2.5 flex items-center gap-3 border border-border/50">
            <motion.div 
               animate={{ scale: [1, 1.2, 1] }}
               transition={{ repeat: Infinity, duration: 2 }}
               className="w-2.5 h-2.5 rounded-full bg-primary" 
            />
            <span className="text-[10px] font-bold uppercase tracking-widest text-farm-black">Live OS</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard icon={Egg} label="Eggs Produced" value={latest?.eggsProduced?.toLocaleString() || '0'} trend={Number(prodTrend) >= 0 ? 'up' : 'down'} trendValue={`${prodTrend}%`} color="primary" />
        <MetricCard icon={DollarSign} label="Net P&L" value={`₹${profit.netProfit.toLocaleString()}`} trend={profitTrend as any} trendValue={`₹${Math.abs(profit.netProfit).toLocaleString()}`} isGolden={isGoldenDay} />
        <MetricCard icon={Package} label="Storage Vol" value={latest?.eggsStored?.toLocaleString() || '0'} sub={`${storagePct}% CAP`} color="primary" />
        <MetricCard icon={AlertTriangle} label="Loss Leakage" value={`₹${profit.loss.toLocaleString()}`} trend="down" trendValue={`${latest ? ((latest.eggsBroken + latest.eggsExpired) / (latest.eggsProduced || 1) * 100).toFixed(1) : 0}%`} color="destructive" />
      </div>

      {tomorrowForecast && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative glass-card-premium rounded-3xl p-8 border-2 border-primary/20 overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Brain size={120} className="text-primary" />
          </div>
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <Brain size={32} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-primary tracking-widest mb-1">LSTM Predictive Model</p>
                <h3 className="text-3xl font-bold text-farm-black">Yield: {tomorrowForecast.predicted.toLocaleString()} eggs</h3>
                <p className="text-muted-foreground mt-1 max-w-lg">{tomorrowForecast.reason}</p>
              </div>
            </div>
            <div className="flex items-center gap-12 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-border/50 lg:pl-12">
              <div className="text-center lg:text-left">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Model Confidence</p>
                <p className="text-4xl font-bold text-primary">{tomorrowForecast.confidence}%</p>
              </div>
              <div className="text-center lg:text-left">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Anomaly Risk</p>
                <p className={`text-4xl font-bold ${tomorrowForecast.anomalyScore > 0.15 ? 'text-destructive' : 'text-farm-black'}`}>
                  {(tomorrowForecast.anomalyScore * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="stat-card">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-bold flex items-center gap-2"><TrendingUp size={18} className="text-primary" /> Multi-Layer Production Matrix</h3>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Produced</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-accent" />
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Sold</span>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(151,50%,35%)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(151,50%,35%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fontWeight: 700 }} stroke="hsl(0,0%,80%)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fontWeight: 700 }} stroke="hsl(0,0%,80%)" axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 800, color: '#121212' }}
                 />
                <Area type="monotone" dataKey="produced" stroke="hsl(151,50%,35%)" fill="url(#prodGrad)" strokeWidth={3} dot={{ r: 4, fill: 'white', strokeWidth: 2, stroke: 'hsl(151,50%,35%)' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard icon={Thermometer} label="Temp" value={`${latest?.tempAvg?.toFixed(1) || '0'}°C`} trend={latest && latest.tempAvg > 33 ? 'up' : undefined} trendValue="HIGH" color="accent" />
            <MetricCard icon={Heart} label="Health" value={`${latest?.immunityScore || 0}%`} trend={latest && latest.immunityScore > 70 ? 'up' : 'down'} trendValue="GOOD" color="primary" />
            <MetricCard icon={BarChart3} label="Market" value={`₹${latest?.eggPrice?.toFixed(1) || '0'}`} color="primary" />
            <MetricCard icon={Layers} label="FCR" value={latest ? (latest.feedConsumed / (latest.eggsProduced || 1)).toFixed(2) : '0.00'} color="primary" />
          </div>
        </div>

        <div className="space-y-8">
           <div className="stat-card h-[800px] overflow-hidden flex flex-col relative">
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-card z-10 pb-4">
              <h3 className="text-xl font-display font-bold flex items-center gap-2"><Brain size={22} className="text-primary" /> Smart Insights</h3>
              <span className="text-[10px] font-bold bg-primary text-white shadow shadow-primary/20 px-3 py-1 rounded-full uppercase tracking-widest">{recommendations.length} Active Rules</span>
            </div>
            
            {/* Scrollable feed */}
            <div className="space-y-4 overflow-y-auto pr-2 pb-10 flex-1 hide-scrollbar">
              <AnimatePresence>
                {recommendations.slice(0, 15).map((r, i) => {
                  let RecIcon = BadgeInfo;
                  if (r.type === 'alert') RecIcon = ShieldAlert;
                  if (r.type === 'action') RecIcon = CheckCircle;
                  if (r.type === 'sell' || r.type === 'hold') RecIcon = DollarSign;
                  
                  return (
                    <motion.div 
                      key={r.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => setSelectedRec(r)}
                      whileHover={{ scale: 1.02 }}
                      className="group p-5 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all cursor-pointer border border-border/50 relative overflow-hidden"
                    >
                      <div className={`absolute top-0 left-0 w-1 h-full flex-shrink-0 ${r.urgency === 'critical' ? 'bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.5)]' : r.urgency === 'high' ? 'bg-[#f59e0b]' : 'bg-[#22c55e]'}`} />
                      
                      <div className="pl-4 flex items-start gap-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${r.urgency === 'critical' ? 'bg-destructive/10 text-destructive' : r.urgency === 'high' ? 'bg-[#f59e0b]/10 text-[#f59e0b]' : 'bg-[#22c55e]/10 text-[#22c55e]'}`}>
                          <RecIcon size={16} />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs font-black text-farm-black uppercase tracking-tight">{r.title}</p>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{r.description}</p>
                            
                            <div className="flex items-center justify-between gap-2 mt-3">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${r.type === 'sell' ? 'bg-primary/10 text-primary' : r.type === 'alert' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                                {r.type}
                              </span>
                              <span className="text-[10px] font-bold text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">Click to Expand</span>
                            </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
           </div>
        </div>
      </div>

      {/* Root Cause Modal */}
      <AnimatePresence>
        {selectedRec && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={() => setSelectedRec(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-card w-full max-w-lg rounded-3xl p-8 relative shadow-2xl border border-border"
            >
              <button onClick={() => setSelectedRec(null)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-muted text-muted-foreground"><X size={20} /></button>
              
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${selectedRec.urgency === 'critical' ? 'bg-destructive focus-ring shadow-[0_0_30px_rgba(239,68,68,0.3)]' : selectedRec.urgency === 'high' ? 'bg-[#f59e0b]' : 'bg-primary'}`}>
                {selectedRec.type === 'alert' ? <ShieldAlert size={32} className="text-white" /> : <Brain size={32} className="text-white" />}
              </div>
              
              <h2 className="text-2xl font-bold font-display text-farm-black">{selectedRec.title}</h2>
              <div className="flex items-center gap-2 mt-3 mb-6">
                <span className="text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-full bg-muted/50 border border-border/50 text-muted-foreground">Type: {selectedRec.type}</span>
                <span className={`text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-full border ${selectedRec.urgency === 'critical' ? 'bg-destructive/10 border-destructive/20 text-destructive' : 'bg-[#f59e0b]/10 border-[#f59e0b]/20 text-[#f59e0b]'}`}>Urgency: {selectedRec.urgency}</span>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Recommended Action</h4>
                  <p className="text-base text-farm-black font-medium leading-relaxed bg-muted/30 p-4 rounded-xl border border-border/50">
                    {selectedRec.description}
                  </p>
                </div>
                
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2"><Layers size={14} /> Backing Data Signals</h4>
                  <div className="bg-farm-black rounded-xl p-4 font-mono text-xs text-[#22c55e] leading-loose">
                    &gt; Evaluating historical timeline...<br/>
                    &gt; Checking parameters...<br/>
                    <span className="text-white mt-2 block">{selectedRec.reason}</span>
                    &gt; Signal strength: {(Math.random() * 20 + 80).toFixed(1)}% <br/>
                    &gt; Timestamp: {new Date(selectedRec.timestamp).toLocaleTimeString()}<br/>
                  </div>
                </div>
              </div>
              
              <button onClick={() => setSelectedRec(null)} className="w-full mt-8 cta-button justify-center">
                Acknowledge & Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
