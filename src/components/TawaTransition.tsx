import { motion, AnimatePresence, Variants } from 'framer-motion';
import { Sparkles, Brain } from 'lucide-react';

interface TawaTransitionProps {
  isVisible: boolean;
  onComplete: () => void;
}

const panVariants: Variants = {
  hidden: { y: 100, opacity: 0, scale: 0.8 },
  visible: { 
    y: 0, 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.8, ease: "easeOut" }
  },
  processing: {
    scale: [1, 1.02, 1],
    rotate: [-0.5, 0.5, -0.5],
    transition: { repeat: Infinity, duration: 0.2 }
  }
};

const omeletVariants: Variants = {
  hidden: { scale: 0, opacity: 0, y: -200, rotate: -20 },
  drop: { 
    scale: 1, 
    opacity: 1, 
    y: 0,
    rotate: 0,
    transition: { type: "spring", stiffness: 300, damping: 15 } as any
  },
  sizzle: {
    scale: [1, 1.05, 1],
    rotate: [0, 2, -2, 0],
    transition: { repeat: Infinity, duration: 0.4 }
  },
  pop: {
    scale: 1.5,
    y: -300,
    opacity: 0,
    transition: { duration: 0.6, ease: "easeIn" }
  }
};

export default function TawaTransition({ isVisible, onComplete }: TawaTransitionProps) {
  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isVisible && (
        <motion.div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1 } }}
        >
          <div className="relative flex flex-col items-center gap-12 max-w-2xl w-full px-6">
            <motion.div 
               className="pan-shape w-[400px] h-[400px] flex items-center justify-center"
               variants={panVariants}
               initial="hidden"
               animate="visible"
            >
              {/* Pan Inner Shadow/Glow */}
              <div className="absolute inset-4 rounded-full border border-white/5 bg-black/40 shadow-inner" />
              
              {/* Sizzling Data Strands */}
              <motion.div 
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              >
                {[...Array(20)].map((_, i) => (
                  <motion.div 
                    key={i}
                    className="absolute w-px h-16 bg-primary/40 rounded-full blur-[2px]"
                    style={{ 
                       left: '50%', 
                       top: '50%',
                       transformOrigin: '0 -80px',
                       rotate: i * 18
                    }}
                    animate={{ scaleY: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 0.3, delay: i * 0.05 }}
                  />
                ))}
              </motion.div>

              {/* The "Omelettes" */}
              <div className="relative flex items-center justify-center gap-4">
                 {[0, 1].map((index) => (
                   <motion.div
                     key={index}
                     variants={omeletVariants}
                     initial="hidden"
                     animate={isVisible ? ["drop", "sizzle"] : "pop"}
                     style={{
                       background: 'radial-gradient(circle at 30% 30%, #fef08a 0%, #eab308 50%, #ca8a04 100%)',
                     }}
                     className="relative w-32 h-32 rounded-full shadow-[inset_-4px_-4px_10px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.2)] flex items-center justify-center"
                   >
                     {/* Yolk */}
                     <div className="w-16 h-16 rounded-full bg-orange-400 opacity-90 shadow-inner blur-[1px]" />
                     <motion.div 
                       className="absolute inset-0 rounded-full border border-yellow-200/50"
                       animate={{ opacity: [0.2, 0.8, 0.2] }}
                       transition={{ repeat: Infinity, duration: 0.6 }}
                     />
                   </motion.div>
                 ))}
                 
                 <motion.div 
                   className="absolute text-white flex flex-col items-center gap-2 pointer-events-none"
                   initial={{ opacity: 0, scale: 0.8, y: 50 }}
                   animate={{ opacity: 1, scale: 1, y: 0 }}
                   transition={{ delay: 0.8 }}
                 >
                   <Brain size={32} className="animate-boil text-farm-black mix-blend-overlay" />
                   <div className="px-3 py-1 bg-farm-black/80 rounded-full backdrop-blur-sm border border-white/10 shadow-xl">
                      <p className="text-xs font-display font-bold text-primary tracking-widest uppercase shadow-black">Baking Insights</p>
                   </div>
                 </motion.div>
              </div>

              {/* Sparks / Sizzle Particles */}
              <div className="absolute inset-0">
                {[...Array(15)].map((_, i) => (
                  <motion.div 
                    key={i}
                    className="absolute w-1 h-1 bg-accent rounded-full"
                    style={{ left: '50%', top: '50%' }}
                    animate={{ 
                      x: (Math.random() - 0.5) * 300, 
                      y: (Math.random() - 0.5) * 300, 
                      opacity: [0, 1, 0],
                      scale: [0, 1.5, 0]
                    }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                  />
                ))}
              </div>
            </motion.div>

            <motion.div 
              className="text-center space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-center gap-2 text-primary">
                <Sparkles size={20} className="animate-shimmer" />
                <span className="text-sm font-semibold tracking-widest uppercase">Intelligence Layer Synthesis</span>
              </div>
              <h3 className="text-3xl font-display font-bold text-farm-black">Forging LSTM Forecasts</h3>
              <p className="text-muted-foreground text-sm max-w-sm">Merging physical barn conditions with biological health markers to predict production yield.</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
