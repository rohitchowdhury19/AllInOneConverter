import React from "react";
import { ShieldCheck, Cpu, DatabaseZap } from "lucide-react";

const TrustBanner = () => {
  return (
    <section id="privacy" className="max-w-7xl mx-auto px-6 pb-24 relative z-10">
      <div className="relative overflow-hidden rounded-2xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] p-8 md:p-12 shadow-[0_8px_30px_rgba(24,24,27,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 text-left">
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-emerald-800 dark:text-emerald-300">
                03 / Privacy Architecture
              </span>
            </div>

            <h3 className="font-display text-3xl md:text-4xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mb-3 tracking-tight">
              Your documents stay yours.
            </h3>
            <p className="text-stone-600 dark:text-stone-400 text-sm sm:text-base leading-relaxed max-w-2xl">
              Open source, auditable, and engineered so files are processed
              client-side where possible or strictly in transient server memory—never
              written to disk, databases, or third-party APIs.
            </p>
          </div>

          {/* Editorial Spec Stamp Panel */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27]">
              <Cpu className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mb-2" />
              <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-[#F4F1EA]">
                In-Memory Only
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Zero disk persistence
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27]">
              <DatabaseZap className="w-5 h-5 text-amber-600 dark:text-amber-400 mb-2" />
              <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-[#F4F1EA]">
                No External APIs
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                100% local execution
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustBanner;
