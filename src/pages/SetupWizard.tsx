import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFarmStore, FarmSetup } from '@/store/farmStore';
import { ChevronRight, ChevronLeft, Egg } from 'lucide-react';

const breeds = ['White Leghorn', 'Rhode Island Red', 'Plymouth Rock', 'BV-300', 'Lohmann Brown', 'Hy-Line', 'Other'];

export default function SetupWizard() {
  const navigate = useNavigate();
  const setupFarm = useFarmStore((s) => s.setupFarm);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FarmSetup>({
    farmName: '', flockSize: 1000, breed: 'White Leghorn',
    ageWeeks: 20, feedCostPerKg: 28, storageCapacity: 5000,
    location: '', inputMode: 'quick',
  });

  const update = (k: keyof FarmSetup, v: string | number) => setForm((p) => ({ ...p, [k]: v }));

  const steps = [
    {
      title: 'Welcome to PURAIR',
      subtitle: 'Let\'s set up your poultry intelligence system',
      content: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Farm Name</label>
            <input className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all" placeholder="e.g. Sunrise Poultry Farm" value={form.farmName} onChange={(e) => update('farmName', e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Location</label>
            <input className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all" placeholder="e.g. Namakkal, Tamil Nadu" value={form.location} onChange={(e) => update('location', e.target.value)} />
          </div>
        </div>
      ),
    },
    {
      title: 'Flock Details',
      subtitle: 'Tell us about your birds',
      content: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Breed</label>
            <select className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground outline-none" value={form.breed} onChange={(e) => update('breed', e.target.value)}>
              {breeds.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Flock Size: {form.flockSize.toLocaleString()}</label>
            <input type="range" min={100} max={50000} step={100} value={form.flockSize} onChange={(e) => update('flockSize', +e.target.value)} className="w-full accent-primary" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Age (weeks): {form.ageWeeks}</label>
            <input type="range" min={1} max={100} value={form.ageWeeks} onChange={(e) => update('ageWeeks', +e.target.value)} className="w-full accent-primary" />
          </div>
        </div>
      ),
    },
    {
      title: 'Economics',
      subtitle: 'Feed costs and storage capacity',
      content: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Feed Cost (₹/kg)</label>
            <input type="number" className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground outline-none" value={form.feedCostPerKg} onChange={(e) => update('feedCostPerKg', +e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Storage Capacity (eggs)</label>
            <input type="number" className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground outline-none" value={form.storageCapacity} onChange={(e) => update('storageCapacity', +e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Preferred Input Mode</label>
            <div className="flex gap-3">
              {(['quick', 'advanced'] as const).map((m) => (
                <button key={m} onClick={() => update('inputMode', m)} className={`flex-1 py-3 rounded-lg border text-sm font-medium transition-all ${form.inputMode === m ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                  {m === 'quick' ? '⚡ Quick' : '🔬 Advanced'}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
  ];

  const canNext = step === 0 ? form.farmName && form.location : true;

  const handleFinish = () => {
    setupFarm(form);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-scale-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Egg size={32} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">PURAIR</h1>
          <p className="text-sm text-muted-foreground mt-1">Poultry Intelligence OS</p>
        </div>

        <div className="glass-card-premium rounded-2xl p-8">
          <div className="flex gap-2 mb-6">
            {steps.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= step ? 'bg-primary' : 'bg-border'}`} />
            ))}
          </div>

          <h2 className="text-xl font-bold text-foreground">{steps[step].title}</h2>
          <p className="text-sm text-muted-foreground mb-6">{steps[step].subtitle}</p>

          {steps[step].content}

          <div className="flex justify-between mt-8">
            {step > 0 ? (
              <button onClick={() => setStep(step - 1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ChevronLeft size={16} /> Back
              </button>
            ) : <div />}
            {step < steps.length - 1 ? (
              <button onClick={() => canNext && setStep(step + 1)} disabled={!canNext} className="cta-button flex items-center gap-1 disabled:opacity-40">
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button onClick={handleFinish} className="cta-button flex items-center gap-1">
                Launch PURAIR 🚀
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
