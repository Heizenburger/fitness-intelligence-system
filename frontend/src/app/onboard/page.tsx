'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  User, 
  Dumbbell, 
  Utensils, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Check, 
  Target, 
  Coins, 
  AlertTriangle,
  Calculator,
  Info,
  X,
  Home as HomeIcon
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const LOADING_PHASES = [
  "Constructing personalized biometric baseline...",
  "Computing TDEE and target caloric partitions...",
  "Synthesizing localized progressive overload volume constraints...",
  "Configuring budget-aligned meal pathways...",
  "Assembling your complete virtual coach profile..."
];

function InfoTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center ml-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="text-zinc-500 hover:text-emerald-400 p-0.5 rounded-full transition-colors"
      >
        <Info size={12} />
      </button>
      {open && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56 p-2.5 bg-zinc-900 border border-zinc-700 text-[10px] text-zinc-300 rounded-xl shadow-2xl backdrop-blur-md leading-relaxed">
          {text}
        </span>
      )}
    </span>
  );
}

interface OnboardingFormData {
  name: string;
  gender: string;
  age: number;
  weight: number;
  height: number;
  bodyFat: string | number;
  fitnessGoal: string;
  experienceLevel: string;
  workoutFrequency: number;
  workoutPreference: string;
  dietPreference: string;
  allergies: string;
  budgetLimit: number;
  currency: string;
  budgetCycle: string;
}

export default function Onboard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [error, setError] = useState('');
  
  // US Navy Calculator Modal state
  const [showNavyCalc, setShowNavyCalc] = useState(false);
  const [neckCm, setNeckCm] = useState(38);
  const [waistCm, setWaistCm] = useState(85);
  const [hipCm, setHipCm] = useState(95);
  const [calcBfResult, setCalcBfResult] = useState<number | null>(null);
  const [existingProfile, setExistingProfile] = useState<{ name?: string } | null>(null);

  const [formData, setFormData] = useState<OnboardingFormData>({
    name: 'Aman Adil',
    gender: 'Male',
    age: 21,
    weight: 75,
    height: 175,
    bodyFat: '',
    fitnessGoal: 'muscle_gain',
    experienceLevel: 'intermediate',
    workoutFrequency: 4,
    workoutPreference: 'gym',
    dietPreference: 'non_veg',
    allergies: '',
    budgetLimit: 350,
    currency: 'INR',
    budgetCycle: 'daily'
  });

  // Check if user already has an active profile in localStorage
  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const cachedProfile = localStorage.getItem('fitnessProfile');
        const cachedProtocol = localStorage.getItem('fitnessProtocol');
        if (cachedProfile && cachedProtocol) {
          setExistingProfile(JSON.parse(cachedProfile));
        }
      } catch (e) {
        console.error(e);
      }
    });
  }, []);

  // Cycle loading messages during protocol generation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingPhase(prev => (prev + 1) % LOADING_PHASES.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['age', 'weight', 'height', 'workoutFrequency', 'budgetLimit', 'bodyFat'].includes(name)
        ? value === '' ? '' : parseInt(value)
        : value
    }));
  };

  const handleSelectCard = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const computeNavyBf = () => {
    const h = formData.height || 175;
    let bf = 0;
    if (formData.gender === 'Female') {
      if (waistCm + hipCm - neckCm <= 0) return;
      bf = 163.205 * Math.log10(waistCm + hipCm - neckCm) - 97.684 * Math.log10(h) - 78.387;
    } else {
      if (waistCm - neckCm <= 0) return;
      bf = 86.010 * Math.log10(waistCm - neckCm) - 70.041 * Math.log10(h) + 36.76;
    }
    const finalBf = Math.max(4, Math.min(60, Math.round(bf * 10) / 10));
    setCalcBfResult(finalBf);
  };

  const applyCalculatedBf = () => {
    if (calcBfResult !== null) {
      setFormData(prev => ({ ...prev, bodyFat: Math.round(calcBfResult) }));
      setShowNavyCalc(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE}/api/profiles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.details || errJson?.error || 'API Request Failed. Please ensure the backend is running.');
      }
      const data = await response.json();
      
      // Store in localStorage for dashboard and persistent caching
      localStorage.setItem('fitnessUserId', data.userId);
      localStorage.setItem('fitnessProfile', JSON.stringify(data.profile));
      localStorage.setItem('fitnessProtocol', JSON.stringify(data.protocol));
      
      router.push('/dashboard');
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Error generating protocol. Please try again.';
      setError(errorMessage);
      setLoading(false);
    }
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08080a] text-zinc-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] pointer-events-none opacity-20 blur-[120px] bg-emerald-500 rounded-full animate-glow-pulse" />
        
        <div className="max-w-md w-full text-center space-y-8 z-10">
          <div className="relative inline-flex items-center justify-center">
            <div className="w-20 h-20 rounded-3xl border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
            <Sparkles className="absolute text-emerald-400 animate-pulse" size={32} />
          </div>
          
          <div className="space-y-3">
            <h2 className="text-2xl font-bold tracking-tight text-white glow-emerald">
              Synthesizing Your FitForge Plan
            </h2>
            <p className="text-zinc-400 text-sm h-12 flex items-center justify-center px-4 transition-all duration-300">
              {LOADING_PHASES[loadingPhase]}
            </p>
          </div>
          
          <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" 
              style={{ width: `${((loadingPhase + 1) / LOADING_PHASES.length) * 100}%` }}
            />
          </div>
          <p className="text-xs text-zinc-500">This may take up to 10 seconds</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 py-12 px-6 flex flex-col items-center justify-center relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none opacity-10 blur-[150px] bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] pointer-events-none opacity-5 blur-[120px] bg-blue-500 rounded-full" />

      {/* Top Bar with Home Link */}
      <div className="max-w-xl w-full flex items-center justify-between mb-4 z-10">
        <Link 
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-400 font-semibold transition-colors p-2 rounded-lg hover:bg-zinc-900"
        >
          <HomeIcon size={14} /> Back to Home
        </Link>
        <span className="text-[10px] text-zinc-500 font-mono">Step {step} of 3</span>
      </div>

      <div className="max-w-xl w-full z-10">
        {/* Onboarding Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 mb-3 animate-glow-pulse">
            <Dumbbell size={24} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Setup Your FitForge Profile</h1>
          <p className="text-zinc-400 text-xs sm:text-sm mt-1">Let our system calibrate your personalized workouts and INR-optimized nutrition.</p>
        </div>

        {/* Existing Active Profile Alert Banner */}
        {existingProfile && (
          <div className="mb-8 p-4 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs animate-fade-in shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex-shrink-0">
                <Sparkles size={16} />
              </div>
              <div className="text-left">
                <p className="font-bold text-white">Active Plan Found: {existingProfile.name || 'Your Profile'}</p>
                <p className="text-zinc-400 text-[11px]">You can return to your dashboard or continue below to build a new plan.</p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 text-black font-bold rounded-xl text-xs hover:bg-emerald-400 transition-all flex-shrink-0 shadow-md"
            >
              Open Dashboard →
            </Link>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8 flex items-center justify-between relative px-2">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-zinc-900 z-0" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-emerald-500 transition-all duration-300 z-0"
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          />

          {[1, 2, 3].map(s => (
            <button 
              key={s}
              type="button"
              onClick={() => { if (s < step || (s === 2 && formData.name) || (s === 3 && step === 2)) setStep(s); }}
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border transition-all duration-300 z-10 ${
                s < step 
                  ? 'bg-emerald-500 border-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                  : s === step
                    ? 'bg-[#08080a] border-emerald-400 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                    : 'bg-[#08080a] border-zinc-800 text-zinc-500'
              }`}
            >
              {s < step ? <Check size={14} /> : s}
            </button>
          ))}
        </div>

        {/* Error Box */}
        {error && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form panel */}
        <div className="glass-panel rounded-3xl p-8 border border-zinc-800/80 shadow-2xl relative">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-700/30 to-transparent" />

          {/* STEP 1: physical metrics */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <User size={18} className="text-emerald-400" /> Physical Biometrics
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Name</label>
                  <input 
                    name="name" 
                    type="text" 
                    className="w-full bg-zinc-950/60 focus:bg-zinc-950 p-4 rounded-xl border border-zinc-800 focus:border-emerald-500 focus:outline-none transition-all text-sm text-white" 
                    value={formData.name} 
                    onChange={handleChange} 
                    required 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Gender</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Male', 'Female'].map(g => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => handleSelectCard('gender', g)}
                          className={`p-3 rounded-xl border text-xs font-medium transition-all ${
                            formData.gender === g 
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                              : 'bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Age</label>
                    <input 
                      name="age" 
                      type="number" 
                      className="w-full bg-zinc-950/60 focus:bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 focus:border-emerald-500 focus:outline-none transition-all text-sm text-white" 
                      value={formData.age} 
                      onChange={handleChange} 
                      min="12" 
                      max="100" 
                      required 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Height (cm)</label>
                    <input 
                      name="height" 
                      type="number" 
                      className="w-full bg-zinc-950/60 focus:bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 focus:border-emerald-500 focus:outline-none transition-all text-sm text-white" 
                      value={formData.height} 
                      onChange={handleChange} 
                      min="100" 
                      max="250" 
                      required 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Weight (kg)</label>
                    <input 
                      name="weight" 
                      type="number" 
                      className="w-full bg-zinc-950/60 focus:bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 focus:border-emerald-500 focus:outline-none transition-all text-sm text-white" 
                      value={formData.weight} 
                      onChange={handleChange} 
                      min="30" 
                      max="300" 
                      required 
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Body Fat % <InfoTooltip text="Optional metric. Helps fine-tune caloric expenditure." />
                      </label>
                    </div>
                    <input 
                      name="bodyFat" 
                      type="number" 
                      className="w-full bg-zinc-950/60 focus:bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 focus:border-emerald-500 focus:outline-none transition-all text-sm text-white" 
                      value={formData.bodyFat} 
                      onChange={handleChange} 
                      placeholder="e.g. 15" 
                      min="3" 
                      max="60" 
                    />
                  </div>
                </div>

                {/* US Navy Calculator Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNavyCalc(!showNavyCalc);
                      if (!calcBfResult) computeNavyBf();
                    }}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1.5 p-1"
                  >
                    <Calculator size={14} />
                    <span>Don&apos;t know your body fat %? Estimate with US Navy Method</span>
                  </button>
                </div>

                {/* US Navy Method Modal/Drawer */}
                {showNavyCalc && (
                  <div className="p-5 bg-zinc-950 rounded-2xl border border-emerald-500/30 space-y-4 animate-fade-in text-xs">
                    <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <Calculator size={14} className="text-emerald-400" /> US Navy Body Fat Calculator
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setShowNavyCalc(false)}
                        className="text-zinc-500 hover:text-zinc-300 p-1"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    
                    <p className="text-zinc-400 text-[11px]">
                      Enter tape measurements in cm. Uses circumference formulas validated by the US Department of Defense.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Neck Circumference (cm)</label>
                        <input
                          type="number"
                          value={neckCm}
                          onChange={(e) => setNeckCm(parseFloat(e.target.value) || 0)}
                          className="w-full bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">
                          {formData.gender === 'Female' ? 'Waist (at navel) (cm)' : 'Abdomen / Waist (cm)'}
                        </label>
                        <input
                          type="number"
                          value={waistCm}
                          onChange={(e) => setWaistCm(parseFloat(e.target.value) || 0)}
                          className="w-full bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 text-xs text-white"
                        />
                      </div>
                      {formData.gender === 'Female' && (
                        <div className="col-span-2">
                          <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Hip Circumference (at widest) (cm)</label>
                          <input
                            type="number"
                            value={hipCm}
                            onChange={(e) => setHipCm(parseFloat(e.target.value) || 0)}
                            className="w-full bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 text-xs text-white"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-900">
                      <button
                        type="button"
                        onClick={computeNavyBf}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Calculate
                      </button>

                      {calcBfResult !== null && (
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-emerald-400 text-sm">{calcBfResult}% Fat</span>
                          <button
                            type="button"
                            onClick={applyCalculatedBf}
                            className="bg-emerald-500 hover:bg-emerald-400 text-black px-3 py-1.5 rounded-lg font-bold text-xs"
                          >
                            Apply Value
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3">
                <Link
                  href="/"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 py-4 rounded-xl font-bold transition-all text-xs"
                >
                  <ArrowLeft size={16} /> Home
                </Link>
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-2 inline-flex items-center justify-center gap-2 bg-emerald-500 text-black py-4 rounded-xl font-bold hover:bg-emerald-400 transition-all duration-300 shadow-[0_4px_20px_rgba(16,185,129,0.2)] text-xs"
                >
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: fitness objective */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Target size={18} className="text-emerald-400" /> Fitness Goals & Preferences
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
                    Primary Fitness Objective <InfoTooltip text="Determines whether caloric surplus or deficit is configured." />
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'muscle_gain', label: 'Gain Muscle' },
                      { key: 'fat_loss', label: 'Lose Fat' },
                      { key: 'recomp', label: 'Recomposition' }
                    ].map(goal => (
                      <button
                        key={goal.key}
                        type="button"
                        onClick={() => handleSelectCard('fitnessGoal', goal.key)}
                        className={`p-3.5 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-1.5 transition-all ${
                          formData.fitnessGoal === goal.key 
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                            : 'bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span>{goal.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                      Training Experience <InfoTooltip text="Tailors exercise complexity, volume, and rep periodization." />
                    </label>
                    <select 
                      name="experienceLevel" 
                      className="w-full bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none"
                      value={formData.experienceLevel} 
                      onChange={handleChange}
                    >
                      <option value="beginner">Beginner (0-1 yr)</option>
                      <option value="intermediate">Intermediate (1-3 yrs)</option>
                      <option value="advanced">Advanced (3+ yrs)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Frequency (Days/Wk)</label>
                    <input 
                      name="workoutFrequency" 
                      type="number" 
                      className="w-full bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 text-sm text-white focus:border-emerald-500 focus:outline-none" 
                      value={formData.workoutFrequency} 
                      onChange={handleChange} 
                      min="2" 
                      max="7" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">Workout Environment</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'gym', label: 'Commercial Gym' },
                      { key: 'home_bodyweight', label: 'Home/Bodyweight' },
                      { key: 'hybrid', label: 'Hybrid/Mix' }
                    ].map(pref => (
                      <button
                        key={pref.key}
                        type="button"
                        onClick={() => handleSelectCard('workoutPreference', pref.key)}
                        className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all ${
                          formData.workoutPreference === pref.key 
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                            : 'bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span className="text-center">{pref.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 py-4 rounded-xl font-bold transition-all duration-300 text-xs"
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-500 text-black py-4 rounded-xl font-bold hover:bg-emerald-400 transition-all duration-300 shadow-[0_4px_20px_rgba(16,185,129,0.2)] text-xs"
                >
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: nutrition & budget */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Utensils size={18} className="text-emerald-400" /> Nutrition &amp; INR Budget Limits
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">Dietary Preference</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { key: 'veg', label: 'Veg' },
                      { key: 'non_veg', label: 'Non-Veg' },
                      { key: 'vegan', label: 'Vegan' },
                      { key: 'eggetarian', label: 'Eggetarian' }
                    ].map(diet => (
                      <button
                        key={diet.key}
                        type="button"
                        onClick={() => handleSelectCard('dietPreference', diet.key)}
                        className={`p-2.5 rounded-xl border text-[11px] font-medium transition-all ${
                          formData.dietPreference === diet.key 
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                            : 'bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {diet.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">Allergies / Exclusions</label>
                  <input 
                    name="allergies" 
                    type="text" 
                    placeholder="e.g. peanuts, dairy, soy, or none" 
                    className="w-full bg-zinc-950/60 focus:bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 focus:border-emerald-500 focus:outline-none transition-all text-sm text-white" 
                    value={formData.allergies} 
                    onChange={handleChange} 
                  />
                </div>

                <div className="p-4 bg-zinc-950/40 rounded-2xl border border-zinc-850 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                      <Coins size={14} className="text-emerald-400" /> Cost Limits (Indian Rupee - ₹)
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-md">INR (₹) Fixed</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                        Daily Budget Cap (₹) <InfoTooltip text="Maximum estimated daily grocery expenditure for all your meals." />
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-emerald-400 font-bold text-sm">
                          ₹
                        </div>
                        <input 
                          name="budgetLimit" 
                          type="number" 
                          className="w-full bg-zinc-950 pl-8 pr-3 py-2.5 rounded-xl border border-zinc-800 text-sm text-white focus:border-emerald-500 focus:outline-none" 
                          value={formData.budgetLimit} 
                          onChange={handleChange} 
                          min="50" 
                          placeholder="350"
                          required 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">Period</label>
                      <div className="py-2.5 px-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 font-semibold text-center">
                        Per Day
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 py-4 rounded-xl font-bold transition-all duration-300 text-xs"
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-black py-4 rounded-xl font-bold hover:from-emerald-400 hover:to-teal-400 transition-all duration-300 shadow-[0_4px_20px_rgba(16,185,129,0.25)] text-xs"
                >
                  Generate Plan <Sparkles size={14} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}


