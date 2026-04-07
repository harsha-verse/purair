import { useFarmStore } from '@/store/farmStore';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { ArrowRight, Package, ShoppingCart, AlertTriangle, RefreshCw } from 'lucide-react';

export default function EggLifecycle() {
  const { dailyLogs } = useFarmStore();
  const latest = dailyLogs[dailyLogs.length - 1];
  if (!latest) return <p className="text-muted-foreground p-8 text-center bg-muted/20 rounded-3xl border border-dashed border-border">No intelligence units detected. Sync data first.</p>;

  const total = latest.eggsProduced;
  const lossPercent = ((latest.eggsBroken + latest.eggsExpired + latest.eggsReturned) / total * 100).toFixed(1);

  const data = [
    { name: 'Sold', value: latest.eggsSold, color: '#2E8B57', icon: ShoppingCart },
    { name: 'Stored', value: latest.eggsStored, color: '#F4C542', icon: Package },
    { name: 'Loss', value: latest.eggsBroken + latest.eggsExpired + latest.eggsReturned, color: '#ef4444', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-12 max-w-5xl mx-auto animate-slide-up pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div>
           <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">Analytics Layer</span>
            <span className="text-muted-foreground text-xs">Inventory Flow & Integrity</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-farm-black">Production Funnel</h2>
          <p className="text-sm text-muted-foreground mt-1">Tracing every unit from biological creation to market exchange.</p>
        </div>
        
        <div className="flex items-center gap-8 px-6 py-4 glass-card-premium rounded-2xl border border-border/50">
           <div className="text-center">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Integrity Score</p>
              <p className="text-2xl font-bold text-farm-black">{100 - Number(lossPercent)}%</p>
           </div>
           <div className="w-px h-10 bg-border/50" />
           <div className="text-center">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Efficiency</p>
              <p className="text-2xl font-bold text-primary">{(latest.eggsSold / total * 100).toFixed(0)}%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
         <div className="relative">
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="text-center">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Gross Yield</p>
                  <p className="text-4xl font-display font-bold text-farm-black">{total.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-primary mt-1">UNITS</p>
               </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie 
                  data={data} 
                  cx="50%" cy="50%" 
                  innerRadius={100} 
                  outerRadius={160} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((d, i) => <Cell key={i} fill={d.color} className="hover:opacity-80 transition-opacity" />)}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
                 />
              </PieChart>
            </ResponsiveContainer>
         </div>

         <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Flow Segmentation</h3>
            {data.map((d, i) => (
              <motion.div 
                key={d.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group stat-card flex items-center justify-between p-6 hover:translate-x-2 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${d.color}15` }}>
                    <d.icon size={22} style={{ color: d.color }} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-farm-black">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{(d.value / total * 100).toFixed(1)}% of total yield</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-farm-black">{d.value.toLocaleString()}</p>
                  <div className="flex items-center gap-1 justify-end text-[10px] font-bold text-muted-foreground uppercase opacity-40">
                     units <ArrowRight size={10} />
                  </div>
                </div>
              </motion.div>
            ))}

            <div className="p-6 rounded-3xl bg-muted/20 border border-border/50 border-dashed mt-8">
               <div className="flex items-start gap-4">
                  <RefreshCw size={18} className="text-primary mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-farm-black">Real-time Recalculation</h4>
                    <p className="text-xs text-muted-foreground mt-1">Lifecycle metrics are instantly synthesized from raw ingestion layers to ensure no unit is unaccounted for.</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
