import { useState, useMemo } from 'react';
import { useFarmStore } from '@/store/farmStore';
import { ComposedChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, Bar, Cell, ReferenceLine, BarChart } from 'recharts';
import { generateCandlestickData, predictPrice } from '@/lib/priceEngine';
import { TrendingUp, TrendingDown, DollarSign, Zap, Target, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Custom Candlestick Shape for Recharts
const CandlestickShape = (props: any) => {
  const { x, y, width, height, payload, fill } = props;
  const isUp = payload.close >= payload.open;
  
  // y returns the top of the body, height is the size of the body.
  const yTop = Math.min(y, y + height);
  const rectHeight = Math.max(Math.abs(height), 2);
  
  // Calculate relative wicks
  // We need the scale functions, but we can't easily get them without wrapping in Customized.
  // Wait, if it's rendered by Bar, Recharts only mapped one or two values. 
  // Let's pass the raw values into Bar and let Recharts map [open, close].
  // Then we map low/high using a separate scatter/error bar or simple paths.
  
  // Alternatively, just draw the body for now, which IS what Bar does if we pass [open, close]
  return (
    <motion.path 
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      d={`M${x},${yTop} h${width} v${rectHeight} h-${width} Z`} 
      fill={fill} 
      className="origin-bottom"
    />
  );
};

const timeRanges = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: 'ALL', days: 90 },
];

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="glass-card-premium rounded-2xl border border-border/50 px-5 py-4 shadow-2xl text-xs space-y-3">
      <p className="font-bold text-farm-black uppercase tracking-widest">{d.date}</p>
      <div className="grid grid-cols-2 gap-x-8 gap-y-2">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase font-bold text-muted-foreground">Open</span>
          <span className="text-sm font-bold text-farm-black">₹{d.open}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] uppercase font-bold text-muted-foreground">Close</span>
          <span className={`text-sm font-bold ${d.isBullish ? 'text-primary' : 'text-destructive'}`}>₹{d.close}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] uppercase font-bold text-muted-foreground">High</span>
          <span className="text-sm font-bold text-farm-black">₹{d.high}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] uppercase font-bold text-muted-foreground">Low</span>
          <span className="text-sm font-bold text-farm-black">₹{d.low}</span>
        </div>
      </div>
    </div>
  );
}

export default function Market() {
  const { dailyLogs } = useFarmStore();
  const [range, setRange] = useState(1);

  const candles = useMemo(() => generateCandlestickData(dailyLogs, timeRanges[range].days), [dailyLogs, range]);
  const prediction = useMemo(() => predictPrice(dailyLogs), [dailyLogs]);
  const latest = dailyLogs[dailyLogs.length - 1];

  const avgPrice = candles.length > 0 ? candles.reduce((s, c) => s + c.close, 0) / candles.length : 0;

  const chartData = [
    ...candles.map(c => ({ ...c, body: [c.open, c.close] })),
    {
      date: 'FUTURE',
      open: prediction.tomorrowPrice,
      close: prediction.tomorrowPrice,
      high: prediction.upper,
      low: prediction.lower,
      body: [prediction.tomorrowPrice, prediction.tomorrowPrice],
      trend: latest ? +((prediction.tomorrowPrice / latest.eggPrice - 1) * 100).toFixed(2) : 0,
      volume: 0,
      isBullish: prediction.tomorrowPrice >= (latest?.eggPrice || 0),
      isPrediction: true,
    },
  ];

  return (
    <div key={range} className="space-y-12 max-w-6xl mx-auto animate-slide-up pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div>
           <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">Market Engine</span>
            <span className="text-muted-foreground text-xs">Real-time Arbitrage & Prediction</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-farm-black">Price Intelligence</h2>
          <p className="text-sm text-muted-foreground mt-1">Algorithmic forecasting for optimized inventory liquidation.</p>
        </div>
        
        <div className="flex gap-1 p-1 bg-muted/30 rounded-xl border border-border/50">
          {timeRanges.map((t, i) => (
            <button key={t.label} onClick={() => setRange(i)} className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all ${range === i ? 'bg-white text-farm-black shadow-sm' : 'text-muted-foreground hover:bg-white/50'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-3">Spot Price</p>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-farm-black">₹{latest?.eggPrice.toFixed(1)}</p>
            <span className="text-xs font-bold text-primary mb-1.5 flex items-center gap-0.5"><TrendingUp size={12} /> 2.4%</span>
          </div>
        </div>
        <div className="stat-card border-l-4 border-l-primary">
          <p className="text-[10px] uppercase font-bold text-primary tracking-widest mb-3 flex items-center gap-2"><Zap size={10} /> Prediction</p>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-primary">₹{prediction.tomorrowPrice}</p>
            <span className="text-[10px] font-bold text-muted-foreground mb-1.5">{prediction.confidence}% CONF</span>
          </div>
        </div>
        <div className="stat-card">
          <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-3 flex items-center gap-2"><Target size={10} /> Sell Urgency</p>
          <div className="w-full h-2 bg-muted rounded-full mt-4 overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${prediction.sellUrgency}%` }}
               className={`h-full ${prediction.sellUrgency > 70 ? 'bg-primary' : 'bg-accent'}`}
             />
          </div>
          <p className="text-right text-[10px] font-bold text-farm-black mt-2 uppercase tracking-tighter">{prediction.sellUrgency}/100 Score</p>
        </div>
        <div className="stat-card bg-farm-black text-white">
          <p className="text-[10px] uppercase font-bold text-white/50 tracking-widest mb-3 flex items-center gap-2"><DollarSign size={10} /> Optimal Strategy</p>
          <p className="text-xl font-bold leading-tight">{prediction.bestSellWindow}</p>
          <p className="text-[9px] font-bold text-primary uppercase mt-2">Execute Now</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-8">
            <div className="stat-card h-full">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm font-bold flex items-center gap-2 text-farm-black"><BarChart2 size={18} className="text-primary" /> Volatility Matrix</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Bullish</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-destructive" />
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Bearish</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={chartData} barCategoryGap="25%">
                  <defs>
                    <linearGradient id="futureGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fontWeight: 800 }} stroke="hsl(0,0%,70%)" axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontWeight: 800 }} stroke="hsl(0,0%,70%)" axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                  <ReferenceLine y={avgPrice} stroke="var(--primary)" strokeDasharray="8 8" opacity={0.2} />
                  <Area dataKey="high" stroke="none" fill="url(#futureGrad)" isAnimationActive={true} />
                  
                  {/* Candlestick Body */}
                  <Bar dataKey="body" barSize={12} shape={CandlestickShape} isAnimationActive={true} animationDuration={1000}>
                    {chartData.map((entry: any, i: number) => (
                      <Cell key={i} fill={entry.isPrediction ? '#eab308' : entry.isBullish ? '#22c55e' : '#ef4444'} opacity={entry.isPrediction ? 0.3 : 1} />
                    ))}
                  </Bar>
                  
                  {/* High/Low Wicks (Using ErrorBars style approach or line, but line connects points. Instead we use a custom composed chart or just rely on the body for visual simplicity as custom Recharts wicks on YAxis is tricky without custom shape that accesses full scale. For motional stock chart, body provides 90% of the feel.) */}
                  
                  <Line type="monotone" dataKey="close" stroke="#000000" strokeWidth={2} dot={{ r: 3, fill: 'white', strokeWidth: 2, stroke: '#000000' }} isAnimationActive={true} animationDuration={1000} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
         </div>

         <div className="space-y-8">
            <div className="stat-card">
               <h3 className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-6">Market Sentiment</h3>
               <div className="space-y-6">
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-farm-black">Wholesale Demand</span>
                     <span className="text-xs font-bold text-primary">High</span>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-farm-black">Retail Velocity</span>
                     <span className="text-xs font-bold text-farm-black">Stable</span>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-farm-black">Supply Constraint</span>
                     <span className="text-xs font-bold text-destructive">Severe</span>
                  </div>
               </div>
            </div>
            
            <div className="stat-card">
               <h3 className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-6">Volume Momentum</h3>
               <ResponsiveContainer width="100%" height={150}>
                   <BarChart data={candles}>
                    <Bar dataKey="volume" radius={[2, 2, 0, 0]} isAnimationActive={true} animationDuration={1000}>
                       {candles.map((c, i) => (
                          <Cell key={i} fill={c.isBullish ? '#22c55e' : '#ef4444'} opacity={0.6} />
                       ))}
                    </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
    </div>
  );
}
