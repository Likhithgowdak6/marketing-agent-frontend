import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Marketing Agent | AI-Powered SaaS Campaign & Competitor Intelligence",
  description: "Generate highly targeted campaigns, conduct automated competitor analysis, and simulate campaign ROI with our premium AI-driven SaaS engine.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fafafc] text-slate-800 antialiased font-sans">
        {/* Top Loading Progress Bar (Linear/Vercel style) */}
        <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-500 to-indigo-500 z-50 shadow-[0_1px_10px_rgba(79,70,229,0.35)]"></div>
        
        {/* Top Announcement Bar */}
        <div className="bg-[#1a1a2e] text-white text-xs font-semibold py-2.5 px-4 text-center tracking-wide flex items-center justify-center gap-2 z-40 relative shadow-sm shrink-0">
          <span className="inline-flex items-center rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-medium text-indigo-300 ring-1 ring-inset ring-indigo-500/30 animate-pulse">
            HOT
          </span>
          <span>🚀 Now powered by GPT-4o — 10x faster campaign generation</span>
        </div>
        
        {children}
      </body>
    </html>
  );
}

