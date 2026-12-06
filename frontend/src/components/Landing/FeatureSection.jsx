import React from "react";
import FeatureCard from "./FeatureCard";
import { Lock, Zap, HardDrive } from "lucide-react";

const features = [
  {
    code: "01",
    icon: <Lock className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
    title: "Strict Zero-Storage",
    description:
      "Processing happens directly in your browser whenever possible. Any server-side transformation runs strictly in memory and is discarded immediately.",
    accentClass: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-800/60",
  },
  {
    code: "02",
    icon: <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    title: "Immediate Output",
    description:
      "Skip queues, email gates, and upload delays. Drop a file, configure your parameters, and export your result in seconds.",
    accentClass: "bg-amber-50 dark:bg-amber-950/30 border-amber-200/70 dark:border-amber-800/50",
  },
  {
    code: "03",
    icon: <HardDrive className="w-5 h-5 text-stone-700 dark:text-stone-300" />,
    title: "Unrestricted Workflow",
    description:
      "No paywalls, no daily quotas, and no account registration. Every PDF, image, and markdown utility is available on demand.",
    accentClass: "bg-stone-100 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700",
  },
];

const FeatureSection = () => {
  return (
    <section id="feature" className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-5 border-b border-[#E4DFD6] dark:border-[#2C2A27]">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400 font-semibold">
            01 / Principles
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mt-1.5">
            Built for quiet reliability
          </h2>
        </div>
        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md mt-2 md:mt-0">
          Focused utilities with predictable behavior and zero telemetry clutter.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {features.map((feature, idx) => (
          <FeatureCard key={feature.code} {...feature} index={idx} />
        ))}
      </div>
    </section>
  );
};

export default FeatureSection;
