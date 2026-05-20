"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveToken } from "@/lib/auth";
import Link from "next/link";
import CanvasBackground from "../components/CanvasBackground";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shakeName, setShakeName] = useState(false);
  const [shakeEmail, setShakeEmail] = useState(false);
  const [shakePassword, setShakePassword] = useState(false);
  
  // Custom Toast State
  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "error" }[]>([]);

  const addToast = (message: string, type: "success" | "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Testimonial
  const testimonials = [
    {
      quote: "Creating an operator node was exceptionally fluid. We generated a comprehensive omni-channel SaaS strategy in our very first login session.",
      author: "David Chen",
      role: "Co-Founder, SaaSFlow",
      avatar: "DC",
      color: "bg-purple-500",
    },
    {
      quote: "Autonomous agent crawling pulled granular competitor features in seconds. Saved us hours of dry searches.",
      author: "Sarah Jenkins",
      role: "CMO, GrowthStack",
      avatar: "SJ",
      color: "bg-emerald-500",
    },
  ];
  
  const [currentQuote, setCurrentQuote] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const validate = () => {
    const newErrors: { name?: string; email?: string; password?: string } = {};
    let isValid = true;

    if (!form.name) {
      newErrors.name = "Full Name is required";
      setShakeName(true);
      setTimeout(() => setShakeName(false), 500);
      isValid = false;
    }

    if (!form.email) {
      newErrors.email = "Email is required";
      setShakeEmail(true);
      setTimeout(() => setShakeEmail(false), 500);
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Please enter a valid email";
      setShakeEmail(true);
      setTimeout(() => setShakeEmail(false), 500);
      isValid = false;
    }

    if (!form.password) {
      newErrors.password = "Password is required";
      setShakePassword(true);
      setTimeout(() => setShakePassword(false), 500);
      isValid = false;
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      setShakePassword(true);
      setTimeout(() => setShakePassword(false), 500);
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleRegister = async () => {
    setApiError("");
    if (!validate()) {
      addToast("❌ Please fix validation errors", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.success) {
        saveToken(data.token, data.user);
        addToast("🎉 Account created successfully!", "success");
        setTimeout(() => {
          router.push("/");
        }, 1000);
      } else {
        setApiError(data.detail || "Registration failed");
        addToast(`❌ ${data.detail || "Error creating account"}`, "error");
      }
    } catch (err) {
      setApiError("Cannot connect to server. Is backend running?");
      addToast("❌ API connection timeout", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex relative overflow-hidden bg-slate-50">
      {/* Canvas Layer */}
      <CanvasBackground />

      {/* Floating Toast Area */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 px-5 py-4 rounded-2xl shadow-[0_10px_25px_-5px_rgba(26,26,46,0.08)] border transition-all duration-300 animate-[fadeIn_0.3s_ease-out] ${
              t.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <span className="text-sm font-semibold">{t.message}</span>
          </div>
        ))}
      </div>

      {/* LEFT PANEL: 50% split geometric illustration and testimonials */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1a1a2e] text-white p-16 flex-col justify-between relative overflow-hidden">
        {/* Glow circles */}
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-pink-500/5 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Brand Header */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.3)]">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-xl font-black font-display tracking-tight text-white leading-none">
            MARKETING<span className="text-indigo-400">.AI</span>
          </h1>
        </div>

        {/* Core details */}
        <div className="my-auto relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-6">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            10x Faster Strategy Syntheses
          </div>
          <h2 className="text-4xl font-extrabold font-display leading-[1.1] mb-6 tracking-tight">
            Deploy Your Strategic Node Portal
          </h2>
          <p className="text-slate-400 text-base leading-relaxed mb-10">
            Create an operator node to crawl live SaaS products, inspect primary competitors, and prediction-test campaign yields seamlessly.
          </p>

          {/* Social Proof */}
          <div className="flex items-center gap-4 py-4 border-t border-white/10 mb-8">
            <div className="flex -space-x-2">
              <span className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center ring-2 ring-[#1a1a2e] font-extrabold text-[10px] text-white">LG</span>
              <span className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center ring-2 ring-[#1a1a2e] font-extrabold text-[10px] text-white">SJ</span>
              <span className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center ring-2 ring-[#1a1a2e] font-extrabold text-[10px] text-white">DC</span>
            </div>
            <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">
              ⚡ Join 500+ SaaS founders
            </p>
          </div>

          {/* Testimonial slider card */}
          <div className="glass-panel bg-white/5 border-white/10 rounded-2xl p-6 relative transition-all duration-500">
            <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xl shadow-md">“</div>
            <p className="text-slate-200 text-sm leading-relaxed mb-4 italic">
              {testimonials[currentQuote].quote}
            </p>
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full ${testimonials[currentQuote].color} flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0`}>
                {testimonials[currentQuote].avatar}
              </div>
              <div>
                <p className="text-xs font-bold text-white">{testimonials[currentQuote].author}</p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase">{testimonials[currentQuote].role}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Left Footer */}
        <p className="text-xs text-slate-500 relative z-10">
          © {new Date().getFullYear()} Marketing.ai. All rights reserved.
        </p>
      </div>

      {/* RIGHT PANEL: clean form card */}
      <div className="w-full lg:w-1/2 p-8 flex flex-col justify-between items-center relative z-10 min-h-screen">
        <div className="w-full max-w-md my-auto space-y-8 animate-[fadeIn_0.5s_ease-out]">
          
          {/* Logo on mobile only */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.3)]">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-lg font-black font-display tracking-tight text-slate-900 leading-none">
              MARKETING<span className="text-indigo-600">.AI</span>
            </h1>
          </div>

          <div className="text-center">
            <h2 className="text-3xl font-extrabold font-display text-slate-900 tracking-tight leading-none mb-3">
              Deploy Operator Node
            </h2>
            <p className="text-slate-500 text-sm">Register coordinates to coordinate strategists</p>
          </div>

          {/* Form Card */}
          <div className="glass-panel border-slate-200/60 rounded-3xl p-8 shadow-[0_15px_35px_rgba(26,26,46,0.04)] space-y-5">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2.5 pl-1">
                Full Name
              </label>
              <input
                type="text"
                className={`w-full bg-white border ${
                  errors.name ? "border-rose-500 focus:ring-rose-500/10" : "border-slate-200 focus:border-indigo-600"
                } ${shakeName ? "shake" : ""} hover:border-slate-300 focus:ring-4 focus:ring-indigo-600/5 focus:outline-none rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 transition-all font-medium`}
                placeholder="e.g. Commander Likhith"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
              />
              {errors.name && (
                <p className="text-rose-600 text-xs font-semibold mt-1.5 pl-1 animate-[fadeIn_0.2s_ease-out]">
                  ⚠️ {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2.5 pl-1">
                Email Address
              </label>
              <input
                type="email"
                className={`w-full bg-white border ${
                  errors.email ? "border-rose-500 focus:ring-rose-500/10" : "border-slate-200 focus:border-indigo-600"
                } ${shakeEmail ? "shake" : ""} hover:border-slate-300 focus:ring-4 focus:ring-indigo-600/5 focus:outline-none rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 transition-all font-medium`}
                placeholder="e.g. pilot@marketing.ai"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
              />
              {errors.email && (
                <p className="text-rose-600 text-xs font-semibold mt-1.5 pl-1 animate-[fadeIn_0.2s_ease-out]">
                  ⚠️ {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2.5 pl-1">
                Secure Password
              </label>
              <input
                type="password"
                className={`w-full bg-white border ${
                  errors.password ? "border-rose-500 focus:ring-rose-500/10" : "border-slate-200 focus:border-indigo-600"
                } ${shakePassword ? "shake" : ""} hover:border-slate-300 focus:ring-4 focus:ring-indigo-600/5 focus:outline-none rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 transition-all font-medium`}
                placeholder="••••••••••••"
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value });
                  if (errors.password) setErrors({ ...errors, password: undefined });
                }}
                onKeyDown={(e) => e.key === "Enter" && handleRegister()}
              />
              {errors.password && (
                <p className="text-rose-600 text-xs font-semibold mt-1.5 pl-1 animate-[fadeIn_0.2s_ease-out]">
                  ⚠️ {errors.password}
                </p>
              )}
            </div>

            {apiError && (
              <p className="text-rose-600 text-xs font-semibold text-center bg-rose-50 border border-rose-100 p-3 rounded-xl">
                {apiError}
              </p>
            )}

            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3.5 rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.18)] hover:shadow-[0_6px_16px_rgba(79,70,229,0.25)] transition-all font-display uppercase tracking-widest text-xs btn-ripple shrink-0 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                  Deploying...
                </>
              ) : (
                "Sync Strategy Command"
              )}
            </button>

            <p className="text-center text-slate-500 text-xs mt-4">
              Already have credentials?{" "}
              <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-bold underline transition-colors">
                Synchronize node console
              </Link>
            </p>
          </div>
        </div>

        {/* Global Security Compliance Footer */}
        <div className="w-full max-w-md text-center py-6 border-t border-slate-100 mt-auto">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center justify-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            256-bit SSL encrypted · GDPR compliant · SOC2 ready
          </p>
          <div className="flex justify-center gap-3 text-[10px] font-semibold text-slate-400 uppercase">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
            <span>·</span>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </main>
  );
}