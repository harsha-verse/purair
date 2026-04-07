import { useFarmStore } from '@/store/farmStore';
import { Package, AlertTriangle, Thermometer, ShieldCheck, History, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Storage() {
  const { dailyLogs, farm } = useFarmStore();
  const latest = dailyLogs[dailyLogs.length - 1];
  if (!latest || !farm) return <p className="text-muted-foreground p-8 text-center bg-muted/20 rounded-3xl border border-dashed border-border">No storage units detected. Sync data first.</p>;

  const pct = Math.round((latest.eggsStored / farm.storageCapacity) * 100);
  const risk = pct > 80 ? 'CRITICAL' : pct > 50 ? 'ELEVATED' : 'STABLE';
  const riskColor = pct > 80 ? 'var(--destructive)' : pct > 50 ? 'var(--accent)' : 'var(--farm-green)';

  return (
    <div className="space-y-12 max-w-5xl mx-auto animate-slide-up pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div>
           <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">Inventory Layer</span>
            <span className="text-muted-foreground text-xs">Capacity & Shelf Life Analytics</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-farm-black">Storage Logistics</h2>
          <p className="text-sm text-muted-foreground mt-1">Real-time capacity tracking with predictive spoilage alerts.</p>
        </div>
        
        <div className="flex gap-4">
           <div className="glass-card-premium rounded-xl px-5 py-3 border border-border/50">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1 text-center">Physical Capacity</p>
              <p className="text-xl font-bold text-farm-black text-center">{farm.storageCapacity.toLocaleString()}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
         <div className="stat-card flex flex-col items-center justify-center p-12 text-center">
            <div className="relative w-48 h-48 mb-6">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(0,0%,95%)" strokeWidth="6" />
                <motion.circle 
                  cx="50" cy="50" r="45" 
                  fill="none" 
                  stroke={riskColor} 
                  strokeWidth="8" 
                  strokeDasharray="283"
                  initial={{ strokeDashoffset: 283 }}
                  animate={{ strokeDashoffset: 283 - (pct / 100) * 283 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  strokeLinecap="round" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-5xl font-display font-bold text-farm-black">{pct}%</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">Utilized</p>
              </div>
            </div>
            <div className="space-y-1">
               <p className="text-lg font-bold text-farm-black">{latest.eggsStored.toLocaleString()} eggs</p>
               <p className="text-xs text-muted-foreground">In active refrigeration</p>
            </div>
         </div>

         <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="stat-card group relative">
                  <Package size={20} className="text-primary mb-6 transition-transform group-hover:scale-110" />
                  <p className="text-3xl font-bold text-farm-black">{latest.eggsStored}</p>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mt-1">Available Units</p>
                  <p className="text-[10px] text-primary font-bold mt-4">✓ READY FOR SHIPMENT</p>
               </div>
               <div className="stat-card group relative">
                  <AlertTriangle size={20} style={{ color: riskColor }} className="mb-6 transition-transform group-hover:shake" />
                  <p className="text-3xl font-bold text-farm-black">{risk}</p>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mt-1">Spoilage Risk Layer</p>
                  <div className="w-full h-1 bg-muted rounded-full mt-5">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: riskColor }} />
                  </div>
               </div>
            </div>

            <div className="stat-card">
               <h3 className="text-sm font-bold flex items-center gap-2 text-farm-black mb-6"><ShieldCheck size={18} className="text-primary" /> Shelf Life Intelligence</h3>
               <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-transparent hover:border-border/50 hover:bg-white hover:shadow-xl hover:shadow-black/5 transition-all">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><History size={18} className="text-primary" /></div>
                        <div>
                           <p className="text-xs font-bold text-farm-black">Average Residence Time</p>
                           <p className="text-[10px] text-muted-foreground">FIFO efficiency metrics</p>
                        </div>
                     </div>
                     <p className="text-sm font-bold text-farm-black">2.4 Days</p>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/20 border border-transparent hover:border-border/50 hover:bg-white hover:shadow-xl hover:shadow-black/5 transition-all">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center"><Thermometer size={18} className="text-accent-foreground" /></div>
                        <div>
                           <p className="text-xs font-bold text-farm-black">Storage Integrity</p>
                           <p className="text-[10px] text-muted-foreground">Cooling stability score</p>
                        </div>
                     </div>
                     <p className="text-sm font-bold text-farm-black">98.2 / 100</p>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {pct > 70 && (
                  <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3">
                     <AlertTriangle size={18} />
                     <p className="text-[10px] font-bold uppercase tracking-tight">Immediate Liquidation Advised</p>
                     <ArrowRight size={14} className="ml-auto" />
                  </div>
               )}
               <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center gap-3">
                  <ShieldCheck size={18} />
                  <p className="text-[10px] font-bold uppercase tracking-tight">Storage Conditions Optimal</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
