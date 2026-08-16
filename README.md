# FitForge — Adaptive Fitness & Nutrition Intelligence System

> **Personalized Workout Protocols, Macro-Accurate Nutrition (INR Budget Optimized), Progressive Overload Tracking & Real-Time AI Coach.**

---

## 🌟 Key Features

* **🏋️ Adaptive Weekly Training Splits**: Generates targeted routines (Upper/Lower, PPL, Full Body) with exact Sets, Reps, RPE, and Resting Intervals.
* **🥗 Macro & Budget-Optimized Meal Plans**: Formulates daily meal schedules calibrated to your exact BMR/TDEE goals while strictly respecting your daily **INR (₹)** grocery budget.
* **💧 Micronutrient & Recovery Guide**: Daily hydration protocols, dietary fiber goals, and essential vitamins/minerals breakdown for muscle function.
* **🤖 FitForge AI Coach & Plan Customizer**:
  * **Plan Customization**: Real-time swapping of meals and exercises (e.g. *\"Swap oats for eggs & toast\"*, *\"Change Bench Press to Dumbbell Press\"*).
  * **Sports Science Q&A**: Answers queries on creatine, protein distribution, double progression, RPE exertion, and recovery.
  * **Domain Guardrails**: Strictly constrained to health & fitness topics; politely declines off-topic queries.
* **📊 Progressive Overload Workout Logger**: Log sets, track weights, reps, and RPE effort with full history and unlog/delete capability.
* **📄 Executive 1-Click PDF Export**: Download formatted, print-ready workout sheets and grocery shopping lists.
* **📏 Built-in US Navy Body Fat % Calculator**: Instant tape-measurement estimator for Men and Women.

---

## 🧠 AI Model Architecture

FitForge employs a **multi-tier Gemini AI strategy**:

1. **High-Effort Reasoning (Plan & Protocol Synthesis)**:
   * **Primary Model**: \Gemini 3.7 Flash\ (\gemini-3.7-flash\) / \gemini-3.5-flash\
   * **Cascade**: \gemini-3.7-flash\ → \gemini-3.5-flash\ → \gemini-2.5-pro\ → \gemini-2.5-flash\ → Deterministic Engine
   * **Role**: Deep biometrics reasoning, weekly progressive overload algorithm construction, and budget-constrained nutritional macro synthesis.
2. **Interactive Real-Time Assistant (Internal AI Coach)**:
   * **Primary Model**: \Gemini 3.5 Flash Lite\ (\gemini-3.5-flash-lite\) / \gemini-2.5-flash-lite\
   * **Cascade**: \gemini-3.5-flash-lite\ → \gemini-2.5-flash-lite\ → \gemini-2.0-flash-lite\ → \gemini-2.5-flash\ → Deterministic Guardrails
   * **Role**: Low-latency conversational answers, real-time single-meal/exercise swaps, and domain-guarded health consultations.
3. **Deterministic Sports Science Engine**:
   * Automatic local fallback providing mathematical Harris-Benedict formulas and progressive overload routines if API quotas or offline mode occurs.

---

## 🚀 Quick Start (Local Setup)

### 1. Backend Setup
\\\ash
cd backend
npm install
cp .env.example .env
# Add your Google Gemini API Key in .env
npm start
# Server runs on http://localhost:5000
\\\

### 2. Frontend Setup
\\\ash
cd frontend
npm install
npm run dev
# Web app runs on http://localhost:3000
\\\

---

## ☁️ Free Cloud Deployment on Render

### Method A: Blueprint Deployment (Fastest)
1. Push this repository to your **GitHub** account.
2. Go to [Render Dashboard](https://dashboard.render.com/) -> **New** -> **Blueprint**.
3. Select your GitHub repository. Render will automatically read \ender.yaml\ and create both the Backend API and Frontend Web Service.
4. Under the Backend service Environment Variables, add your \GEMINI_API_KEY\.

### Method B: Manual Web Service Deployment
1. **Backend Service**:
   * Root Directory: \ackend\
   * Build Command: \
pm install\
   * Start Command: \
ode server.js\
   * Environment Variables: \GEMINI_API_KEY\, \PORT=5000\, \GEMINI_PLAN_MODEL=gemini-3.7-flash\, \GEMINI_CHAT_MODEL=gemini-3.5-flash-lite\
2. **Frontend Service**:
   * Root Directory: \rontend\
   * Build Command: \
pm install && npm run build\
   * Start Command: \
pm start\
   * Environment Variables: \NEXT_PUBLIC_API_URL=https://<your-backend-service>.onrender.com\

---

## 👨‍💻 Project Developer
* **Developer**: Aman Adil
* **Institution**: Bhilai Institute of Technology (BIT) Durg
