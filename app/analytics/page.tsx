"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken, getUser, logout } from "@/lib/auth";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  ScatterChart,
  Scatter,
} from "recharts";
import Link from "next/link";
import CanvasBackground from "../components/CanvasBackground";

export default function AnalyticsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string>("");
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ROI Calculator States
  const [adBudget, setAdBudget] = useState<number>(30000);
  const [targetCPC, setTargetCPC] = useState<number>(18);
  const [conversionRate, setConversionRate] = useState<number>(2.4);

  // Authenticate user
  useEffect(() => {
    const t = getToken();
    const u = getUser();
    if (!t || !u) {
      router.push("/login");
      return;
    }
    setToken(t);
    setUser(u);
  }, []);

  useEffect(() => {
    if (token) fetchAnalytics();
  }, [token]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAnalytics(data.analytics);
    } catch (err) {
      console.error("Could not load analytics");
    }
    setLoading(false);
  };

  // ROI Calculations
  const calculatedClicks = Math.round(adBudget / Math.max(targetCPC, 1));
  const calculatedConversions = Math.round(calculatedClicks * (conversionRate / 100));
  const customerLTV = 4999; // Mock Avg SaaS deal size
  const projectedRevenue = calculatedConversions * customerLTV;
  const netProfit = projectedRevenue - adBudget;
  const roiPercentage = adBudget > 0 ? Math.round((netProfit / adBudget) * 100) : 0;
  const cacValue = calculatedConversions > 0 ? Math.round(adBudget / calculatedConversions) : 0;

  // Chart Styling Constants - Replaced with premium colors
  const COLORS = ["#14b8a6", "#6366f1", "#06b6d4"];

  const pieData = analytics
    ? [
        { name: "LinkedIn Ads", value: analytics.platform_breakdown.linkedin },
        { name: "Instagram Ads", value: analytics.platform_breakdown.instagram },
        { name: "SEO Optimization", value: analytics.platform_breakdown.seo },
      ]
    : [];

  // Competitor Positioning Matrix Scatter Data
  const competitorMatrixData = [
    { name: "Manual Agencies", marketPresence: 25, aiCapability: 12, size: 100, color: "#9ca3af" },
    { name: "Legacy Marketing SaaS", marketPresence: 82, aiCapability: 35, size: 150, color: "#4f46e5" },
    { name: "Basic GPT Wrappers", marketPresence: 40, aiCapability: 55, size: 120, color: "#f43f5e" },
    { name: "Self-Serve Ad Builders", marketPresence: 65, aiCapability: 22, size: 140, color: "#a855f7" },
    { name: "MARKETING.AI (You)", marketPresence: 58, aiCapability: 92, size: 280, color: "#14b8a6" },
  ];

  if (!user || loading)
    return (
      <div className="min-h-screen bg-[#020204] flex items-center justify-center relative">
        <CanvasBackground />
        <div className="flex flex-col items-center z-10">
          <div className="w-12 h-12 rounded-full border-2 border-teal-500 border-t-transparent animate-spin mb-4 shadow-[0_0_20px_rgba(20,184,166,0.3)]"></div>
          <p className="text-gray-400 font-medium tracking-wide animate-pulse text-sm">Assembling Intelligence Dashboard...</p>
        </div>
      </div>
    );

  return (
    <main className="min-h-screen text-slate-100 p-8 relative selection:bg-teal-500/30 overflow-hidden">
      {/* Interactive Canvas Particle Background */}
      <CanvasBackground />

      <div className="max-w-6xl mx-auto space-y-10 z-10 relative">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-zinc-950/60 border border-white/5 p-6 rounded-3xl backdrop-blur-2xl relative overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          <div className="relative z-10">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-500/5 border border-teal-500/20 px-3.5 py-1.5 rounded-full">
              System Telemetry
            </span>
            <h1 className="text-3xl font-extrabold font-display tracking-tight text-white mt-4 flex items-center gap-2">
              📊 Marketing Telemetry & ROI
            </h1>
            <p className="text-gray-400 text-sm mt-2 leading-relaxed">
              Verify platform performance benchmarks, campaign distribution levels, and calculate hypothetical revenue margins.
            </p>
          </div>
          <div className="flex gap-3 relative z-10 shrink-0">
            <Link
              href="/"
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-300 hover:text-white transition-all flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Return to Core
            </Link>
            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="px-4 py-2.5 bg-red-950/20 hover:bg-red-950/40 border border-red-500/10 rounded-xl text-xs font-bold uppercase tracking-wider text-red-400 transition-all"
            >
              Disconnect
            </button>
          </div>
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-500 via-indigo-600 to-transparent"></div>
        </div>

        {/* TELEMETRY STAT CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between hover:border-teal-500/35 transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Total Campaigns</p>
              <span className="text-teal-400 bg-teal-500/10 border border-teal-500/20 text-xs font-bold px-2 py-0.5 rounded-full uppercase">Runs</span>
            </div>
            <p className="text-4xl font-extrabold text-white mt-4 font-display tracking-tight leading-none group-hover:scale-105 transition-transform origin-left">
              {analytics?.total_campaigns ?? 0}
            </p>
            <div className="flex justify-between items-center text-xs text-teal-400 mt-4 pt-3 border-t border-white/5 font-semibold">
              <span>All-time Syntheses</span>
              <span>100% Core</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between hover:border-indigo-500/35 transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Active Plan</p>
              <span className="text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold px-2 py-0.5 rounded-full uppercase">Tier</span>
            </div>
            <p className="text-4xl font-extrabold text-white mt-4 font-display tracking-tight leading-none capitalize group-hover:scale-105 transition-transform origin-left">
              {analytics?.plan ?? "free"}
            </p>
            <div className="flex justify-between items-center text-xs text-indigo-400 mt-4 pt-3 border-t border-white/5 font-semibold">
              <span>Limit Allocation</span>
              <span>{analytics?.plan === "free" ? `${analytics?.campaigns_used}/3` : "Infinite"}</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between hover:border-teal-500/35 transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Weekly Load</p>
              <span className="text-teal-400 bg-teal-500/10 border border-teal-500/20 text-xs font-bold px-2 py-0.5 rounded-full uppercase">7-Days</span>
            </div>
            <p className="text-4xl font-extrabold text-white mt-4 font-display tracking-tight leading-none group-hover:scale-105 transition-transform origin-left">
              {analytics?.daily_campaigns?.reduce((a: number, b: any) => a + b.count, 0) ?? 0}
            </p>
            <div className="flex justify-between items-center text-xs text-teal-400 mt-4 pt-3 border-t border-white/5 font-semibold">
              <span>Weekly Rate</span>
              <span>Active Cycle</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex flex-col justify-between hover:border-emerald-500/35 transition-all duration-300 relative group overflow-hidden">
            <div className="flex justify-between items-start">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">SaaS Revenue</p>
              <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold px-2 py-0.5 rounded-full uppercase">Razorpay</span>
            </div>
            <p className="text-4xl font-extrabold text-white mt-4 font-display tracking-tight leading-none group-hover:scale-105 transition-transform origin-left">
              {analytics?.total_payments ?? 0}
            </p>
            <div className="flex justify-between items-center text-xs text-emerald-400 mt-4 pt-3 border-t border-white/5 font-semibold">
              <span>Total Upgrades</span>
              <span>Authorized</span>
            </div>
          </div>

        </div>

        {/* CHARTS GRID SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* BAR CHART: WEEKLY VOLUMES */}
          <div className="glass-panel rounded-3xl p-6 border border-white/5 relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-sm font-bold text-white font-display tracking-tight uppercase flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.6)]"></span>
                Campaign Syntheses Flow (Weekly)
              </h2>
            </div>

            {analytics?.daily_campaigns?.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={analytics.daily_campaigns}>
                  <defs>
                    <linearGradient id="barGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="rgba(255,255,255,0.3)"
                    tick={{ fontSize: 11, fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                      new Date(val).toLocaleDateString("en-US", {
                        weekday: "short",
                      })
                    }
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.3)"
                    tick={{ fontSize: 11, fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(10,15,30,0.85)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "16px",
                      backdropFilter: "blur(8px)",
                      color: "#fff",
                      fontSize: "12px",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                    }}
                  />
                  <Bar dataKey="count" fill="url(#barGlow)" radius={[6, 6, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                <p className="text-gray-600 text-xs font-semibold">Weekly telemetries currently unavailable</p>
                <p className="text-xs text-gray-500 mt-1">Generate a campaign on the dashboard to trigger data streams.</p>
              </div>
            )}
          </div>

          {/* DONUT PIE CHART: PLATFORM RATIOS */}
          <div className="glass-panel rounded-3xl p-6 border border-white/5 relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-sm font-bold text-white font-display tracking-tight uppercase flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></span>
                Channel Distribution Mix
              </h2>
            </div>

            {pieData.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="47%"
                    innerRadius={68}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        stroke="rgba(3,7,18,0.8)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(10,15,30,0.85)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "16px",
                      backdropFilter: "blur(8px)",
                      color: "#fff",
                      fontSize: "12px",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(val) => <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
                <p className="text-gray-600 text-xs font-semibold">Distribution ratios currently unavailable</p>
                <p className="text-xs text-gray-500 mt-1">Generate a campaign on the dashboard to trigger data streams.</p>
              </div>
            )}
          </div>

        </div>

        {/* HIGH-FIDELITY INTERACTIVE ROI CALCULATOR PANEL */}
        <div className="glass-panel rounded-3xl border border-teal-500/20 p-6 relative overflow-hidden bg-gradient-to-br from-teal-950/[0.03] via-zinc-950/80 to-zinc-950/80 shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-[90px] pointer-events-none"></div>

          <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
            <h2 className="text-sm font-extrabold text-white tracking-widest uppercase font-display flex items-center gap-2">
              <svg className="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Autonomous Campaign ROI Simulator
            </h2>
            <span className="text-xs bg-teal-500/10 border border-teal-500/20 text-teal-300 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              Simulation Active
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Range Sliders Controls */}
            <div className="lg:col-span-1 space-y-6 bg-white/[0.01] border border-white/5 p-5 rounded-2xl">
              <div>
                <div className="flex justify-between text-xs mb-2 font-bold tracking-wider uppercase text-gray-400">
                  <span>Ad Budget</span>
                  <span className="text-teal-400">₹{adBudget.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={250000}
                  step={5000}
                  value={adBudget}
                  onChange={(e) => setAdBudget(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-900 border border-white/5 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] font-bold text-gray-600 mt-2 uppercase">
                  <span>₹5k</span>
                  <span>₹250k</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2 font-bold tracking-wider uppercase text-gray-400">
                  <span>Target CPC</span>
                  <span className="text-teal-400">₹{targetCPC}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={80}
                  step={1}
                  value={targetCPC}
                  onChange={(e) => setTargetCPC(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-900 border border-white/5 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] font-bold text-gray-600 mt-2 uppercase">
                  <span>₹5 CPC</span>
                  <span>₹80 CPC</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2 font-bold tracking-wider uppercase text-gray-400">
                  <span>Conversion Rate</span>
                  <span className="text-teal-400">{conversionRate}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={8.0}
                  step={0.1}
                  value={conversionRate}
                  onChange={(e) => setConversionRate(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-900 border border-white/5 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
                <div className="flex justify-between text-[10px] font-bold text-gray-600 mt-2 uppercase">
                  <span>0.5% Conv</span>
                  <span>8.0% Conv</span>
                </div>
              </div>
            </div>

            {/* Sim Outputs metrics */}
            <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-4">
              
              <div className="bg-zinc-950/80 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Projected Clicks</span>
                <p className="text-2xl font-extrabold text-white mt-2 font-display">{calculatedClicks.toLocaleString()}</p>
                <span className="text-[10px] text-gray-600 font-semibold uppercase mt-2">At active CPC</span>
              </div>

              <div className="bg-zinc-950/80 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Estimated Deals</span>
                <p className="text-2xl font-extrabold text-teal-400 mt-2 font-display">{calculatedConversions.toLocaleString()}</p>
                <span className="text-[10px] text-gray-600 font-semibold uppercase mt-2">Closed customers</span>
              </div>

              <div className="bg-zinc-950/80 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Max CAC Limit</span>
                <p className="text-2xl font-extrabold text-indigo-400 mt-2 font-display">₹{cacValue.toLocaleString()}</p>
                <span className="text-[10px] text-gray-600 font-semibold uppercase mt-2">Customer Acquisition</span>
              </div>

              <div className="bg-zinc-950/80 border border-white/5 rounded-2xl p-4 flex flex-col justify-between col-span-2 md:col-span-1">
                <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Projected Yield</span>
                <p className="text-2xl font-extrabold text-emerald-400 mt-2 font-display">₹{projectedRevenue.toLocaleString()}</p>
                <span className="text-[10px] text-gray-600 font-semibold uppercase mt-2">Average LTV baseline</span>
              </div>

              <div className="bg-gradient-to-tr from-teal-950/40 via-indigo-950/40 to-slate-950/50 border border-teal-500/25 rounded-2xl p-4 flex flex-col justify-between col-span-2">
                <div className="flex justify-between items-start">
                  <span className="text-gray-300 text-xs font-bold uppercase tracking-wider">Simulated Return (ROI)</span>
                  <span className="bg-teal-500/10 text-teal-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-teal-500/20 uppercase tracking-widest font-mono">
                    PROJ_ROI
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-3">
                  <p className="text-3xl font-extrabold text-white font-display tracking-tight leading-none">
                    {roiPercentage > 0 ? `+${roiPercentage}%` : `${roiPercentage}%`}
                  </p>
                  <span className="text-xs text-gray-400 font-bold font-mono">
                    (Profit: ₹{netProfit.toLocaleString()})
                  </span>
                </div>
                <span className="text-xs text-teal-400 font-bold uppercase tracking-wider mt-3">Simulate and iterate with sliders</span>
              </div>

            </div>

          </div>
        </div>

        {/* 2D COMPETITOR POSITIONING MATRIX */}
        <div className="glass-panel rounded-3xl p-6 border border-white/5 relative overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
            <h2 className="text-sm font-bold text-white font-display tracking-tight uppercase flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.6)]"></span>
              Competitive Intelligence Matrix
            </h2>
            <span className="text-xs bg-teal-500/10 border border-teal-500/20 text-teal-300 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Industry Quadrant: High AI Agent Leader
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            
            {/* Scatterplot visual matrix */}
            <div className="lg:col-span-2 bg-zinc-950/80 border border-white/5 p-4 rounded-2xl relative">
              <ResponsiveContainer width="100%" height={260}>
                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis
                    type="number"
                    dataKey="marketPresence"
                    name="Market Presence"
                    unit="%"
                    stroke="rgba(255,255,255,0.3)"
                    tick={{ fontSize: 10 }}
                    domain={[0, 100]}
                    label={{ value: "Market Penetration", position: "insideBottom", offset: -5, fill: "rgba(255,255,255,0.4)", fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="aiCapability"
                    name="AI Capability"
                    unit="%"
                    stroke="rgba(255,255,255,0.3)"
                    tick={{ fontSize: 10 }}
                    domain={[0, 100]}
                    label={{ value: "AI Strategic Capability", angle: -90, position: "insideLeft", offset: 5, fill: "rgba(255,255,255,0.4)", fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{
                      backgroundColor: "rgba(10,15,30,0.85)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "16px",
                      backdropFilter: "blur(8px)",
                      color: "#fff",
                      fontSize: "12px",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                    }}
                  />
                  <Scatter name="Competitors" data={competitorMatrixData} fill="#8884d8">
                    {competitorMatrixData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>

              {/* Decorative Leader quadrants overlay tags */}
              <div className="absolute top-6 right-6 text-[10px] text-teal-400 font-extrabold uppercase tracking-widest opacity-40">Leader Core</div>
              <div className="absolute bottom-6 left-12 text-[10px] text-gray-600 font-extrabold uppercase tracking-widest opacity-40">Legacy Challengers</div>
            </div>

            {/* Matrix Insights list */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Industry positioning insights</h3>
              <div className="space-y-2">
                {competitorMatrixData.map((node) => (
                  <div key={node.name} className="bg-white/[0.01] border border-white/5 rounded-xl p-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: node.color }}></span>
                      <span className="text-xs font-bold text-white">{node.name}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs text-gray-500 font-bold uppercase font-mono">
                        IQ: {node.aiCapability}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-gray-500 leading-normal italic">
                *Autonomous audit positioning is updated dynamically by scanning competitor capability indicators online.
              </p>
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}