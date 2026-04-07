import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFarmStore, DailyLog } from '@/store/farmStore';
import { Upload, FileText, Mic, Wifi, Save, Settings, X, RefreshCw, ChevronRight, Activity, TrendingUp, AlertTriangle, CheckCircle, CloudRain, MapPin, Check } from 'lucide-react';
import { toast } from 'sonner';
import DoubleEggInput from '@/components/DoubleEggInput';
import TawaTransition from '@/components/TawaTransition';
import { synthesizeIntelligence, IntelligencePak } from '@/lib/dataAgent';
import { motion, AnimatePresence } from 'framer-motion';

const tabs = [
  { id: 'hero', label: 'Intelligence Sync', icon: '🥚' },
  { id: 'manual', label: 'Quick Entry', icon: '⚡' },
  { id: 'voice', label: 'Voice Assistant', icon: '🎙️' },
  { id: 'api', label: 'Weather Sync', icon: '🌍' },
];

function playSuccessChirp() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  } catch(e) {}
}

function ManualEntryPanel({ onComplete }: { onComplete: () => void }) {
  const { addDailyLog, refreshIntelligence } = useFarmStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    eggsProduced: '', feedConsumed: '', mortality: '', bodyWeight: '',
    eggsSold: '', eggsBroken: '', eggPrice: '', eggsStored: '', immunityScore: ''
  });

  const handleSubmit = () => {
    if(!form.eggsProduced || !form.feedConsumed) return toast.error("Please fill core operational fields.");
    setLoading(true);
    
    setTimeout(() => {
      const log = {
        id: `manual-log-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        eggsProduced: Number(form.eggsProduced) || 0,
        eggsSold: Number(form.eggsSold) || Number(form.eggsProduced) || 0,
        eggsBroken: Number(form.eggsBroken) || 0,
        eggsStored: Number(form.eggsStored) || 0,
        eggsExpired: 0, eggsReturned: 0,
        eggPrice: Number(form.eggPrice) || 6.5,
        feedConsumed: Number(form.feedConsumed) || 0,
        mortality: Number(form.mortality) || 0,
        tempAvg: 28, humidityAvg: 60,
        immunityScore: Number(form.immunityScore) || 85,
        wholesalePrice: Number(form.eggPrice) ? Number(form.eggPrice) * 0.8 : 5.5,
        bodyWeight: Number(form.bodyWeight) || 1.9,
        ammonia: 10, ventilationScore: 85, demandScore: 80
      };
      
      addDailyLog(log);
      refreshIntelligence();
      setLoading(false);
      setSuccess(true);
      playSuccessChirp();
      
      setTimeout(() => {
        onComplete();
      }, 1500);
    }, 1200);
  };

  return (
    <div className="max-w-3xl mx-auto animate-slide-up relative">
      <AnimatePresence>
        {success && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm rounded-3xl">
             <div className="w-24 h-24 bg-[#22c55e]/20 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(34,197,94,0.4)]">
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.5, repeat: 2 }}>
                  <span className="text-5xl">🐣</span>
                </motion.div>
             </div>
             <h3 className="text-2xl font-bold mt-4 text-[#22c55e]">Master Timeline Synced!</h3>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stat-card space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2"><Upload size={16} /> Core Production</h3>
          <div className="space-y-4">
            <label className="block">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Total Production</span>
              <input value={form.eggsProduced} onChange={e=>setForm({...form, eggsProduced: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="0" />
            </label>
            <div className="flex gap-4">
              <label className="block flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Sold</span>
                <input value={form.eggsSold} onChange={e=>setForm({...form, eggsSold: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="0" />
              </label>
              <label className="block flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Price (₹)</span>
                <input value={form.eggPrice} onChange={e=>setForm({...form, eggPrice: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="6.5" />
              </label>
            </div>
            <div className="flex gap-4">
              <label className="block flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Storage</span>
                <input value={form.eggsStored} onChange={e=>setForm({...form, eggsStored: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="0" />
              </label>
              <label className="block flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Broken</span>
                <input value={form.eggsBroken} onChange={e=>setForm({...form, eggsBroken: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="0" />
              </label>
            </div>
          </div>
        </div>
        <div className="stat-card space-y-4 border-l-4 border-l-primary">
          <h3 className="text-sm font-bold flex items-center gap-2"><RefreshCw size={16} /> Biological Metrics</h3>
          <div className="space-y-4">
            <label className="block">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Feed Consumed (kg)</span>
              <input value={form.feedConsumed} onChange={e=>setForm({...form, feedConsumed: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="0" />
            </label>
            <div className="flex gap-4">
              <label className="block flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Mortality</span>
                <input value={form.mortality} onChange={e=>setForm({...form, mortality: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-destructive transition-colors" placeholder="0" />
              </label>
              <label className="block flex-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Weight (kg)</span>
                <input value={form.bodyWeight} onChange={e=>setForm({...form, bodyWeight: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="1.9" step="0.1" />
              </label>
            </div>
            <label className="block">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Immunity Score (0-100)</span>
              <input value={form.immunityScore} onChange={e=>setForm({...form, immunityScore: e.target.value})} type="number" className="w-full mt-1 bg-transparent border-b border-border py-2 text-xl font-bold outline-none focus:border-primary transition-colors" placeholder="85" />
            </label>
          </div>
        </div>
      </div>
      <button onClick={handleSubmit} disabled={loading} className={`cta-button w-full mt-8 flex items-center justify-center gap-2 ${loading?'animate-pulse':''}`}>
        {loading ? (
          <><div className="w-5 h-5 flex items-center justify-center animate-spin text-xl">🥚</div> Synthesizing Timeline...</>
        ) : (
          <>Sync Data & Update Models <ChevronRight size={18} /></>
        )}
      </button>
    </div>
  );
}

const voiceQuestions = [
  { key: 'eggsProduced', q: 'How many eggs were produced today?' },
  { key: 'eggsSold', q: 'How many were sold?' },
  { key: 'eggPrice', q: 'What was the selling price per egg?' },
  { key: 'eggsBroken', q: 'How many broken eggs?' },
  { key: 'mortality', q: 'How many bird mortalities were there?' },
  { key: 'feedConsumed', q: 'How many kilograms of feed were consumed?' },
];

function VoiceAgentPanel({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [transcript, setTranscript] = useState("");
  const { addDailyLog, refreshIntelligence } = useFarmStore();
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = (text: string, callback?: () => void) => {
    if(window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => { if(callback) callback(); };
    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return toast.error("Speech Recognition not supported.");
    
    if(step >= voiceQuestions.length) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    
    if(!isListening) {
      speak(voiceQuestions[step].q, () => {
        setIsListening(true);
        recognition.start();
      });
    } else {
       recognition.start();
    }
    
    recognition.onend = () => setIsListening(false);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
       const text = event.results[0][0].transcript;
       setTranscript(text);
       
       const numMatch = text.match(/\d+(?:\.\d+)?/);
       if(numMatch) {
         const val = parseFloat(numMatch[0]);
         setAnswers(p => ({ ...p, [voiceQuestions[step].key]: val }));
         
         const isLast = step === voiceQuestions.length - 1;
         if(!isLast) {
            setStep(s => s + 1);
            setTimeout(() => { document.getElementById('btn-mic')?.click(); }, 1000);
         } else {
            speak("Thank you, synthesizing operational timeline.", () => {
               saveVoiceData({...answers, [voiceQuestions[step].key]: val});
            });
         }
       } else {
         speak(`I didn't catch a number. ${voiceQuestions[step].q}`, () => recognition.start());
       }
    };
  };

  const saveVoiceData = (finalAns: Record<string, number>) => {
     const log = {
        id: `voice-log-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        eggsProduced: finalAns.eggsProduced || 0,
        eggsSold: finalAns.eggsSold || 0,
        eggsBroken: finalAns.eggsBroken || 0,
        eggsStored: Math.max(0, (finalAns.eggsProduced || 0) - (finalAns.eggsSold || 0)),
        eggsExpired: 0, eggsReturned: 0,
        eggPrice: finalAns.eggPrice || 6.5,
        feedConsumed: finalAns.feedConsumed || 0,
        mortality: finalAns.mortality || 0,
        tempAvg: 28, humidityAvg: 60,
        immunityScore: 85,
        wholesalePrice: (finalAns.eggPrice || 6.5) * 0.8,
        bodyWeight: 1.9,
        ammonia: 10, ventilationScore: 85, demandScore: 80
     };
     addDailyLog(log);
     refreshIntelligence();
     playSuccessChirp();
     setTimeout(() => onComplete(), 1500);
  };

  return (
     <div className="flex flex-col items-center justify-center p-8 text-center space-y-6 max-w-lg mx-auto bg-card rounded-3xl shadow-xl border border-border/50">
        <div className="relative">
          {isListening && <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0, 0.5, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute inset-0 bg-primary rounded-full blur-xl" />}
          <button 
            id="btn-mic"
            onClick={startListening}
            className={`w-28 h-28 relative z-10 rounded-full flex items-center justify-center text-white shadow-2xl transition-all ${isListening ? 'bg-primary scale-110 shadow-[0_0_40px_rgba(34,197,94,0.5)]' : 'bg-farm-black hover:scale-105'}`}
          >
            {isListening ? (
               <span className="text-5xl animate-bounce">🐔</span>
            ) : (
               <span className="text-5xl opacity-80 group-hover:opacity-100">🐔</span>
            )}
            <div className="absolute -bottom-2 right-0 bg-white text-primary rounded-full p-1.5 shadow-md">
               <Mic size={16} />
            </div>
          </button>
        </div>
        <div>
          <h3 className="text-2xl font-bold text-farm-black">
            {step >= voiceQuestions.length ? "Processing Data..." : voiceQuestions[step].q}
          </h3>
          <p className="text-sm text-muted-foreground mt-2 min-h-6 italic">"{transcript}"</p>
        </div>
        
        {Object.keys(answers).length > 0 && (
          <div className="w-full mt-6 flex flex-wrap gap-2 justify-center">
             {Object.entries(answers).map(([k, v]) => (
                <span key={k} className="px-3 py-1 bg-muted rounded-full text-xs font-bold text-farm-black">
                  {k}: <span className="text-primary">{v}</span>
                </span>
             ))}
          </div>
        )}
     </div>
  );
}

function WeatherSyncPanel({ onComplete }: { onComplete: () => void }) {
  const [status, setStatus] = useState<'idle'|'locating'|'fetching'|'success'>('idle');
  const { addDailyLog, refreshIntelligence, dailyLogs } = useFarmStore();

  const handleSync = () => {
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus('fetching');
        // Mock OpenWeather Call
        setTimeout(() => {
          setStatus('success');
          // Append environmental data to latest log or create a generic one
          if(dailyLogs.length > 0) {
             // In a real app we would update the exact log. For demo, we just trigger intelligence refresh
             refreshIntelligence();
          }
          toast.success(`Weather synced for Lat: ${pos.coords.latitude.toFixed(2)}`);
          setTimeout(() => onComplete(), 1500);
        }, 1500);
      },
      () => {
         toast.error("Location access denied. Please enable in browser.");
         setStatus('idle');
      }
    );
  };

  return (
    <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-6">
       <div className="relative">
         {status !== 'idle' && status !== 'success' && (
           <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 4, ease: "linear" }} className="absolute -inset-4 border-2 border-dashed border-primary rounded-full opacity-30" />
         )}
         <button 
           onClick={handleSync}
           className={`w-20 h-20 relative z-10 rounded-full flex items-center justify-center text-white shadow-xl transition-all ${status === 'success' ? 'bg-[#22c55e]' : 'bg-primary hover:scale-105'}`}
         >
           {status === 'success' ? <Check size={32} /> : <CloudRain size={32} />}
         </button>
       </div>
       <div>
         <h3 className="text-xl font-bold text-farm-black">
           {status === 'idle' ? "Sync Environmental Data" : status === 'locating' ? "Acquiring Coordinates..." : status === 'fetching' ? "Downloading Weather Matrix..." : "Environment Synced!"}
         </h3>
         <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
           Bind real-time API weather data (Temp, Humidity, Barometric) to your physical production loop.
         </p>
       </div>
    </div>
  );
}

export default function InputCenter() {
  const [active, setActive] = useState('hero');
  const [showTawa, setShowTawa] = useState(false);
  const [analysis, setAnalysis] = useState<IntelligencePak | null>(null);
  const { refreshIntelligence, farm, dailyLogs } = useFarmStore();
  const navigate = useNavigate();

  const handleComplete = () => {
    setShowTawa(true);
    setTimeout(() => {
      setShowTawa(false);
      
      const pak = synthesizeIntelligence(dailyLogs, farm);
      setAnalysis(pak);

      toast.success('System timeline converged successfully. 🧠');
    }, 4500);
  };

  const handleHeroComplete = (data: DailyLog[]) => {
    if (data && Array.isArray(data)) {
       useFarmStore.getState().addBulkLogs(data);
    }
    handleComplete();
  };

  const redirectToDashboard = () => {
     // Animate page slide
     navigate('/dashboard');
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto px-4 pb-20">
      <TawaTransition isVisible={showTawa} onComplete={() => {}} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">B2B OS</span>
            <span className="text-muted-foreground text-xs">v4.2.0-stable</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-farm-black">Data ingestion</h2>
          <p className="text-sm text-muted-foreground mt-1">High-fidelity synchronization for poultry intelligence units.</p>
        </div>
        
        <div className="flex gap-1 p-1 bg-muted/30 rounded-xl border border-border/50">
          {tabs.map((t) => (
            <button 
              key={t.id} 
              onClick={() => setActive(t.id)} 
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${active === t.id ? 'bg-white text-farm-black shadow-sm' : 'text-muted-foreground hover:bg-white/50'}`}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[500px]">
        {active === 'hero' && !analysis && (
          <div className="animate-scale-in">
            <DoubleEggInput onComplete={handleHeroComplete} />
          </div>
        )}
        
        {active === 'manual' && !analysis && (
          <ManualEntryPanel onComplete={handleComplete} />
        )}
        
        {active === 'voice' && !analysis && (
          <VoiceAgentPanel onComplete={handleComplete} />
        )}
        
        {active === 'api' && !analysis && (
          <WeatherSyncPanel onComplete={handleComplete} />
        )}

        {analysis && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex items-center justify-between bg-primary/10 border border-primary/20 rounded-xl p-6">
              <div>
                <h3 className="text-2xl font-bold text-farm-black flex items-center gap-2">
                  <Activity className="text-primary" /> Analysis Complete
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{analysis.summary}</p>
              </div>
              <button onClick={redirectToDashboard} className="cta-button">
                 View Full Dashboard <ChevronRight size={16} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="stat-card border-l-4 border-l-primary">
                <p className="text-[10px] uppercase font-bold text-primary tracking-widest mb-2 text-left">Health Index</p>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="text-5xl font-black text-farm-black"
                >{analysis.healthIndex}<span className="text-2xl text-muted-foreground font-medium">/100</span></motion.div>
              </div>
              <div className="stat-card border-l-4 border-l-[#22c55e]">
                <p className="text-[10px] uppercase font-bold text-[#22c55e] tracking-widest mb-2 text-left">Monetary Efficiency</p>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                  className="text-5xl font-black text-farm-black"
                >{analysis.monetaryEfficiency}<span className="text-2xl text-muted-foreground font-medium">%</span></motion.div>
              </div>
            </div>

            {analysis.riskVectors.length > 0 && (
              <div className="space-y-4 animate-slide-up">
                <h4 className="font-bold text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <AlertTriangle size={14} /> Risk Vectors Detected
                </h4>
                {analysis.riskVectors.map(r => (
                  <div key={r.id} className="p-4 rounded-xl border border-destructive/20 bg-destructive/5 flex items-start gap-4">
                     <AlertTriangle className="text-destructive shrink-0" size={20} />
                     <div>
                       <h5 className="font-bold text-farm-black">{r.vector} <span className="text-xs ml-2 px-2 py-0.5 rounded bg-farm-black text-white">Score: {r.score}</span></h5>
                       <p className="text-sm text-muted-foreground mt-1">{r.description}</p>
                     </div>
                  </div>
                ))}
              </div>
            )}
            
            {analysis.riskVectors.length === 0 && (
               <div className="p-6 rounded-xl border border-[#22c55e]/20 bg-[#22c55e]/5 flex items-center gap-4">
                  <CheckCircle className="text-[#22c55e]" size={24} />
                  <div>
                    <h5 className="font-bold text-farm-black">No Immediate Risks</h5>
                    <p className="text-sm text-muted-foreground mt-1">Your flock metrics are completely nominal.</p>
                  </div>
               </div>
            )}
            
            <button onClick={() => setAnalysis(null)} className="text-sm text-muted-foreground underline mt-4">Ingest More Data</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
