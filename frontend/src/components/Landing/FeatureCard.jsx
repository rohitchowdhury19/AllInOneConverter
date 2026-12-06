import React from "react";

const FeatureCard = ({ code, icon, title, description, accentClass }) => (
  <div className="group relative p-7 rounded-2xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] transition-all duration-300 hover:-translate-y-1 hover:border-stone-400 dark:hover:border-stone-600 shadow-[0_2px_12px_rgba(24,24,27,0.02)] hover:shadow-[0_12px_30px_rgba(24,24,27,0.06)]">
    <div className="flex items-center justify-between mb-6">
      <div
        className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${accentClass}`}
      >
        {icon}
      </div>
      <span className="font-mono text-xs text-stone-400 dark:text-stone-500 font-medium">
        {code}
      </span>
    </div>

    <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mb-2.5">
      {title}
    </h3>
    <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
      {description}
    </p>
  </div>
);

export default FeatureCard;
