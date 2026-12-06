import React from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Image,
  ScanText,
  Layers,
} from "lucide-react";

const HeroSection = () => {
  const quickTools = [
    {
      icon: <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />,
      label: "PDF → PNG",
      path: "/pdf-to-png",
    },
    {
      icon: <Image className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
      label: "Remove Background",
      path: "/remove-bg",
    },
    {
      icon: <ScanText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />,
      label: "Image OCR",
      path: "/image-ocr",
    },
    {
      icon: <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
      label: "PDF Merge",
      path: "/pdf-merge",
    },
  ];

  const specs = [
    { code: "01", value: "26+", label: "File Utilities" },
    { code: "02", value: "0 Bytes", label: "Stored on Server" },
    { code: "03", value: "< 5s", label: "Local Processing" },
    { code: "04", value: "100%", label: "Free & Open Source" },
  ];

  const trustItems = [
    "Browser-first execution",
    "Zero persistent file storage",
    "No sign-up required",
  ];

  return (
    <section
      id="home"
      className="relative max-w-7xl mx-auto px-6 pt-36 pb-20 sm:pt-40 sm:pb-24"
    >
      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Editorial Issue Eyebrow */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] shadow-xs mb-8">
          <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          <span className="font-mono text-xs uppercase tracking-[0.12em] font-medium text-stone-700 dark:text-stone-300">
            Local-First Studio • Private • Zero Retention
          </span>
        </div>

        {/* Display Heading */}
        <h1 className="font-display text-5xl sm:text-7xl lg:text-[84px] font-semibold tracking-tight leading-[0.98] text-zinc-900 dark:text-[#F4F1EA]">
          The Quiet Studio
          <br />
          <span className="italic font-medium text-emerald-700 dark:text-emerald-400">
            for Every File.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto mt-7 text-base sm:text-lg text-stone-600 dark:text-stone-400 leading-relaxed">
          Convert PDFs, compress imagery, extract text, and transform documents
          with precision utilities crafted for privacy. No accounts, no tracking,
          and no permanent uploads.
        </p>

        {/* Primary CTA Row */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5 mt-10">
          <a
            href="#tools"
            className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold text-base shadow-sm hover:-translate-y-0.5 transition-all"
          >
            Browse All Tools
            <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
          </a>

          <a
            href="#privacy"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#DED8CE] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] text-zinc-800 dark:text-stone-200 font-semibold text-base hover:border-stone-400 dark:hover:border-stone-600 transition-colors"
          >
            <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Privacy Architecture
          </a>
        </div>

        {/* Quick-Launch Chips */}
        <div className="hidden sm:flex justify-center items-center gap-2.5 flex-wrap mt-12">
          <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-stone-400 mr-1">
            Popular:
          </span>
          {quickTools.map((tool) => (
            <Link
              key={tool.label}
              to={tool.path}
              className="group flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] hover:border-emerald-600/50 dark:hover:border-emerald-500/50 text-zinc-800 dark:text-stone-200 text-sm font-medium transition-all hover:-translate-y-0.5 shadow-2xs"
            >
              {tool.icon}
              <span>{tool.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors" />
            </Link>
          ))}
        </div>

        {/* Editorial Specification Strip */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 rounded-2xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] divide-y md:divide-y-0 md:divide-x divide-[#E4DFD6] dark:divide-[#2C2A27] shadow-[0_6px_24px_rgba(24,24,27,0.03)] overflow-hidden">
          {specs.map((stat) => (
            <div key={stat.label} className="p-6 text-left">
              <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400 font-semibold tracking-wider">
                /{stat.code}
              </span>
              <div className="font-display text-3xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mt-1">
                {stat.value}
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Trust Line */}
        <div className="mt-10 flex flex-wrap justify-center gap-6 sm:gap-10 text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {trustItems.map((item) => (
            <div key={item} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
