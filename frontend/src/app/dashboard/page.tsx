'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Dumbbell, 
  Utensils, 
  Calendar, 
  LineChart, 
  FileText, 
  RefreshCw, 
  Plus, 
  Clock, 
  User, 
  TrendingUp, 
  Sparkles, 
  Info,
  TrendingDown,
  Activity,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Home as HomeIcon,
  Droplets,
  Shield,
  Layers,
  Bot,
  Send,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  planModified?: boolean;
}

interface UserProfile {
  name: string;
  gender: string;
  age: number;
  weight: number;
  height: number;
  bodyFat?: string | number;
  fitnessGoal: string;
  experienceLevel: string;
  workoutFrequency: number;
  workoutPreference: string;
  dietPreference: string;
  allergies?: string;
  budgetLimit: number;
  currency: string;
  budgetCycle?: string;
}

interface Exercise {
  exerciseName: string;
  sets: number;
  repsRange: string;
  targetRpe: number;
  restingIntervalSeconds?: number;
  coachingCue?: string;
}

interface RoutineSplit {
  dayName: string;
  focus: string;
  exercises: Exercise[];
}

interface WorkoutProtocol {
  programName: string;
  weeklyFrequency: number;
  progressiveOverloadStrategy: string;
  routineSplits: RoutineSplit[];
}

interface MealIngredient {
  itemName: string;
  portionSize: string;
  estimatedCost: number;
}

interface Meal {
  mealName: string;
  timeWindow: string;
  ingredients: MealIngredient[];
  proteinG: number;
  carbsG: number;
  fatsG: number;
  caloriesKcal: number;
}

interface VitaminItem {
  name: string;
  purpose: string;
  foodSources: string;
  dailyDose?: string;
}

interface MineralItem {
  name: string;
  purpose: string;
  foodSources: string;
  dailyDose?: string;
}

interface MicronutrientGuide {
  hydrationGuide?: string;
  dailyFiberG?: number;
  essentialVitamins?: VitaminItem[];
  essentialMinerals?: MineralItem[];
}

interface NutritionProtocol {
  dailyBudgetLimit: number;
  estimatedDailyCost: number;
  currency: string;
  meals: Meal[];
  budgetShoppingTips?: string[];
  micronutrientGuide?: MicronutrientGuide;
}

interface UserMetadata {
  tdee: number;
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatsG: number;
  surplusOrDeficitAmount?: number;
}

interface AdaptiveProtocol {
  userMetadata: UserMetadata;
  workoutProtocol: WorkoutProtocol;
  nutritionProtocol: NutritionProtocol;
}

interface WorkoutLog {
  id?: string;
  exerciseName: string;
  dayName: string;
  setNumber: number;
  weight: number;
  reps: number;
  rpe: number;
  timestamp: string;
}

function Tooltip({ text }: { text: string }) {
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
        <Info size={13} />
      </button>
      {open && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-60 p-2.5 bg-zinc-900 border border-zinc-700 text-[10.5px] text-zinc-300 rounded-xl shadow-2xl backdrop-blur-md leading-relaxed">
          {text}
        </span>
      )}
    </span>
  );
}

function renderFormattedMessage(content: string) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed text-xs">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;
        const parts = line.split(/(\*\*.*?\*\*)/g);
        const renderedLine = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pIdx} className="text-white font-bold">{part.slice(2, -2)}</strong>;
          }
          return part;
        });

        if (line.trim().startsWith('- ') || line.trim().startsWith('• ') || line.trim().startsWith('* ')) {
          const cleanBullet = line.trim().replace(/^[-•*]\s*/, '');
          const bulletParts = cleanBullet.split(/(\*\*.*?\*\*)/g).map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={pIdx} className="text-white font-bold">{part.slice(2, -2)}</strong>;
            }
            return part;
          });
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span className="flex-1 text-zinc-300">{bulletParts}</span>
            </div>
          );
        }

        return <p key={idx} className="text-zinc-300">{renderedLine}</p>;
      })}
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'workouts' | 'nutrition' | 'assistant' | 'logger'>('overview');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [protocol, setProtocol] = useState<AdaptiveProtocol | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [logWeight, setLogWeight] = useState<string>('');
  const [logReps, setLogReps] = useState<string>('');
  const [logRpe, setLogRpe] = useState<string>('8');
  const [logSetNum, setLogSetNum] = useState<number>(1);
  const [logStatus, setLogStatus] = useState<string>('');
  const [pdfGenerating, setPdfGenerating] = useState(false);

  const [activeWorkoutDayIndex, setActiveWorkoutDayIndex] = useState<number>(0);

  // AI Assistant & Plan Customizer State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: "👋 Hello! I am your **FitForge AI Coach & Plan Customizer**.\n\nAsk me anything about training, nutrition, or athletic recovery. If you'd like to adjust your current plan, just say the word (e.g. *'Swap oats for eggs in breakfast'* or *'Change Bench Press to Dumbbell Press'*), and I will update your dashboard instantly!",
      timestamp: 'Just now'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const handleSendChatMessage = useCallback(async (overrideText?: string) => {
    const textToSend = overrideText || chatInput;
    if (!textToSend.trim() || chatLoading) return;

    const currentTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgId = 'msg_usr_' + Math.random().toString(36).slice(2, 8);

    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: textToSend.trim(),
      timestamp: currentTimestamp
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!overrideText) setChatInput('');
    setChatLoading(true);

    try {
      const history = chatMessages.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          message: textToSend.trim(),
          conversationHistory: history,
          currentProtocol: protocol,
          userProfile: profile
        })
      });

      const data = await res.json();

      if (data.reply) {
        const aiMsg: ChatMessage = {
          id: 'msg_ai_' + Math.random().toString(36).slice(2, 8),
          role: 'model',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          planModified: data.planModified
        };
        setChatMessages(prev => [...prev, aiMsg]);

        if (data.planModified && data.updatedProtocol) {
          setProtocol(data.updatedProtocol);
          localStorage.setItem('fitnessProtocol', JSON.stringify(data.updatedProtocol));
        }
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        {
          id: 'msg_err_' + Math.random().toString(36).slice(2, 8),
          role: 'model',
          content: "⚠️ I encountered an issue communicating with the AI service. Please make sure the backend is running and try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  }, [chatInput, chatLoading, chatMessages, userId, protocol, profile]);

  const fetchLogs = useCallback(async (uid: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/logs/${uid}`);
      if (res.ok) {
        const data: WorkoutLog[] = await res.json();
        setLogs(data);
        localStorage.setItem(`fitnessLogs_${uid}`, JSON.stringify(data));
      }
    } catch (err) {
      console.warn("Backend offline, relying on cached logs", err);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      const cachedProfile = localStorage.getItem('fitnessProfile');
      const cachedProtocol = localStorage.getItem('fitnessProtocol');
      const cachedUserId = localStorage.getItem('fitnessUserId');

      if (!cachedProtocol || !cachedProfile) {
        router.push('/onboard');
        return;
      }

      try {
        const parsedProfile = JSON.parse(cachedProfile);
        const parsedProtocol = JSON.parse(cachedProtocol);
        setProfile(parsedProfile);
        setProtocol(parsedProtocol);
        
        const initialExercise = parsedProtocol?.workoutProtocol?.routineSplits?.[0]?.exercises?.[0]?.exerciseName || '';
        setSelectedExercise(initialExercise);
      } catch (e) {
        console.error("Error reading stored data:", e);
        router.push('/onboard');
        return;
      }
      
      const uid = cachedUserId || 'usr_guest';
      setUserId(uid);

      const localLogs = localStorage.getItem(`fitnessLogs_${uid}`);
      if (localLogs) {
        try {
          setLogs(JSON.parse(localLogs));
        } catch (e) {
          console.error("Error reading stored logs:", e);
        }
      }

      fetchLogs(uid);
    });
  }, [router, fetchLogs]);

  const handleDayChange = (newIndex: number) => {
    setSelectedDayIndex(newIndex);
    const firstEx = protocol?.workoutProtocol?.routineSplits?.[newIndex]?.exercises?.[0]?.exerciseName || '';
    setSelectedExercise(firstEx);
    setLogSetNum(1);
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentExercises = protocol?.workoutProtocol?.routineSplits?.[selectedDayIndex]?.exercises || [];
    const exerciseToLog = selectedExercise || currentExercises[0]?.exerciseName;
    const currentSplit = protocol?.workoutProtocol?.routineSplits?.[selectedDayIndex];

    if (!exerciseToLog || !logWeight || !logReps || !currentSplit) return;

    const newLog: WorkoutLog = {
      exerciseName: exerciseToLog,
      dayName: currentSplit.dayName,
      setNumber: logSetNum,
      weight: parseFloat(logWeight),
      reps: parseInt(logReps),
      rpe: parseInt(logRpe),
      timestamp: new Date().toISOString()
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem(`fitnessLogs_${userId}`, JSON.stringify(updatedLogs));

    try {
      const res = await fetch(`${API_BASE}/api/logs/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLog)
      });
      if (res.ok) {
        fetchLogs(userId);
      }
    } catch (err) {
      console.warn("Error sync log with server, kept locally", err);
    }

    setLogSetNum(prev => prev + 1);
    setLogReps('');
    setLogStatus('Set logged successfully! ✓');
    setTimeout(() => setLogStatus(''), 3000);
  };

  const handleDeleteLog = async (logIndex: number, logId?: string) => {
    const updatedLogs = logs.filter((_, idx) => idx !== logIndex);
    setLogs(updatedLogs);
    localStorage.setItem(`fitnessLogs_${userId}`, JSON.stringify(updatedLogs));

    if (logId) {
      try {
        await fetch(`${API_BASE}/api/logs/${userId}/${logId}`, {
          method: 'DELETE'
        });
      } catch (err) {
        console.warn("Could not delete from backend:", err);
      }
    }
  };

  const handleExportPdf = async () => {
    if (!protocol || !profile) return;
    setPdfGenerating(true);
    try {
      const response = await fetch(`${API_BASE}/api/export-pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ protocol, userProfile: profile }),
      });
      
      if (!response.ok) throw new Error('PDF Generation Failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${profile.name.replace(/\s+/g, '_') || 'Aman_Adil'}_FitForge_Protocol.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF. Make sure the backend is running.');
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reconfigure your profile? All custom generated data will be reset.')) {
      localStorage.removeItem('fitnessProfile');
      localStorage.removeItem('fitnessProtocol');
      localStorage.removeItem('fitnessUserId');
      router.push('/onboard');
    }
  };

  if (!profile || !protocol) {
    return (
      <div className="min-h-screen bg-[#08080a] text-zinc-400 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
        <span>Syncing FitForge protocols...</span>
      </div>
    );
  }

  const budgetLimitVal = protocol.nutritionProtocol?.dailyBudgetLimit || 1;
  const estimatedCostVal = protocol.nutritionProtocol?.estimatedDailyCost || 0;
  const budgetRatio = estimatedCostVal / budgetLimitVal;
  const targetCalories = protocol.userMetadata?.targetCalories || 2000;
  const tdeeVal = protocol.userMetadata?.tdee || 2000;
  const calorieSurplus = targetCalories - tdeeVal;

  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 flex flex-col md:flex-row selection:bg-emerald-500 selection:text-black">
      
      <aside 
        className={`border-b md:border-b-0 md:border-r border-zinc-900 bg-[#09090c] flex flex-col flex-shrink-0 z-20 transition-all duration-300 ${
          sidebarCollapsed ? 'w-full md:w-20' : 'w-full md:w-64'
        }`}
      >
        <div className="p-4 md:p-5 border-b border-zinc-900 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden group">
            <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500/20 transition-all">
              <Dumbbell size={18} className="animate-pulse" />
            </div>
            {!sidebarCollapsed && (
              <span className="font-extrabold text-sm tracking-tight text-white glow-emerald truncate">
                FitForge
              </span>
            )}
          </Link>
          
          <button 
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {!sidebarCollapsed && (
          <div className="p-3.5 mx-3 my-3 bg-zinc-950/60 rounded-2xl border border-zinc-900 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
              {profile.name?.charAt(0) || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-zinc-200 truncate">{profile.name}</p>
              <p className="text-[10px] text-zinc-500 truncate capitalize">{profile.fitnessGoal?.replace('_', ' ')}</p>
            </div>
          </div>
        )}

        <nav className="flex-1 px-3 space-y-1.5 py-2">
          {[
            { id: 'overview', label: 'Overview Metrics', icon: User },
            { id: 'workouts', label: 'Workout Protocol', icon: Calendar },
            { id: 'nutrition', label: 'Nutrition & Budget', icon: Utensils },
            { id: 'assistant', label: 'AI Coach & Customizer', icon: Bot, isAi: true },
            { id: 'logger', label: 'Workout Logger', icon: LineChart }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'overview' | 'workouts' | 'nutrition' | 'assistant' | 'logger')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active 
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.1)]' 
                    : 'border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
                title={tab.label}
              >
                <Icon size={16} className={`flex-shrink-0 ${tab.isAi && !active ? 'text-emerald-400' : ''}`} />
                {!sidebarCollapsed && (
                  <div className="flex items-center justify-between flex-1 min-w-0">
                    <span className="truncate">{tab.label}</span>
                    {tab.isAi && (
                      <span className="text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-md">AI</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-900 space-y-2 bg-zinc-950/20">
          <button
            onClick={handleExportPdf}
            disabled={pdfGenerating}
            className={`w-full flex items-center justify-center gap-2 bg-emerald-500 text-black py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-400 transition-all disabled:opacity-50 shadow-[0_4px_15px_rgba(16,185,129,0.15)] ${
              sidebarCollapsed ? 'p-2' : ''
            }`}
            title="Export PDF Report"
          >
            <FileText size={14} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>{pdfGenerating ? 'Generating...' : 'Export PDF Report'}</span>}
          </button>

          <Link
            href="/"
            className={`w-full flex items-center justify-center gap-2 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 py-2 rounded-xl text-xs font-semibold transition-all ${
              sidebarCollapsed ? 'p-2' : ''
            }`}
            title="Back to Home"
          >
            <HomeIcon size={13} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>Back to Home</span>}
          </Link>
          
          <button
            onClick={handleReset}
            className={`w-full flex items-center justify-center gap-2 border border-zinc-850 hover:border-zinc-700 text-zinc-500 hover:text-zinc-300 py-2 rounded-xl text-xs font-semibold transition-all ${
              sidebarCollapsed ? 'p-2' : ''
            }`}
            title="Reconfigure Profile"
          >
            <RefreshCw size={12} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>Reconfigure</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 p-6 md:p-10 relative overflow-y-auto max-h-screen">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] pointer-events-none opacity-5 blur-[120px] bg-emerald-500 rounded-full" />
        
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-900/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 flex items-center gap-1.5">
                <Sparkles size={12} /> FitForge Protocol Engine
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight capitalize">
              {activeTab === 'overview' && 'Biometric Performance Overview'}
              {activeTab === 'workouts' && 'Dynamic Workout Protocol'}
              {activeTab === 'nutrition' && 'Nutrition, Budget & Micronutrients'}
              {activeTab === 'logger' && 'Progressive Overload Tracking'}
            </h1>
          </div>
          
          <div className="hidden lg:flex items-center gap-6 text-xs bg-zinc-950/60 px-4 py-2 rounded-2xl border border-zinc-900">
            <div>
              <span className="text-zinc-500 font-semibold">TDEE:</span>
              <span className="ml-1.5 font-bold text-white">{protocol.userMetadata?.tdee} kcal</span>
              <Tooltip text="Total Daily Energy Expenditure: Calories your body burns per day including metabolism and workouts." />
            </div>
            <div className="w-[1px] h-4 bg-zinc-800" />
            <div>
              <span className="text-zinc-500 font-semibold">Target:</span>
              <span className="ml-1.5 font-bold text-emerald-400">{protocol.userMetadata?.targetCalories} kcal</span>
            </div>
          </div>
        </div>

        <div className="flex-1 animate-fade-in">
          
          {activeTab === 'overview' && (
            <div className="space-y-8">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="glass-panel p-6 rounded-2xl relative border border-zinc-850 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center">
                      Daily Calories <Tooltip text="Daily target caloric intake adjusted for your muscle gain or fat loss goal." />
                    </span>
                    <span className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                      <Activity size={14} />
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-3xl font-extrabold text-white tracking-tight">
                      {targetCalories} <span className="text-xs font-medium text-zinc-500">kcal/day</span>
                    </h3>
                    <div className="text-[10px] text-zinc-400 mt-2 flex items-center gap-1">
                      {calorieSurplus >= 0 ? (
                        <>
                          <TrendingUp size={12} className="text-emerald-400" />
                          <span>Surplus: +{calorieSurplus} kcal</span>
                        </>
                      ) : (
                        <>
                          <TrendingDown size={12} className="text-blue-400" />
                          <span>Deficit: {calorieSurplus} kcal</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl relative border border-zinc-850 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-bold flex items-center">
                      Protein <Tooltip text="Crucial for muscle protein synthesis and recovery (~2.0g per kg of bodyweight)." />
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded-full">Essential</span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-3xl font-extrabold text-white tracking-tight">
                      {protocol.userMetadata?.targetProteinG} <span className="text-xs font-medium text-zinc-500">grams</span>
                    </h3>
                    <p className="text-[10px] text-zinc-400 mt-2">
                      ~{Math.round(((protocol.userMetadata?.targetProteinG * 4) / targetCalories) * 100)}% of total energy
                    </p>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl relative border border-zinc-850 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-bold flex items-center">
                      Carbohydrates <Tooltip text="Primary glycogen source for intense gym workouts and training endurance." />
                    </span>
                    <span className="text-[10px] font-bold text-blue-400 px-2 py-0.5 bg-blue-500/10 rounded-full">Fuel</span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-3xl font-extrabold text-white tracking-tight">
                      {protocol.userMetadata?.targetCarbsG} <span className="text-xs font-medium text-zinc-500">grams</span>
                    </h3>
                    <p className="text-[10px] text-zinc-400 mt-2">
                      ~{Math.round(((protocol.userMetadata?.targetCarbsG * 4) / targetCalories) * 100)}% of total energy
                    </p>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl relative border border-zinc-850 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-bold flex items-center">
                      Healthy Fats <Tooltip text="Vital for testosterone production, hormone regulation, and joint lubrication." />
                    </span>
                    <span className="text-[10px] font-bold text-yellow-400 px-2 py-0.5 bg-yellow-500/10 rounded-full">Hormones</span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-3xl font-extrabold text-white tracking-tight">
                      {protocol.userMetadata?.targetFatsG} <span className="text-xs font-medium text-zinc-500">grams</span>
                    </h3>
                    <p className="text-[10px] text-zinc-400 mt-2">
                      ~{Math.round(((protocol.userMetadata?.targetFatsG * 9) / targetCalories) * 100)}% of total energy
                    </p>
                  </div>
                </div>

              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="glass-panel p-6 rounded-3xl border border-zinc-850 space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <User size={16} className="text-emerald-400" /> Biometrics &amp; Setup
                  </h4>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between py-2 border-b border-zinc-900">
                      <span className="text-zinc-400">Weight / Height</span>
                      <span className="font-bold text-zinc-200">{profile.weight} kg / {profile.height} cm</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-zinc-900">
                      <span className="text-zinc-400">Age / Gender</span>
                      <span className="font-bold text-zinc-200">{profile.age} yrs / {profile.gender}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-zinc-900">
                      <span className="text-zinc-400">Experience Level</span>
                      <span className="font-bold text-emerald-400 capitalize">{profile.experienceLevel}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-zinc-400">Workout Frequency</span>
                      <span className="font-bold text-zinc-200">{profile.workoutFrequency} Days / week</span>
                    </div>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-3xl border border-zinc-850 space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <TrendingUp size={16} className="text-emerald-400" /> Progressive Overload Strategy
                    <Tooltip text="The systematic method of adding weight or repetitions over time to induce muscle hypertrophy." />
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {protocol.workoutProtocol?.progressiveOverloadStrategy || 'Increase weight or repetitions weekly while maintaining target RPE.'}
                  </p>
                  <div className="p-3 bg-zinc-950/60 rounded-xl border border-zinc-900 text-[11px] text-zinc-400">
                    <span className="text-emerald-400 font-bold">Rule of Thumb:</span> Aim for the top of the rep range at RPE 8. Once reached, add 1.25kg - 2.5kg.
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-3xl border border-zinc-850 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <LineChart size={16} className="text-emerald-400" /> Recent Logged Sets
                    </h4>
                    <button
                      onClick={() => setActiveTab('logger')}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold"
                    >
                      View All →
                    </button>
                  </div>
                  
                  {logs.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-6 text-center">No workout logs recorded yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {logs.slice(0, 3).map((log: WorkoutLog, index: number) => (
                        <div key={index} className="p-2.5 bg-zinc-950/60 border border-zinc-900 rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <p className="font-bold text-zinc-200 truncate max-w-[130px]">{log.exerciseName}</p>
                            <p className="text-[9px] text-zinc-500">{new Date(log.timestamp).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-emerald-400">{log.weight} kg</p>
                            <p className="text-[9px] text-zinc-500">{log.reps} reps @ RPE {log.rpe}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
              
              <div className="p-4 bg-emerald-950/10 border border-emerald-900/25 rounded-2xl flex gap-3 text-xs text-emerald-300">
                <Info size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Coach Tip:</span> Your targets have been configured relative to your fitness objective (<b>{profile.fitnessGoal?.replace('_', ' ')}</b>). Maintain macro consistency to optimize protein synthesis and hormone balance. Export the PDF report for offline shopping lists.
                </div>
              </div>

            </div>
          )}

          {activeTab === 'workouts' && protocol.workoutProtocol && (
            <div className="space-y-6">
              
              <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Bot size={16} />
                  </div>
                  <span className="text-zinc-300">Need to swap an exercise, adjust rep ranges, or change splits?</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('assistant')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 hover:bg-emerald-500/20 transition-all flex-shrink-0"
                >
                  Customize with AI Coach →
                </button>
              </div>

              <div className="p-6 bg-zinc-950/50 rounded-3xl border border-zinc-900 space-y-3">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Dumbbell size={18} className="text-emerald-400" /> Program Split: {protocol.workoutProtocol.programName}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                  <b>Progressive Overload Strategy:</b> {protocol.workoutProtocol.progressiveOverloadStrategy}
                </p>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 border-b border-zinc-900">
                {(protocol.workoutProtocol.routineSplits || []).map((split: RoutineSplit, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveWorkoutDayIndex(idx)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                      activeWorkoutDayIndex === idx 
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                        : 'bg-zinc-950/40 border-zinc-900 text-zinc-400 hover:border-zinc-800'
                    }`}
                  >
                    {split.dayName?.split(':')[0] || `Day ${idx + 1}`}
                  </button>
                ))}
              </div>

              {protocol.workoutProtocol.routineSplits?.[activeWorkoutDayIndex] && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {protocol.workoutProtocol.routineSplits[activeWorkoutDayIndex].dayName}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Focus: <span className="font-semibold text-emerald-400">{protocol.workoutProtocol.routineSplits[activeWorkoutDayIndex].focus}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {(protocol.workoutProtocol.routineSplits[activeWorkoutDayIndex].exercises || []).map((ex: Exercise, eIdx: number) => (
                      <div 
                        key={eIdx}
                        className="glass-panel p-5 rounded-2xl border border-zinc-850 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:border-zinc-700 transition-all"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0 pr-2">
                          <span className="inline-block px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded-md text-[10px] text-zinc-400 font-mono">
                            Exercise #{eIdx + 1}
                          </span>
                          <h4 className="text-sm md:text-base font-bold text-zinc-100">{ex.exerciseName}</h4>
                          <p className="text-xs text-zinc-400 italic">
                            <span className="font-semibold text-zinc-300">Coaching cue: </span> {ex.coachingCue || 'Focus on controlled eccentric and full range of motion.'}
                          </p>
                        </div>
                        
                        <div className="flex-shrink-0 grid grid-cols-4 gap-2 bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800 text-center font-mono min-w-[280px] sm:min-w-[340px]">
                          <div className="px-2 py-1">
                            <span className="block text-[9px] uppercase font-bold text-zinc-500">Sets</span>
                            <span className="text-xs font-bold text-white">{ex.sets}</span>
                          </div>
                          <div className="px-2 py-1">
                            <span className="block text-[9px] uppercase font-bold text-zinc-500">Reps</span>
                            <span className="text-xs font-bold text-white break-words">{ex.repsRange}</span>
                          </div>
                          <div className="px-2 py-1">
                            <span className="block text-[9px] uppercase font-bold text-zinc-500 flex items-center justify-center">
                              RPE <Tooltip text="Rate of Perceived Exertion (scale 1-10). 8 means 2 reps in reserve." />
                            </span>
                            <span className="text-xs font-bold text-emerald-400">{ex.targetRpe}</span>
                          </div>
                          <div className="px-2 py-1">
                            <span className="block text-[9px] uppercase font-bold text-zinc-500">Rest</span>
                            <span className="text-xs font-bold text-blue-400">{ex.restingIntervalSeconds || 90}s</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {activeTab === 'nutrition' && protocol.nutritionProtocol && (
            <div className="space-y-8">
              
              <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Bot size={16} />
                  </div>
                  <span className="text-zinc-300">Don&apos;t like an ingredient or need a vegetarian protein alternative?</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('assistant')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 hover:bg-emerald-500/20 transition-all flex-shrink-0"
                >
                  Customize with AI Coach →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="glass-panel p-5 rounded-2xl border border-zinc-850">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Allocated INR Limit</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xl font-black text-zinc-200">
                      ₹{protocol.nutritionProtocol.dailyBudgetLimit}
                    </span>
                    <span className="text-xs text-zinc-500">/ day</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-2">Maximum cap specified in profile</p>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-zinc-850">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Estimated Daily Grocery</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xl font-black text-emerald-400 glow-emerald">
                      ₹{protocol.nutritionProtocol.estimatedDailyCost}
                    </span>
                    <span className="text-xs text-zinc-500">/ day</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-2">Calculated ingredient baseline</p>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-zinc-850 flex flex-col justify-between">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Budget Utilization</span>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-white">{Math.round(budgetRatio * 100)}% Used</span>
                    <span className="text-[10px] font-bold text-emerald-400 px-1.5 py-0.5 bg-emerald-500/10 rounded">SAFE ✓</span>
                  </div>
                  <div className="w-full bg-zinc-950 h-1.5 rounded-full mt-2 overflow-hidden border border-zinc-900">
                    <div 
                      className={`h-full rounded-full ${budgetRatio > 0.95 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min(budgetRatio * 100, 100)}%` }} 
                    />
                  </div>
                </div>

              </div>

              <div className="space-y-6">
                <h3 className="text-sm font-bold text-white border-b border-zinc-900 pb-3">Daily Eating Schedule</h3>
                
                <div className="grid grid-cols-1 gap-6">
                  {(protocol.nutritionProtocol.meals || []).map((meal: Meal, idx: number) => (
                    <div 
                      key={idx}
                      className="glass-panel rounded-2xl border border-zinc-850 overflow-hidden flex flex-col md:flex-row"
                    >
                      <div className="p-5 bg-zinc-950/60 border-b md:border-b-0 md:border-r border-zinc-900 md:w-64 flex flex-col justify-between">
                        <div>
                          <span className="text-[9px] uppercase font-mono font-bold text-zinc-500 flex items-center gap-1">
                            <Clock size={12} className="text-emerald-400" /> TIMING: {meal.timeWindow || 'unspecified'}
                          </span>
                          <h4 className="text-sm font-extrabold text-white mt-1">{meal.mealName}</h4>
                        </div>
                        <div className="mt-6 pt-3 border-t border-zinc-900/60 space-y-1.5">
                          <span className="text-[9px] uppercase font-bold text-zinc-500">Portion Macros:</span>
                          <div className="flex gap-2 text-[10px] font-bold text-zinc-400 font-mono">
                            <span className="text-emerald-400">P: {meal.proteinG}g</span>
                            <span>C: {meal.carbsG}g</span>
                            <span className="text-yellow-500">F: {meal.fatsG}g</span>
                          </div>
                          <p className="text-xs font-black text-zinc-200 mt-1">{meal.caloriesKcal} kcal</p>
                        </div>
                      </div>

                      <div className="flex-1 p-5 space-y-3 bg-[#08080a]/30">
                        <span className="text-[9px] uppercase font-bold text-zinc-500">Ingredients Breakdown</span>
                        <div className="space-y-2">
                          {(meal.ingredients || []).map((ing: MealIngredient, iIdx: number) => (
                            <div key={iIdx} className="flex justify-between items-center text-xs p-2.5 bg-zinc-950/40 rounded-xl border border-zinc-900/80">
                              <div>
                                <span className="font-semibold text-zinc-200">{ing.itemName}</span>
                                <span className="text-zinc-500 text-[10px] ml-2">({ing.portionSize})</span>
                              </div>
                              <span className="font-mono font-bold text-emerald-400">
                                ₹{ing.estimatedCost}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-zinc-850 space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Droplets size={16} className="text-blue-400" /> Micronutrient &amp; Recovery Guide
                    <Tooltip text="Vitamins and minerals ensure healthy cellular metabolism, joint lubrication, and hormone optimization." />
                  </h3>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">Health Essentials</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-900 flex items-start gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
                      <Droplets size={18} />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-zinc-200">Daily Hydration Protocol</h5>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                        {protocol.nutritionProtocol?.micronutrientGuide?.hydrationGuide || 
                         'Aim for 3.5 to 4.0 Liters of water daily. Add a pinch of pink salt & lemon in morning water for electrolytes.'}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-900 flex items-start gap-3">
                    <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
                      <Shield size={18} />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-zinc-200">Daily Dietary Fiber</h5>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                        Target ~{protocol.nutritionProtocol?.micronutrientGuide?.dailyFiberG || 32}g of dietary fiber daily (from oats, lentils, green vegetables, and fruits) for gut biome health and steady blood sugar.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-yellow-400" /> Key Vitamins for Athletes
                    </span>
                    <div className="space-y-2 text-xs">
                      {(protocol.nutritionProtocol?.micronutrientGuide?.essentialVitamins || [
                        { name: "Vitamin D3", purpose: "Bone density, testosterone & recovery", foodSources: "Morning sunlight, fortified dairy/eggs (or 2000 IU)", dailyDose: "2000 IU" },
                        { name: "Vitamin B-Complex (B12)", purpose: "Cellular energy and amino acid breakdown", foodSources: "Eggs, dairy, legumes, nutritional yeast", dailyDose: "2.4 mcg" },
                        { name: "Vitamin C", purpose: "Collagen synthesis and tendon resilience", foodSources: "Amla, lemon, oranges, bell peppers", dailyDose: "90 mg" }
                      ]).map((vit, vIdx) => (
                        <div key={vIdx} className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-900 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-yellow-400">{vit.name}</span>
                            {vit.dailyDose && <span className="text-[10px] text-zinc-500 font-mono">{vit.dailyDose}</span>}
                          </div>
                          <p className="text-[11px] text-zinc-300">{vit.purpose}</p>
                          <p className="text-[10px] text-zinc-500"><b>Top Sources:</b> {vit.foodSources}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                      <Layers size={14} className="text-emerald-400" /> Key Minerals for Muscle Function
                    </span>
                    <div className="space-y-2 text-xs">
                      {(protocol.nutritionProtocol?.micronutrientGuide?.essentialMinerals || [
                        { name: "Zinc", purpose: "Testosterone production & protein synthesis", foodSources: "Pumpkin seeds, chickpeas, lentils, whole eggs", dailyDose: "12-15 mg" },
                        { name: "Magnesium", purpose: "Neuromuscular relaxation & deep sleep", foodSources: "Spinach, almonds, dark chocolate (85%+), bananas", dailyDose: "400 mg" },
                        { name: "Iron", purpose: "Hemoglobin oxygen delivery to working muscle", foodSources: "Spinach, beetroot, lentils, jaggery (gud)", dailyDose: "18 mg" }
                      ]).map((min, mIdx) => (
                        <div key={mIdx} className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-900 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-emerald-400">{min.name}</span>
                            {min.dailyDose && <span className="text-[10px] text-zinc-500 font-mono">{min.dailyDose}</span>}
                          </div>
                          <p className="text-[11px] text-zinc-300">{min.purpose}</p>
                          <p className="text-[10px] text-zinc-500"><b>Top Sources:</b> {min.foodSources}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {protocol.nutritionProtocol.budgetShoppingTips && protocol.nutritionProtocol.budgetShoppingTips.length > 0 && (
                <div className="p-6 bg-zinc-950/60 border border-zinc-900 rounded-3xl space-y-4">
                  <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                    <Sparkles size={16} /> Budget Shopping &amp; Protein Sourcing Tips
                  </h3>
                  <ul className="space-y-2.5 text-xs text-zinc-400 list-disc list-inside">
                    {protocol.nutritionProtocol.budgetShoppingTips.map((tip: string, idx: number) => (
                      <li key={idx} className="leading-relaxed"><span className="text-zinc-300">{tip}</span></li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          )}

          {activeTab === 'assistant' && (
            <div className="glass-panel rounded-3xl border border-zinc-850 overflow-hidden flex flex-col h-[720px] shadow-2xl relative animate-fade-in">
              {/* Assistant Header */}
              <div className="p-5 bg-zinc-950/80 border-b border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl text-emerald-400">
                    <Bot size={22} className="animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white">FitForge AI Coach &amp; Customizer</h3>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20">
                        Online • Gemini 2.5
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Modify routines or meals in real-time, or ask any fitness, diet, &amp; recovery questions.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-zinc-400 bg-zinc-900/80 px-3 py-1.5 rounded-xl border border-zinc-800 self-start sm:self-auto">
                  <ShieldCheck size={14} className="text-emerald-400" />
                  <span>Strict Health &amp; Fitness Focus</span>
                </div>
              </div>

              {/* Preset Quick Prompt Suggestions */}
              <div className="px-5 py-3 bg-zinc-950/40 border-b border-zinc-900/60 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider flex-shrink-0 flex items-center gap-1">
                  <Sparkles size={12} className="text-emerald-400" /> Try Asking:
                </span>
                {[
                  "Swap oats for eggs & toast in breakfast",
                  "Change Bench Press to Dumbbell Press",
                  "Swap chicken with paneer & tofu",
                  "Add 12 min cardio to Day 1",
                  "How much creatine should I take daily?",
                  "How to apply progressive overload?"
                ].map((promptText, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => handleSendChatMessage(promptText)}
                    className="flex-shrink-0 px-3 py-1 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-emerald-400 border border-zinc-800 rounded-full text-[11px] transition-all hover:border-emerald-500/30"
                  >
                    {promptText}
                  </button>
                ))}
              </div>

              {/* Chat Message Scroll Area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {chatMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-fade-in`}
                    >
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                          isUser 
                            ? 'bg-zinc-800 border border-zinc-700 text-zinc-200' 
                            : 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400'
                        }`}
                      >
                        {isUser ? <User size={14} /> : <Bot size={15} />}
                      </div>

                      <div className={`max-w-[82%] sm:max-w-[75%] space-y-1.5 ${isUser ? 'text-right' : 'text-left'}`}>
                        <div
                          className={`p-4 rounded-2xl ${
                            isUser
                              ? 'bg-zinc-900 border border-zinc-800 text-zinc-100'
                              : 'bg-zinc-950/80 border border-zinc-850/90 text-zinc-200 shadow-lg'
                          }`}
                        >
                          {renderFormattedMessage(msg.content)}

                          {msg.planModified && (
                            <div className="mt-3.5 p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-300">
                              <div className="flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
                                <span><b>Active Protocol Updated!</b> Changes saved to your profile.</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveTab('workouts')}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 underline flex-shrink-0"
                              >
                                View Live Routines →
                              </button>
                            </div>
                          )}
                        </div>

                        <span className="text-[9px] text-zinc-600 font-mono px-1">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {chatLoading && (
                  <div className="flex items-center gap-3 animate-fade-in">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center flex-shrink-0">
                      <Bot size={15} className="animate-spin" />
                    </div>
                    <div className="p-3.5 bg-zinc-950 border border-zinc-850 rounded-2xl text-xs text-zinc-400 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>FitForge AI Coach is thinking &amp; calibrating...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChatMessage();
                }}
                className="p-4 bg-zinc-950/90 border-t border-zinc-900 flex items-center gap-3"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask to modify your plan, swap meals or exercises, or ask fitness questions..."
                  disabled={chatLoading}
                  className="flex-1 bg-zinc-900/80 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || chatLoading}
                  className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_2px_12px_rgba(16,185,129,0.2)]"
                >
                  <span>Send</span>
                  <Send size={13} />
                </button>
              </form>
            </div>
          )}

          {activeTab === 'logger' && protocol.workoutProtocol && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              <div className="glass-panel p-6 rounded-3xl border border-zinc-850 lg:col-span-5 space-y-6">
                <h3 className="text-sm font-bold text-white border-b border-zinc-900 pb-3 flex items-center gap-2">
                  <Plus size={16} className="text-emerald-400" /> Log Completed Sets
                </h3>
                
                <form onSubmit={handleAddLog} className="space-y-4">
                  
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Workout Split Day</label>
                    <select
                      className="w-full bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 text-xs text-white focus:outline-none"
                      value={selectedDayIndex}
                      onChange={(e) => handleDayChange(parseInt(e.target.value))}
                    >
                      {(protocol.workoutProtocol.routineSplits || []).map((split: RoutineSplit, idx: number) => (
                        <option key={idx} value={idx}>{split.dayName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Exercise Name</label>
                    <select
                      className="w-full bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 text-xs text-white focus:outline-none"
                      value={selectedExercise || protocol.workoutProtocol.routineSplits?.[selectedDayIndex]?.exercises?.[0]?.exerciseName || ''}
                      onChange={(e) => {
                        setSelectedExercise(e.target.value);
                        setLogSetNum(1);
                      }}
                    >
                      {(protocol.workoutProtocol.routineSplits?.[selectedDayIndex]?.exercises || []).map((ex: Exercise, idx: number) => (
                        <option key={idx} value={ex.exerciseName}>{ex.exerciseName}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Set #</label>
                      <input
                        type="number"
                        className="w-full bg-zinc-950 p-3 rounded-xl border border-zinc-850 text-xs text-center text-white"
                        value={logSetNum}
                        onChange={(e) => setLogSetNum(parseInt(e.target.value) || 1)}
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Weight (kg)</label>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="70"
                        className="w-full bg-zinc-950 p-3 rounded-xl border border-zinc-850 text-xs text-center text-white focus:border-emerald-500 focus:outline-none"
                        value={logWeight}
                        onChange={(e) => setLogWeight(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Reps</label>
                      <input
                        type="number"
                        placeholder="10"
                        className="w-full bg-zinc-950 p-3 rounded-xl border border-zinc-850 text-xs text-center text-white focus:border-emerald-500 focus:outline-none"
                        value={logReps}
                        onChange={(e) => setLogReps(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                      Rate of Perceived Exertion (RPE: {logRpe}) <Tooltip text="RPE 10 = Max effort (0 reps in reserve), RPE 8 = 2 reps in reserve, RPE 7 = 3 reps in reserve." />
                    </label>
                    <input 
                      type="range"
                      min="5"
                      max="10"
                      step="1"
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-zinc-900 rounded-lg"
                      value={logRpe}
                      onChange={(e) => setLogRpe(e.target.value)}
                    />
                    <div className="flex justify-between text-[8px] font-mono text-zinc-600 mt-1 uppercase">
                      <span>Light (5)</span>
                      <span>Target (8)</span>
                      <span>Max (10)</span>
                    </div>
                  </div>

                  {logStatus && (
                    <p className="text-xs font-bold text-emerald-400 text-center animate-pulse pt-2">
                      {logStatus}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full mt-4 inline-flex items-center justify-center gap-2 bg-emerald-500 text-black py-3 rounded-xl text-xs font-bold hover:bg-emerald-400 transition-all duration-300 shadow-[0_4px_15px_rgba(16,185,129,0.2)]"
                  >
                    <Plus size={14} /> Log Set Completed
                  </button>

                </form>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-zinc-850 lg:col-span-7 flex flex-col min-h-[400px]">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <LineChart size={16} className="text-emerald-400" /> Workout Log History
                  </h3>
                  <span className="text-[10px] text-zinc-500 font-mono">{logs.length} set(s) recorded</span>
                </div>

                {logs.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                    <TrendingUp size={36} className="text-zinc-800 mb-3" />
                    <h4 className="text-xs font-bold text-zinc-400">No workout records mapped yet.</h4>
                    <p className="text-[10px] text-zinc-600 mt-1 max-w-xs">Use the logger to log your completed sets and track progressive overload.</p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto max-h-[380px] pr-2 space-y-3">
                    {logs.map((log: WorkoutLog, index: number) => (
                      <div key={index} className="p-4 bg-zinc-950/60 border border-zinc-900 rounded-2xl flex justify-between items-center hover:border-zinc-800 transition-all group animate-fade-in">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-zinc-200">{log.exerciseName}</p>
                          <div className="flex items-center gap-2 text-[9px] text-zinc-500 font-mono">
                            <span>{log.dayName?.split(':')[0]}</span>
                            <span>•</span>
                            <span>Set #{log.setNumber}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5"><Clock size={9} /> {new Date(log.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="block text-[9px] uppercase font-bold text-zinc-500">Weight &amp; Reps</span>
                            <span className="text-xs font-extrabold text-white">{log.weight} kg x {log.reps} reps</span>
                          </div>
                          <div className="text-center bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-850 text-emerald-400 font-bold text-xs font-mono">
                            RPE {log.rpe}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteLog(index, log.id)}
                            className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition-colors"
                            title="Unlog / Delete this set"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        <footer className="mt-16 pt-6 border-t border-zinc-900/60 text-center text-[10px] text-zinc-600 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} FitForge: Adaptive Fitness &amp; Nutrition Intelligence System.</p>
          <p className="font-bold text-zinc-500">System Architect: Aman Adil | BIT Durg</p>
        </footer>

      </main>

    </div>
  );
}
