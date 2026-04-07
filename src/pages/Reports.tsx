import { useFarmStore } from '@/store/farmStore';
import { synthesizeIntelligence, exportB2BPak } from '@/lib/dataAgent';
import { motion } from 'framer-motion';
import { FileText, Download, TrendingUp, ShieldCheck, Activity, BarChart, ExternalLink, Zap } from 'lucide-react';
import { useState } from 'react';

export default function Reports() {
  const { dailyLogs, farm } = useFarmStore();
  const [isExporting, setIsExporting] = useState(false);

  const intelligence = synthesizeIntelligence(dailyLogs, farm);
  const last7 = dailyLogs.slice(-7);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      exportB2BPak(intelligence);
      setIsExporting(false);
      alert("B2B Intelligence Pak generated and ready for secure download.");
    }, 1500);
  };

  if (!farm) return <p className="text-muted-foreground p-8 text-center bg-muted/20 rounded-3xl border border-dashed border-border">No intelligence units detected. Sync data first.</p>;

  return (
    <div className="space-y-12 max-w-6xl mx-auto animate-slide-up pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div>
           <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">Reporting Tier</span>
            <span className="text-muted-foreground text-xs">Synthesis & Export Analytics</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-farm-black">Intelligence Center</h2>
          <p className="text-sm text-muted-foreground mt-1">Operational summaries synthesized for executive review.</p>
        </div>
        
        <div className="flex gap-4">
           <button 
             onClick={handleExport}
             disabled={isExporting}
             className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all ${isExporting ? 'bg-muted text-muted-foreground' : 'bg-farm-black text-white hover:bg-farm-black/90 active:scale-95 shadow-xl shadow-black/10'}`}
           >
             {isExporting ? <Zap className="animate-spin" size={14} /> : <Download size={14} />}
             {isExporting ? 'Generating Pak...' : 'Export Intelligence Pak'}
           </button>
        </div>
      </div>

      {/* Intelligence Synthesis Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="stat-card flex flex-col items-center justify-center p-12 text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><ShieldCheck size={120} /></div>
            <div className="w-full h-3 bg-muted/30 rounded-full mb-8 overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${intelligence.healthIndex}%` }}
                 className="h-full bg-primary"
                 transition={{ duration: 2, ease: "circOut" }}
               />
            </div>
            <p className="text-5xl font-display font-bold text-farm-black">{intelligence.healthIndex}</p>
            <p className="text-[10px] font-bold text-muted-foreground uppercase mt-2 tracking-widest">Farm Health Index</p>
         </div>

         <div className="stat-card flex flex-col items-center justify-center p-12 text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Activity size={120} /></div>
            <div className="w-full h-3 bg-muted/30 rounded-full mb-8 overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${intelligence.monetaryEfficiency}%` }}
                 className="h-full bg-accent"
                 transition={{ duration: 2, ease: "circOut", delay: 0.2 }}
               />
            </div>
            <p className="text-5xl font-display font-bold text-farm-black">{intelligence.monetaryEfficiency}%</p>
            <p className="text-[10px] font-bold text-muted-foreground uppercase mt-2 tracking-widest">Monetary Efficiency</p>
         </div>

         <div className="stat-card md:flex-row p-8 bg-primary/5 border-primary/20 flex flex-col justify-between">
            <div className="space-y-4">
               <p className="text-[10px] font-bold text-primary uppercase tracking-widest">System Summary</p>
               <p className="text-lg font-bold text-farm-black leading-tight">{intelligence.summary}</p>
               <div className="flex items-center gap-2 text-xs text-muted-foreground pt-4">
                  <Activity size={14} className="text-primary" />
                  <span>Verified by PURAIR Brain Agent v4</span>
               </div>
            </div>
         </div>
      </div>

      {/* Risk Analysis Vector Table */}
      <div className="space-y-6">
         <div className="flex items-center gap-3">
            <TrendingUp size={20} className="text-primary" />
            <h3 className="text-xl font-bold text-farm-black">Synthesized Intelligence Units</h3>
         </div>
         
         <div className="stat-card overflow-hidden !p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/30 border-b border-border">
                    <th className="text-left px-8 py-5 text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Vector ID</th>
                    <th className="text-left px-8 py-5 text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Entity Type</th>
                    <th className="text-left px-8 py-5 text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Analysis Description</th>
                    <th className="text-center px-8 py-5 text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Synthesis Score</th>
                    <th className="text-right px-8 py-5 text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {intelligence.riskVectors.map((v) => (
                    <motion.tr 
                      key={v.id} 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-muted/10 transition-colors"
                    >
                      <td className="px-8 py-6 text-sm font-bold text-farm-black">{v.id}</td>
                      <td className="px-8 py-6">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tighter ${v.type === 'risk' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                          {v.vector}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-sm text-muted-foreground max-w-sm">{v.description}</td>
                      <td className="px-8 py-6 text-center">
                         <div className="flex items-center justify-center gap-2">
                            <span className="text-lg font-bold text-farm-black">{v.score}</span>
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                               <div className="h-full bg-primary" style={{ width: `${v.score}%` }} />
                            </div>
                         </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                         <div className="flex items-center justify-end gap-2 text-[10px] font-bold uppercase">
                            {v.actionRequired ? (
                               <span className="flex items-center gap-1 text-destructive animate-pulse"><Zap size={10} /> Action Required</span>
                            ) : (
                               <span className="flex items-center gap-1 text-muted-foreground opacity-50">Monitoring</span>
                            )}
                         </div>
                      </td>
                    </motion.tr>
                  ))}
                  {intelligence.riskVectors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center text-muted-foreground italic bg-muted/5">
                        <div className="flex flex-col items-center gap-4">
                           <BarChart size={40} className="opacity-20" />
                           <p>No anomalous vectors detected in currently synthesized layers.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <div className="stat-card group cursor-pointer hover:border-primary/50 transition-all">
            <div className="flex items-start justify-between mb-6">
               <div className="w-12 h-12 rounded-2xl bg-muted/30 flex items-center justify-center transition-colors group-hover:bg-primary/10 group-hover:text-primary"><FileText size={20} /></div>
               <ExternalLink size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h4 className="text-lg font-bold text-farm-black mb-2">Biological Performance Matrix</h4>
            <p className="text-sm text-muted-foreground mb-6 line-clamp-2">Deep synthesis of breed health, mortality trends, and immunity scores over the last 30 operational cycles.</p>
            <div className="flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
               <span>Last updated 2h ago</span>
               <div className="w-1 h-1 rounded-full bg-muted" />
               <span>42 Intelligence Units</span>
            </div>
         </div>
         
         <div className="stat-card group cursor-pointer hover:border-accent/50 transition-all">
            <div className="flex items-start justify-between mb-6">
               <div className="w-12 h-12 rounded-2xl bg-muted/30 flex items-center justify-center transition-colors group-hover:bg-accent/10 group-hover:text-accent"><BarChart size={20} /></div>
               <ExternalLink size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h4 className="text-lg font-bold text-farm-black mb-2">Monetary Efficiency Audit</h4>
            <p className="text-sm text-muted-foreground mb-6 line-clamp-2">Analysis of P&L leakage points, storage spoilage impact, and market arbitrage performance for the current quarter.</p>
            <div className="flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
               <span>Draft ready</span>
               <div className="w-1 h-1 rounded-full bg-muted" />
               <span>1.2MB PDF Generated</span>
            </div>
         </div>
      </div>
    </div>
  );
}
