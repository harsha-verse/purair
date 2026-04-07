import { useState, useEffect, useRef, useCallback } from 'react';
import { Upload, FlaskConical, TrendingUp, DollarSign, Package, AlertTriangle, Thermometer, BarChart3, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const processingTexts = [
  'Combining physical + biological signals...',
  'Running LSTM forecasting...',
  'Analyzing mortality and heat patterns...',
  'Optimizing shelf life profit...',
  'Preparing farmer recommendations...',
];

// ── Particle system for yolk internals ──────────────────────
function YolkParticleCanvas({ active, color }: { active: boolean; color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<{ x: number; y: number; vx: number; vy: number; r: number; a: number }[]>([]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = 200;
    canvas.height = 260;

    for (let i = 0; i < 20; i++) {
      particles.current.push({
        x: 100 + (Math.random() - 0.5) * 60,
        y: 200 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -Math.random() * 0.8 - 0.2,
        r: 2 + Math.random() * 3,
        a: 0.4 + Math.random() * 0.4,
      });
    }

    let raf: number;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      ctx.clearRect(0, 0, 200, 260);
      particles.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < 120) { p.y = 220; p.x = 100 + (Math.random() - 0.5) * 60; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = p.a;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    };
    animate();
    return () => { cancelAnimationFrame(raf); particles.current = []; };
  }, [active, color]);

  return (
    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-60" style={{ mixBlendMode: 'screen' }} />
  );
}

// ── Realistic White Egg Vessel ──────────────────────────────────────
function EggVessel({
  label, sublabel, icon: Icon, filled, fillPercent, onFill, accepted, shake, broken,
}: {
  label: string; sublabel: string; icon: typeof Upload; filled: boolean;
  fillPercent: number; onFill: () => void; accepted: string[]; shake: boolean; broken: boolean;
}) {
  const eggId = label.replace(/\s+/g, '-').toLowerCase();
  return (
    <div
      className={`relative flex flex-col items-center justify-center transition-all duration-700 cursor-pointer group
        ${shake ? 'animate-[wobble_0.3s_ease-in-out_infinite]' : ''}
        ${broken ? 'scale-95 opacity-80' : 'hover:scale-105'}
      `}
      onClick={() => !filled && onFill()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onFill}
    >
      <div className="relative w-48 h-64 md:w-56 md:h-72">
        {/* Egg Shadow */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-28 h-5 bg-black/10 blur-xl rounded-full" />

        {/* CSS Egg Shape — white ceramic */}
        <div
          className="absolute inset-0 overflow-hidden transition-all duration-700"
          style={{
            borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
            background: 'radial-gradient(ellipse at 35% 30%, #ffffff 0%, #fafafa 40%, #f0f0ee 75%, #e4e4e0 100%)',
            boxShadow: [
              'inset -8px -12px 24px rgba(0,0,0,0.06)',
              'inset 4px 4px 16px rgba(255,255,255,0.8)',
              '0 20px 60px rgba(0,0,0,0.10)',
              '0 4px 15px rgba(0,0,0,0.05)',
            ].join(', '),
          }}
        >
          {/* Yolk fill liquid */}
          <AnimatePresence>
            {filled && (
              <motion.div
                className="absolute bottom-0 left-0 right-0"
                initial={{ height: '0%' }}
                animate={{ height: `${Math.min(fillPercent * 0.8, 78)}%` }}
                transition={{ type: 'spring', damping: 18, stiffness: 35 }}
                style={{
                  background: 'linear-gradient(to top, #F4A010 0%, #FDD835 45%, #FFF176 100%)',
                  opacity: 0.75,
                }}
              />
            )}
          </AnimatePresence>

          {/* Specular highlight */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: '14%', left: '22%', width: '30%', height: '24%',
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(255,255,255,0.85) 0%, transparent 70%)',
              transform: 'rotate(-20deg)',
            }}
          />

          {/* Crack lines */}
          {broken && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 130">
              <motion.path
                d="M50,30 L48,55 L53,80 L46,110"
                stroke="rgba(100,80,60,0.35)" strokeWidth="1.5" fill="none"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: 0.6 }}
              />
              <motion.path
                d="M25,65 L48,72 L72,60"
                stroke="rgba(100,80,60,0.25)" strokeWidth="1" fill="none"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              />
            </svg>
          )}
        </div>

        {/* Liquid Overflow Particles */}
        {filled && <YolkParticleCanvas active={filled} color="#F4C542" />}

        {/* Central Icon */}
        <div className={`absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex items-center justify-center transition-all duration-700 z-10
          ${filled ? 'bg-primary text-white scale-125 shadow-xl shadow-primary/30' : 'bg-white/90 text-primary shadow-lg hover:bg-white'}
        `}>
          <Icon size={28} />
        </div>
      </div>

      {/* Labels */}
      <div className="mt-8 text-center bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/70 w-full shadow-sm">
        <h3 className="text-lg font-bold text-farm-black uppercase tracking-widest">{label}</h3>
        <p className="text-xs text-muted-foreground mt-1">{sublabel}</p>
        
        {filled ? (
          <div className="mt-4 space-y-1">
             <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${fillPercent}%` }} className="h-full bg-primary rounded-full" />
             </div>
             <p className="text-[10px] font-bold text-primary uppercase tracking-tighter">{fillPercent}% Yolk Synthesis</p>
          </div>
        ) : (
          <div className="flex justify-center gap-1.5 mt-4">
             {accepted.map(a => (
               <span key={a} className="px-2 py-0.5 rounded-full bg-muted/40 text-[9px] font-bold text-muted-foreground border border-border/50 uppercase">{a}</span>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tawa Synthesis ──────────────────────────────────────
function TawaSynthesis({ textIdx, progress }: { textIdx: number; progress: number }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] animate-scale-in">
       {/* Background Glow */}
      <div className="absolute w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] -z-10" />
      
      <div className="text-center mb-12">
        <h2 className="text-4xl font-display font-bold text-farm-black">Intelligence Forge</h2>
        <p className="text-sm text-primary font-bold uppercase tracking-widest mt-2 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse-soft" />
            LSTM Synthesis Matrix
        </p>
      </div>

      <div className="relative">
        {/* The Pan (Tawa) */}
        <div className="w-80 h-80 rounded-full relative overflow-hidden" style={{
          background: 'radial-gradient(circle at 30% 30%, #333, #000)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.5), inset 0 2px 20px rgba(255,255,255,0.1)',
        }}>
           {/* Sizzling Yolk (The Omelette) */}
           <motion.div 
             initial={{ scale: 0, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="absolute inset-8 rounded-full shadow-inner"
             style={{
               background: 'radial-gradient(circle at 45% 45%, #FDD835, #F57F17, #BF360C)',
             }}
           >
              {/* Data Particles */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="0.2" opacity="0.3" strokeDasharray="2 4" className="animate-spin-slow" />
                <path d="M 30 50 Q 50 20 70 50" fill="none" stroke="white" strokeWidth="1" opacity="0.2" />
              </svg>
           </motion.div>
        </div>

        {/* Stats around pan */}
        <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="absolute -right-32 top-1/4 glass-card-premium rounded-2xl p-4 shadow-2xl border border-white/50">
           <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Confidence</p>
           <p className="text-2xl font-bold text-farm-black">98.4%</p>
        </motion.div>
        
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="absolute -left-28 bottom-1/4 glass-card-premium rounded-2xl p-4 shadow-2xl border border-white/50" style={{ animationDelay: '0.2s' }}>
           <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Temperature</p>
           <p className="text-xl font-bold text-farm-black">FORGE ACTIVE</p>
        </motion.div>
      </div>

      <div className="mt-12 text-center w-full max-w-sm">
        <p className="text-sm font-bold text-farm-black mb-4">{processingTexts[textIdx]}</p>
        <div className="w-full h-2 bg-muted/30 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary" 
            initial={{ width: 0 }} 
            animate={{ width: `${progress}%` }} 
          />
        </div>
        <p className="text-[10px] font-black text-primary mt-2 uppercase tracking-tighter">Processing Batch 4.2.0.1</p>
      </div>
    </div>
  );
}

// ── Plate Reveal ──────────────────────────────────────
function ResultsServed() {
  const insights = [
    { icon: TrendingUp, label: 'Forecast', value: '820 eggs', color: 'text-primary' },
    { icon: DollarSign, label: 'Profit', value: '₹4,200', color: 'text-primary' },
    { icon: Package, label: 'Optimal', value: 'Sell-Direct', color: 'text-farm-black' },
    { icon: AlertTriangle, label: 'Risk', value: 'Low', color: 'text-accent' },
  ];

  return (
    <div className="space-y-12 animate-slide-up pb-20">
      <div className="text-center">
        <span className="px-3 py-1 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">Synthesis Complete</span>
        <h2 className="text-4xl font-display font-bold text-farm-black mt-4">B2B Intelligence Pak</h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {insights.map((item, i) => (
          <motion.div 
            key={item.label}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="stat-card group hover:translate-y-[-4px] transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary group-hover:scale-110 transition-transform">
               <item.icon size={20} />
            </div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{item.label}</p>
            <p className="text-2xl font-bold text-farm-black mt-1">{item.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => window.location.href = '/dashboard'} className="cta-button shadow-2xl hover:shadow-primary/20">
           Enter Executive Dashboard
        </button>
      </div>
    </div>
  );
}

export default function Lab() {
  const [leftState, setLeftState] = useState<'idle' | 'filling' | 'broken'>('idle');
  const [rightState, setRightState] = useState<'idle' | 'filling' | 'broken'>('idle');
  const [leftPercent, setLeftPercent] = useState(0);
  const [rightPercent, setRightPercent] = useState(0);
  const [phase, setPhase] = useState<'input' | 'shake' | 'cooking' | 'done'>('input');
  const [textIdx, setTextIdx] = useState(0);
  const [cookProgress, setCookProgress] = useState(0);

  const startFill = (side: 'left' | 'right') => {
    const setState = side === 'left' ? setLeftState : setRightState;
    const setPercent = side === 'left' ? setLeftPercent : setRightPercent;
    
    setState('filling');
    let p = 0;
    const interval = setInterval(() => {
      p += 5 + Math.random() * 8;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => setState('broken'), 300);
      }
      setPercent(Math.round(p));
    }, 100);
  };

  useEffect(() => {
    if (leftState === 'broken' && rightState === 'broken' && phase === 'input') {
       setPhase('shake');
       setTimeout(() => setPhase('cooking'), 1500);
    }
  }, [leftState, rightState, phase]);

  useEffect(() => {
    if (phase !== 'cooking') return;
    const interval = setInterval(() => {
      setCookProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => setPhase('done'), 1000);
          return 100;
        }
        return p + 1.2;
      });
      setTextIdx(p => (p + 1) % processingTexts.length);
    }, 100);
    return () => clearInterval(interval);
  }, [phase]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {phase === 'input' || phase === 'shake' ? (
        <div className="space-y-16">
          <div className="text-center">
             <h1 className="text-5xl font-display font-bold text-farm-black tracking-tight leading-tight">
                Synthesize Your <br/> <em className="text-primary not-italic italic">Intelligence Stream</em>
             </h1>
             <p className="text-sm text-muted-foreground mt-4 uppercase tracking-[0.3em] font-bold opacity-60">PURAIR Laboratory v4.2</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-20 justify-items-center">
            <EggVessel
              label="Operational Data"
              sublabel="Physical parameters & logs"
              icon={Upload}
              filled={leftState !== 'idle'}
              fillPercent={leftPercent}
              onFill={() => startFill('left')}
              accepted={['CSV', 'JSON']}
              shake={phase === 'shake'}
              broken={leftState === 'broken'}
            />
            <EggVessel
              label="Biological Matrix"
              sublabel="Genetic & health markers"
              icon={FlaskConical}
              filled={rightState !== 'idle'}
              fillPercent={rightPercent}
              onFill={() => startFill('right')}
              accepted={['API', 'Voice']}
              shake={phase === 'shake'}
              broken={rightState === 'broken'}
            />
          </div>
        </div>
      ) : phase === 'cooking' ? (
        <TawaSynthesis textIdx={textIdx} progress={cookProgress} />
      ) : (
        <ResultsServed />
      )}
    </div>
  );
}
