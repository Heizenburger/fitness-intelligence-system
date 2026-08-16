'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bot, 
  TrendingUp, 
  Utensils, 
  ChevronRight, 
  Dumbbell, 
  ShieldCheck, 
  ArrowRight,
  DollarSign,
  FileText,
  CheckCircle2,
  Layers,
  HeartPulse,
  LayoutDashboard,
  Sparkles
} from 'lucide-react';

export default function Home() {
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const cachedProfile = localStorage.getItem('fitnessProfile');
        const cachedProtocol = localStorage.getItem('fitnessProtocol');
        if (cachedProfile && cachedProtocol) {
          const parsed = JSON.parse(cachedProfile);
          setHasExistingProfile(true);
          setProfileName(parsed.name || 'Your Plan');
        }
      } catch (e) {
        console.error(e);
      }
    });
  }, []);

  const steps = [
    {
      number: "01",
      title: "Tell Us Your Goals & Budget",
      desc: "Enter your body metrics, experience level, dietary preferences (Veg/Non-Veg), and daily INR budget limit.",
      icon: DollarSign,
      highlight: "Customized to your wallet"
    },
    {
      number: "02",
      title: "Get a Tailored Workout & Diet Plan",
      desc: "Our intelligent coach designs a macro-calculated meal schedule and a targeted weekly training split.",
      icon: Utensils,
      highlight: "Accurate protein & calories"
    },
    {
      number: "03",
      title: "Log Your Sets & Progressive Overload",
      desc: "Track every workout set with weights, reps, and RPE effort. The system helps you systematically build strength.",
      icon: TrendingUp,
      highlight: "Real progressive overload"
    },
    {
      number: "04",
      title: "Export Clean PDF Report",
      desc: "Download an executive PDF coaching sheet with your full workout routines, grocery shopping lists, and tips.",
      icon: FileText,
      highlight: "Print or take to the gym"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-50 overflow-x-hidden selection:bg-emerald-500 selection:text-black">
      {/* Background patterns */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] pointer-events-none opacity-20 blur-[120px] bg-gradient-to-r from-emerald-500 via-blue-600 to-indigo-600 rounded-full" />
      
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/25 text-emerald-400 group-hover:bg-emerald-500/20 transition-all">
              <Dumbbell size={20} className="animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                FitForge
              </span>
              <span className="text-[9px] uppercase tracking-widest text-emerald-400 font-bold -mt-1 hidden sm:inline">
                Adaptive Fitness &amp; Nutrition
              </span>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-zinc-100 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-zinc-100 transition-colors">How It Works</a>
            <a href="#about" className="hover:text-zinc-100 transition-colors">About</a>
          </nav>

          {hasExistingProfile ? (
            <Link 
              href="/dashboard" 
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wide bg-gradient-to-r from-emerald-400 to-teal-500 text-zinc-950 rounded-xl hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              <LayoutDashboard size={14} /> Open Dashboard <ChevronRight size={14} />
            </Link>
          ) : (
            <Link 
              href="/onboard" 
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wide bg-gradient-to-r from-emerald-400 to-teal-500 text-zinc-950 rounded-xl hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              Get Started <ChevronRight size={14} />
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 max-w-7xl mx-auto px-6 text-center">
          
          {hasExistingProfile && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-bold mb-6 animate-fade-in">
              <Sparkles size={13} />
              <span>Welcome back, {profileName}! Your plan is active.</span>
            </div>
          )}

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto mb-6">
            FitForge{" "}
            <span className="block text-2xl sm:text-4xl md:text-5xl mt-2 font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-500 bg-clip-text text-transparent">
              Adaptive Fitness &amp; Nutrition Intelligence
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Your personal digital coach that creates custom workout routines, calculates exact daily macronutrients, and optimizes your meal plans to fit your local INR budget.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {hasExistingProfile ? (
              <>
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold bg-emerald-500 text-black hover:bg-emerald-400 rounded-2xl shadow-xl shadow-emerald-500/10 transition-all duration-300"
                >
                  <LayoutDashboard size={16} />
                  Open Your Dashboard
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/onboard"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800/80 rounded-2xl transition-all"
                >
                  Reconfigure / New Plan
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/onboard"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-bold bg-white text-black hover:bg-zinc-200 rounded-2xl shadow-xl hover:shadow-emerald-500/10 transition-all duration-300"
                >
                  Start Free Onboarding
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800/80 rounded-2xl transition-all"
                >
                  See How It Works
                </a>
              </>
            )}
          </div>

          {/* Interactive Feature Cards */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left" id="features">
            {/* Pillar 1 */}
            <div className="group relative p-8 bg-zinc-900/40 border border-zinc-800 hover:border-emerald-500/40 rounded-3xl transition-all duration-300 hover:-translate-y-1">
              <div className="inline-flex items-center justify-center p-3.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20 mb-6">
                <Bot size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-zinc-100 group-hover:text-emerald-400 transition-colors">
                Personalized Training Split
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Customized exercises, set &amp; rep ranges, and rest intervals calibrated specifically to your fitness level, schedule, and gym access.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="group relative p-8 bg-zinc-900/40 border border-zinc-800 hover:border-blue-500/40 rounded-3xl transition-all duration-300 hover:-translate-y-1">
              <div className="inline-flex items-center justify-center p-3.5 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20 mb-6">
                <TrendingUp size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-zinc-100 group-hover:text-blue-400 transition-colors">
                Progressive Overload Tracking
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Log completed workouts, record weights, reps, and RPE effort. Eliminate guesswork and track continuous strength gains.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="group relative p-8 bg-zinc-900/40 border border-zinc-800 hover:border-teal-500/40 rounded-3xl transition-all duration-300 hover:-translate-y-1">
              <div className="inline-flex items-center justify-center p-3.5 bg-teal-500/10 text-teal-400 rounded-2xl border border-teal-500/20 mb-6">
                <Utensils size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-zinc-100 group-hover:text-teal-400 transition-colors">
                Budget-Friendly Nutrition
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                High-protein meal plans aligned with Indian market costs (INR). Hit your protein and calorie goals without overspending.
              </p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="py-20 border-t border-zinc-900 bg-zinc-950/60" id="how-it-works">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs uppercase tracking-widest font-bold text-emerald-400">Step-by-Step Flow</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-2">
                How FitForge Works
              </h2>
              <p className="text-zinc-400 text-sm mt-3">
                Four simple steps to transform your workout routine and nutrition plan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((s, idx) => {
                const Icon = s.icon;
                return (
                  <div 
                    key={idx}
                    className="p-6 bg-zinc-900/40 border border-zinc-800/90 rounded-3xl relative flex flex-col justify-between hover:border-emerald-500/30 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-mono text-2xl font-black text-emerald-400/80">{s.number}</span>
                        <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                          <Icon size={18} />
                        </div>
                      </div>
                      <h3 className="text-base font-bold text-zinc-100 mb-2">{s.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{s.desc}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-zinc-800/60 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 size={13} />
                      <span>{s.highlight}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ABOUT SECTION (Simple & Friendly) */}
        <section className="py-20 border-t border-zinc-900 bg-zinc-950" id="about">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-6 text-left space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                  <ShieldCheck size={14} />
                  <span>Why FitForge?</span>
                </div>
                
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Fitness Built Around Your Life &amp; Budget
                </h2>
                
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Most fitness apps give generic template plans that ignore what ingredients cost locally or how quickly you recover. <b>FitForge</b> bridges that gap by calculating macro-accurate diets based on real Indian store costs (INR) and creating progressive workout splits you can actually stick to.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-2xl space-y-1">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <HeartPulse size={14} className="text-emerald-400" /> Complete Biometrics
                    </h4>
                    <p className="text-[11px] text-zinc-400">Calculate BMR, TDEE, and optional US Navy body fat percentage.</p>
                  </div>
                  
                  <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-2xl space-y-1">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <DollarSign size={14} className="text-emerald-400" /> INR Budget Guardrails
                    </h4>
                    <p className="text-[11px] text-zinc-400">Set daily limits (e.g. ₹250-₹400/day) and get budget shopping tips.</p>
                  </div>

                  <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-2xl space-y-1">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Layers size={14} className="text-emerald-400" /> Micronutrient Guidance
                    </h4>
                    <p className="text-[11px] text-zinc-400">Daily hydration goals, essential vitamins, and mineral sourcing.</p>
                  </div>

                  <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-2xl space-y-1">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <FileText size={14} className="text-emerald-400" /> 1-Click PDF Export
                    </h4>
                    <p className="text-[11px] text-zinc-400">Download clean, formatted workout sheets and grocery checklists.</p>
                  </div>
                </div>

                <div className="pt-4">
                  {hasExistingProfile ? (
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold text-xs shadow-lg shadow-emerald-500/10 transition-all"
                    >
                      <LayoutDashboard size={14} /> Open Your Dashboard <ArrowRight size={14} />
                    </Link>
                  ) : (
                    <Link
                      href="/onboard"
                      className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold text-xs shadow-lg shadow-emerald-500/10 transition-all"
                    >
                      Build Your Plan Now <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>

              {/* Graphical Preview Card */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-2xl backdrop-blur-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-xs font-bold text-zinc-200">Daily Protocol Snapshot</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Active</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-850 flex justify-between items-center">
                      <div>
                        <span className="text-zinc-400 text-[10px] block">Target Calories</span>
                        <span className="font-bold text-white text-sm">3,100 kcal / day</span>
                      </div>
                      <div className="text-right font-mono text-[10px]">
                        <span className="text-emerald-400">P: 150g</span> • <span className="text-blue-400">C: 430g</span> • <span className="text-yellow-400">F: 85g</span>
                      </div>
                    </div>

                    <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-850 flex justify-between items-center">
                      <div>
                        <span className="text-zinc-400 text-[10px] block">Daily Budget Limit</span>
                        <span className="font-bold text-emerald-400 text-sm">₹350 / day</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono">Estimated Cost: ₹255/day ✓</span>
                    </div>

                    <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-850 space-y-1.5">
                      <span className="text-zinc-400 text-[10px] block">Today&apos;s Split Focus</span>
                      <p className="font-bold text-zinc-200 text-xs">Upper Body Strength (Chest, Shoulders &amp; Triceps)</p>
                      <p className="text-[10px] text-zinc-500 italic">Barbell Bench Press (4x8 @ RPE 8) • Incline DB Press (3x10)</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-10 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} FitForge: Adaptive Fitness &amp; Nutrition Intelligence. All rights reserved.</p>
          <div className="flex gap-6 text-zinc-400">
            <span>Aman Adil | CSE 6th Sem | BIT Durg</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

