import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center relative z-10">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="max-w-md w-full glass-panel rounded-3xl p-10 border border-slate-200/60 shadow-[0_15px_40px_rgba(26,26,46,0.06)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-600 via-purple-500 to-indigo-500"></div>

        {/* 404 Floating Brand Node */}
        <div className="w-24 h-24 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-8 border border-indigo-100 shadow-[0_8px_20px_rgba(79,70,229,0.06)] animate-[float_4s_infinite_ease-in-out]">
          <svg className="w-12 h-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <h1 className="text-4xl font-extrabold font-display text-slate-900 tracking-tight leading-none mb-4">
          404 - Node Lost
        </h1>
        <p className="text-slate-500 text-sm leading-relaxed mb-8">
          The autonomous strategist node you are trying to access does not exist or has been relocated to another workspace coordinate.
        </p>

        <Link
          href="/"
          className="inline-flex w-full items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-6 rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.18)] hover:shadow-[0_6px_16px_rgba(79,70,229,0.25)] transition-all font-display uppercase tracking-widest text-xs btn-ripple"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
