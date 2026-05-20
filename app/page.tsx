"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken, getUser, logout } from "@/lib/auth";
import Link from "next/link";
import CanvasBackground from "./components/CanvasBackground";

type Campaign = {
  id: number;
  product_name: string;
  target_audience: string;
  created_at: string;
  campaign: string;
};

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string>("");

  // Campaign Generator State
  const [form, setForm] = useState({
    product_name: "",
    description: "",
    target_audience: "",
  });
  const [campaign, setCampaign] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // History State
  const [history, setHistory] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Research State
  const [researchForm, setResearchForm] = useState({
    product_name: "",
    description: "",
  });
  const [research, setResearch] = useState("");
  const [researchLoading, setResearchLoading] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState<"generate" | "research">("generate");

  // Plan State
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [campaignsUsed, setCampaignsUsed] = useState(0);
  const [upgrading, setUpgrading] = useState(false);

  // Copy Feedback State
  const [copied, setCopied] = useState(false);

  // 3D Card Tilt State
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });

  // Check auth on load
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

  // Fetch history and plan when token is ready
  useEffect(() => {
    if (token) {
      fetchHistory();
      fetchPlan();
    }
  }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/campaigns`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setHistory(data.campaigns);
    } catch (err) {
      console.warn("Could not load history:", err);
    }
  };

  const fetchPlan = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/my-plan`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setPlan(data.plan);
      setCampaignsUsed(data.campaigns_used);
    } catch (err) {
      console.warn("Could not fetch plan:", err);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setCampaign("");
    setSelectedCampaign(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/generate-campaign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.status === 403) {
        setError("⚠️ Free plan limit reached. Please upgrade to Pro.");
        setLoading(false);
        return;
      }

      if (data.success) {
        setCampaign(data.campaign);
        fetchHistory();
        fetchPlan(); // refresh usage count
      } else {
        setError("Something went wrong. Try again.");
      }
    } catch (err) {
      setError("Cannot connect to backend. Is it running?");
    }

    setLoading(false);
  };

  const handleResearch = async () => {
    setResearchLoading(true);
    setResearch("");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/research-competitors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(researchForm),
      });
      const data = await res.json();
      if (data.success) setResearch(data.analysis);
    } catch (err) {
      console.error(err);
    }

    setResearchLoading(false);
  };

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const { openRazorpayCheckout } = await import("@/lib/razorpay");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/create-order`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const orderData = await res.json();

      await openRazorpayCheckout(orderData, user, async (response: any) => {
        const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/verify-payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyData.success) {
          setPlan("pro");
          setCampaignsUsed(0);
          alert("🎉 You are now on Pro plan! Unlimited campaigns unlocked.");
        }
      });
    } catch (err) {
      console.error(err);
    }
    setUpgrading(false);
  };

  // Copy to clipboard handler
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 3D Mouse Tilt Calculations
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const rotateX = (yc - y) / 6;
    const rotateY = (x - xc) / 6;
    setCardTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setCardTilt({ x: 0, y: 0 });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#020204] flex items-center justify-center relative">
        <CanvasBackground />
        <div className="flex flex-col items-center z-10">
          <div className="w-12 h-12 rounded-full border-2 border-teal-500 border-t-transparent animate-spin mb-4 shadow-[0_0_20px_rgba(20,184,166,0.3)]"></div>
          <p className="text-gray-400 font-medium tracking-wide animate-pulse text-sm">Initializing Agent Core...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen text-slate-100 flex relative selection:bg-teal-500/30 overflow-hidden">
      {/* Dynamic 3D Physics Particle Canvas Background */}
      <CanvasBackground />

      {/* LEFT SIDEBAR - PREMIUM GLASSMORPHISM */}
      <div className="w-80 bg-zinc-950/60 backdrop-blur-2xl border-r border-white/5 p-5 flex flex-col z-10 shrink-0 relative shadow-[10px_0_30px_rgba(0,0,0,0.4)]">
        {/* Logo with high-end tech aesthetic */}
        <div className="mb-8 pl-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.35)]">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold font-display tracking-tight text-white leading-none">
                MARKETING<span className="text-teal-400">.AI</span>
              </h1>
              <p className="text-[12px] text-gray-500 font-semibold tracking-wider uppercase mt-1">
                Autonomous Strategist
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <div className="mb-6 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 text-sm font-semibold tracking-wide shadow-[0_0_15px_rgba(20,184,166,0.08)] transition-all"
          >
            <svg className="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
            </svg>
            Dashboard
          </Link>
          <Link
            href="/analytics"
            className="flex items-center gap-3 px-4 py-3 rounded-xl border border-transparent hover:border-white/5 hover:bg-white/5 text-gray-400 hover:text-white text-sm font-medium tracking-wide transition-all duration-200"
          >
            <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Analytics & ROI
          </Link>
        </div>

        {/* History Headers */}
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            Campaign History
          </h2>
          <span className="text-xs bg-white/5 text-gray-400 font-semibold px-2 py-0.5 rounded-full border border-white/5">
            {history.length}
          </span>
        </div>

        {/* History Scroll List */}
        <div className="space-y-2 overflow-y-auto flex-1 pr-1.5 min-h-0">
          {history.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-white/5 rounded-xl bg-white/[0.01]">
              <p className="text-gray-600 text-xs font-medium">No generated history.</p>
            </div>
          ) : (
            history.map((h) => (
              <button
                key={h.id}
                onClick={() => {
                  setSelectedCampaign(h);
                  setCampaign("");
                  setActiveTab("generate");
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 group relative overflow-hidden ${
                  selectedCampaign?.id === h.id
                    ? "bg-teal-500/10 border-teal-500/30 text-white shadow-[0_0_15px_rgba(20,184,166,0.06)]"
                    : "bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.04]"
                }`}
              >
                <div className="relative z-10">
                  <p className="font-semibold text-sm text-white group-hover:text-teal-400 transition-colors truncate">
                    {h.product_name}
                  </p>
                  <p className="text-xs text-gray-400 truncate mt-1 font-medium">
                    Target: {h.target_audience}
                  </p>
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5">
                    <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Campaign</span>
                    <span className="text-[10px] text-gray-500 font-medium">
                      {new Date(h.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* PREMIUM 3D INTERACTIVE PRO CARD */}
        <div className="perspective-container mt-4 mb-4">
          {plan === "free" ? (
            <div
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              onClick={handleUpgrade}
              style={{
                transform: `perspective(1000px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg) scale(1.02)`,
                transition: "transform 0.15s ease-out, box-shadow 0.3s ease",
              }}
              className="card-3d relative cursor-pointer overflow-hidden rounded-2xl border border-teal-500/20 bg-gradient-to-br from-zinc-950 via-slate-900 to-zinc-900 p-4 shadow-[0_0_30px_rgba(20,184,166,0.04)] hover:shadow-[0_0_40px_rgba(20,184,166,0.12)]"
            >
              {/* Dynamic reflection shine glow overlay */}
              <div className="glow-overlay" />

              <div className="card-3d-inner relative z-10 space-y-3.5">
                <div className="flex justify-between items-start">
                  <div className="bg-teal-500/15 text-teal-300 border border-teal-500/25 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full tracking-widest uppercase">
                    PRO UPGRADE
                  </div>
                  <span className="text-xs text-teal-400 font-bold">₹999/mo</span>
                </div>

                <div>
                  <h3 className="text-sm font-bold font-display text-white tracking-tight">Unlock Autonomous Pro</h3>
                  <p className="text-xs text-gray-400 leading-relaxed mt-1">
                    Generate unlimited strategic SaaS campaigns & deep competitor insights.
                  </p>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    <span>Usage Limit</span>
                    <span className="text-teal-400 font-bold">{campaignsUsed} / 3 Free Runs</span>
                  </div>
                  <div className="w-full bg-white/5 border border-white/5 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-indigo-600 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(20,184,166,0.4)]"
                      style={{ width: `${Math.min((campaignsUsed / 3) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                <button
                  disabled={upgrading}
                  className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl shadow-[0_0_15px_rgba(20,184,166,0.2)] transition-all font-display uppercase tracking-widest text-[11px]"
                >
                  {upgrading ? "Activating..." : "⚡ Go Pro Now"}
                </button>
              </div>

              {/* Decorative holographic geometric shape inside card */}
              <div className="absolute -bottom-8 -right-8 w-20 h-20 bg-teal-500/5 rounded-full blur-xl pointer-events-none"></div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-teal-500/20 bg-gradient-to-br from-teal-950/20 via-indigo-950/20 to-[#0e1628]/40 p-4 shadow-[0_0_20px_rgba(20,184,166,0.08)]">
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center shadow-[0_0_10px_rgba(20,184,166,0.15)] shrink-0 animate-pulse">
                  <span className="text-teal-400 text-lg">⭐</span>
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-teal-400 font-display uppercase tracking-widest">Pro Member</p>
                  <p className="text-xs text-gray-400 mt-0.5">Unlimited campaign generator active.</p>
                </div>
              </div>
              {/* Holographic light reflection line */}
              <div className="absolute top-0 -left-[100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 animate-[float_10s_infinite]"></div>
            </div>
          )}
        </div>

        {/* User Profile Glass panel footer */}
        <div className="pt-4 border-t border-white/5 bg-white/[0.01] p-3 -mx-2 rounded-xl flex items-center justify-between">
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-white truncate font-display">{user.name}</p>
            <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-red-500/10 transition-all shrink-0 ml-2"
          >
            Logout
          </button>
        </div>
      </div>

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex-1 p-8 overflow-y-auto flex justify-center z-0 relative">
        {/* Subtle decorative glowing background shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-4xl z-10 relative">
          {/* Title Area & Stunning 3D Floating AI Hologram */}
          <div className="mb-10 flex flex-col md:flex-row items-center gap-8 bg-zinc-950/40 border border-white/5 p-8 rounded-3xl backdrop-blur-xl relative overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
            
            {/* 3D Hologram Cube/Sphere Visualizer */}
            <div className="relative w-36 h-36 flex-shrink-0 perspective-container flex items-center justify-center animate-float">
              {/* Outer Orbit */}
              <div className="absolute inset-0 rounded-full border border-dashed border-teal-500/30 animate-orbit-cw animate-pulse-ring shadow-[0_0_20px_rgba(20,184,166,0.15)]"></div>
              {/* Vertical Rotating Ring */}
              <div className="absolute inset-3 rounded-full border border-indigo-500/30 animate-orbit-ccw shadow-[0_0_15px_rgba(99,102,241,0.15)]" style={{ transform: 'rotateX(65deg) rotateY(15deg)' }}></div>
              {/* Horizontal Rotating Ring */}
              <div className="absolute inset-6 rounded-full border border-teal-500/25 animate-orbit-cw" style={{ transform: 'rotateX(-65deg) rotateY(30deg)' }}></div>
              
              {/* Core Floating Node */}
              <div className="absolute inset-10 rounded-full bg-gradient-to-tr from-teal-400 via-teal-500 to-indigo-600 blur-[0.5px] flex items-center justify-center shadow-[0_0_35px_rgba(20,184,166,0.5)]">
                <svg className="w-6 h-6 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l8.982-11.795H14l1-6.105L6 14.904h4.813z" />
                </svg>
              </div>

              {/* Laser dot nodes */}
              <div className="absolute top-0 left-1/2 -ml-1 w-2.5 h-2.5 bg-teal-400 rounded-full shadow-[0_0_12px_#14b8a6]"></div>
              <div className="absolute bottom-4 left-4 w-2 h-2 bg-indigo-400 rounded-full shadow-[0_0_12px_#6366f1]"></div>
            </div>

            {/* Title text */}
            <div className="text-center md:text-left relative z-10 flex-1">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-500/5 border border-teal-500/20 px-3.5 py-1.5 rounded-full">
                AI Agent Intelligence Core
              </span>
              <h1 className="text-4xl font-extrabold font-display tracking-tight text-white mt-4 leading-none">
                Autonomous Marketing System
              </h1>
              <p className="text-gray-400 text-sm mt-4 leading-relaxed max-w-lg">
                Craft tailored SaaS marketing initiatives, generate omni-channel campaigns, and conduct real-time competitor intelligence powered by machine reasoning.
              </p>
            </div>
            
            {/* Futuristic backing line decoration */}
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-500 via-indigo-600 to-transparent"></div>
          </div>

          {/* Sub Navigation Tab Headers */}
          <div className="flex gap-2 p-1.5 bg-zinc-950/60 border border-white/5 rounded-2xl mb-8 max-w-md backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <button
              onClick={() => setActiveTab("generate")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTab === "generate"
                  ? "bg-gradient-to-r from-teal-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(20,184,166,0.25)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Campaign Generator
            </button>
            <button
              onClick={() => setActiveTab("research")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTab === "research"
                  ? "bg-gradient-to-r from-teal-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(20,184,166,0.25)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Competitor Analysis
            </button>
          </div>

          {/* TAB 1: CAMPAIGN GENERATOR */}
          {activeTab === "generate" && (
            <div className="space-y-8 animate-[fadeIn_0.4s_ease-out]">
              
              {/* Form Inputs Wrap inside premium glass panel */}
              <div className="glass-panel rounded-3xl p-6 space-y-6 border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                
                {/* Free plan warning notification banner */}
                {plan === "free" && campaignsUsed >= 3 && (
                  <div className="bg-indigo-950/25 border border-teal-500/20 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center shadow-[0_0_8px_rgba(20,184,166,0.15)] shrink-0 text-teal-400">
                        ⚠️
                      </div>
                      <div>
                        <p className="text-xs font-bold text-teal-300">Free Tier Limit Reached</p>
                        <p className="text-xs text-gray-400 mt-0.5">Please upgrade to active Pro for unlimited generated access.</p>
                      </div>
                    </div>
                    <button
                      onClick={handleUpgrade}
                      className="text-xs font-bold text-teal-300 underline hover:text-teal-200 shrink-0 ml-3"
                    >
                      Upgrade Plan
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 pl-1">
                      Product Name
                    </label>
                    <input
                      className="w-full bg-zinc-950 border border-white/5 hover:border-white/10 focus:border-teal-500/60 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all font-medium"
                      placeholder="e.g. TaskFlow"
                      value={form.product_name}
                      onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 pl-1">
                      Target Audience
                    </label>
                    <input
                      className="w-full bg-zinc-950 border border-white/5 hover:border-white/10 focus:border-teal-500/60 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all font-medium"
                      placeholder="e.g. Remote engineering managers"
                      value={form.target_audience}
                      onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 pl-1">
                    Value Proposition & Description
                  </label>
                  <textarea
                    className="w-full bg-zinc-950 border border-white/5 hover:border-white/10 focus:border-teal-500/60 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10 h-28 resize-none transition-all font-medium leading-relaxed"
                    placeholder="e.g. An AI-powered task automation board which tracks developer performance metrics seamlessly..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={loading || !form.product_name || !form.description || !form.target_audience || (plan === "free" && campaignsUsed >= 3)}
                  className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 disabled:from-gray-900 disabled:to-gray-900 disabled:border-white/5 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(20,184,166,0.25)] transition-all font-display uppercase tracking-widest border border-white/5 text-xs"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                      Generating Strategic Campaign...
                    </span>
                  ) : (
                    "✨ Synthesize Campaign Plan"
                  )}
                </button>

                {error && (
                  <p className="text-red-400 text-xs font-semibold text-center mt-2 bg-red-950/20 border border-red-500/10 p-3 rounded-xl">{error}</p>
                )}
              </div>

              {/* Output area - Breathtakingly beautiful formatted view */}
              {(campaign || selectedCampaign) && (
                <div className="glass-panel rounded-3xl border border-teal-500/15 bg-gradient-to-br from-teal-950/5 via-zinc-950/50 to-zinc-950/50 p-6 relative shadow-[0_12px_40px_rgba(0,0,0,0.5)] overflow-hidden">
                  
                  {/* Glowing background highlights */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-[80px] pointer-events-none"></div>

                  <div className="relative z-10">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-teal-300 font-display">
                            {campaign ? `✨ New Strategy: ${form.product_name}` : `📋 Archived Strategy: ${selectedCampaign?.product_name}`}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {campaign ? "Generated just now" : `Archived on ${new Date(selectedCampaign?.created_at || "").toLocaleString()}`}
                          </p>
                        </div>
                      </div>

                      {/* Copy Action button */}
                      <button
                        onClick={() => handleCopyText(campaign || selectedCampaign?.campaign || "")}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                          copied
                            ? "bg-green-500/10 border-green-500/30 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.15)]"
                            : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-gray-300 hover:text-white"
                        }`}
                      >
                        {copied ? (
                          <>
                            <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Copied!
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                            </svg>
                            Copy Campaign
                          </>
                        )}
                      </button>
                    </div>

                    {/* Pre-formatted Campaign Text */}
                    <div className="bg-zinc-950/90 border border-white/5 rounded-2xl p-5 overflow-x-auto shadow-inner">
                      <pre className="whitespace-pre-wrap text-gray-300 text-xs leading-relaxed font-mono">
                        {campaign || selectedCampaign?.campaign}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: COMPETITOR RESEARCH */}
          {activeTab === "research" && (
            <div className="space-y-8 animate-[fadeIn_0.4s_ease-out]">
              <div className="glass-panel rounded-3xl p-6 space-y-6 border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 pl-1">
                      Startup Name
                    </label>
                    <input
                      className="w-full bg-zinc-950 border border-white/5 hover:border-white/10 focus:border-teal-500/60 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all font-medium"
                      placeholder="e.g. TaskFlow"
                      value={researchForm.product_name}
                      onChange={(e) => setResearchForm({ ...researchForm, product_name: e.target.value })}
                    />
                  </div>

                  <div className="flex items-end">
                    <p className="text-xs text-gray-500 italic pl-1 leading-relaxed pb-1 font-medium">
                      Our autonomous agent will crawl search results dynamically to map your primary competitors and structure strategic differentiators.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 pl-1">
                    Value Proposition & Segment
                  </label>
                  <textarea
                    className="w-full bg-zinc-950 border border-white/5 hover:border-white/10 focus:border-teal-500/60 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-teal-500/10 h-28 resize-none transition-all font-medium leading-relaxed"
                    placeholder="e.g. AI project board and calendar tracking for software developers..."
                    value={researchForm.description}
                    onChange={(e) => setResearchForm({ ...researchForm, description: e.target.value })}
                  />
                </div>

                <button
                  onClick={handleResearch}
                  disabled={researchLoading || !researchForm.product_name || !researchForm.description}
                  className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 disabled:from-gray-900 disabled:to-gray-900 disabled:border-white/5 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(20,184,166,0.25)] transition-all border border-white/5 font-display uppercase tracking-widest text-xs"
                >
                  {researchLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                      Deploying Crawlers & Synthesizing competitor reports...
                    </span>
                  ) : (
                    "🔍 Execute Competitor Audit"
                  )}
                </button>
              </div>

              {/* Research Output Panel */}
              {research && (
                <div className="glass-panel rounded-3xl border border-teal-500/15 bg-gradient-to-br from-teal-950/5 via-zinc-950/50 to-zinc-950/50 p-6 relative shadow-[0_12px_40px_rgba(0,0,0,0.5)] overflow-hidden">
                  
                  {/* Glowing decoration */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-[80px] pointer-events-none"></div>

                  <div className="relative z-10">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-teal-300 font-display">Competitor Intelligence Analysis</h3>
                          <p className="text-xs text-gray-500 mt-0.5">Synthesized via live search results</p>
                        </div>
                      </div>

                      {/* Copy Action button */}
                      <button
                        onClick={() => handleCopyText(research)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all ${
                          copied
                            ? "bg-green-500/10 border-green-500/30 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.15)]"
                            : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-gray-300 hover:text-white"
                        }`}
                      >
                        {copied ? (
                          <>
                            <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Copied!
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                            </svg>
                            Copy Analysis
                          </>
                        )}
                      </button>
                    </div>

                    <div className="bg-zinc-950/90 border border-white/5 rounded-2xl p-5 overflow-x-auto shadow-inner">
                      <pre className="whitespace-pre-wrap text-gray-300 text-xs leading-relaxed font-mono">
                        {research}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </main>
  );
}