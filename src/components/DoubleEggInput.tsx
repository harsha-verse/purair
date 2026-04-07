import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Thermometer, Heart, FileText, ChevronRight } from 'lucide-react';
import { purairApi } from '@/lib/api';
import { toast } from 'sonner';

interface EggProps {
  type: 'physical' | 'biological';
  onUpload: (data: any) => void;
  isFilled: boolean;
  label: string;
  icon: any;
}

const EggContainer = ({ type, onUpload, isFilled, label, icon: Icon }: EggProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(e.type === 'dragover');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      const file = e.dataTransfer.files[0];
      onUpload({ type, file });
    }
  }, [type, onUpload]);

  return (
    <motion.div
      className="relative w-full max-w-[280px] h-[360px] flex flex-col items-center justify-center cursor-pointer"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      onClick={() => {
         const input = document.createElement('input');
         input.type = 'file';
         input.onchange = (e: any) => onUpload({ type, file: e.target.files[0] });
         input.click();
      }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Realistic White Egg Shell */}
        <motion.div
           className="relative w-full h-full egg-shape border border-black/5 shadow-2xl overflow-hidden"
           style={{
             background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #fcfcfc 40%, #f5f5f5 100%)',
             boxShadow: 'inset -10px -10px 30px rgba(0,0,0,0.05), 10px 20px 40px rgba(0,0,0,0.08)'
           }}
           animate={{
             scale: isDragging ? 1.05 : isHovered ? 1.02 : 1,
             rotate: isFilled ? [0, -1, 1, -1, 0] : 0
           }}
           transition={{ rotate: { repeat: isFilled ? Infinity : 0, duration: 0.5 } }}
        >
          {/* Yolk Fill Animation */}
          <AnimatePresence>
            {isFilled && (
              <>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: '75%' }}
                  className="absolute bottom-0 left-0 right-0"
                  style={{
                    background: `linear-gradient(to top, ${type === 'physical' ? '#2E8B57' : '#F4C542'}, transparent)`,
                    opacity: 0.6
                  }}
                />
                {/* Crack Effect */}
                <motion.svg 
                  className="absolute inset-0 w-full h-full p-8 pointer-events-none opacity-30"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  viewBox="0 0 100 100"
                >
                  <path d="M50,20 L48,40 L52,60 L45,80" stroke="#000" strokeWidth="1" fill="none" />
                  <path d="M30,50 L50,55 L70,45" stroke="#000" strokeWidth="1" fill="none" />
                </motion.svg>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-4 text-center p-8">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isFilled ? 'bg-primary text-white scale-110 shadow-lg' : 'bg-muted text-muted-foreground'}`}>
           <Icon size={28} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-farm-black">{label}</h3>
          <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest mt-1">
             {isFilled ? 'Data Ingested ✓' : 'Drop CSV / Tap'}
          </p>
        </div>
      </div>

      {isFilled && (
        <motion.div 
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shadow-lg border-4 border-white"
        >
          ✓
        </motion.div>
      )}
    </motion.div>
  );
};

export default function DoubleEggInput({ onComplete }: { onComplete: (data: any[]) => void }) {
  const [inputs, setInputs] = useState({ physical: false, biological: false });
  const [parsing, setParsing] = useState(false);
  const [mergedData, setMergedData] = useState<any[]>([]);

  const handleUpload = async (payload: { type: 'physical' | 'biological', file: File }) => {
    setParsing(true);
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      const parsedData = purairApi.parseOperationalFile(content, 'csv');
      
      setMergedData(prev => {
        // simple concatenation for the demo, in reality we'd merge by date
        const newMerged = [...prev, ...parsedData].sort((a, b) => a.date.localeCompare(b.date));
        
        setInputs(inputState => {
          const next = { ...inputState, [payload.type]: true };
          if (next.physical && next.biological) {
            toast.success('Metadata Synthesis Successful');
            onComplete(newMerged);
          }
          return next;
        });
        
        return newMerged;
      });
      
      setParsing(false);
    };
    
    reader.readAsText(payload.file);
  };

  return (
    <div className="flex flex-col items-center gap-16 py-8 md:py-16">
      <div className="text-center space-y-4 px-4">
        <h2 className="text-4xl md:text-5xl font-display font-bold text-farm-black tracking-tight">
           Synthesize <em className="text-primary not-italic">Intelligence</em>
        </h2>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto font-medium">Drop physical parameters and biological markers into the synthesis eggs.</p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-20 w-full px-4">
        <EggContainer 
          type="physical" 
          label="Operational" 
          icon={Thermometer} 
          isFilled={inputs.physical} 
          onUpload={handleUpload} 
        />
        
        <div className="hidden md:flex items-center justify-center">
           <div className="w-12 h-12 rounded-full border-2 border-dashed border-border flex items-center justify-center text-muted-foreground animate-pulse">
              <ChevronRight size={20} />
           </div>
        </div>

        <EggContainer 
          type="biological" 
          label="Health Matrix" 
          icon={Heart} 
          isFilled={inputs.biological} 
          onUpload={handleUpload} 
        />
      </div>

      <div className="flex flex-wrap justify-center items-center gap-8 mt-4 text-muted-foreground/60 border-t border-border/50 pt-8 w-full max-w-lg">
        <div className="flex items-center gap-2 font-bold"><FileText size={16} /> <span className="text-[10px] uppercase tracking-widest">CSV Processing</span></div>
        <div className="flex items-center gap-2 font-bold"><Upload size={16} /> <span className="text-[10px] uppercase tracking-widest">Secure Sync</span></div>
      </div>
      
      {parsing && (
         <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[100] flex items-center justify-center">
            <div className="text-center space-y-4">
               <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
               <p className="font-bold text-farm-black animate-pulse">Synthesizing Layers...</p>
            </div>
         </div>
      )}
    </div>
  );
}
