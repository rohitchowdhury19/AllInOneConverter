import React, { lazy, Suspense } from "react";
import Navbar from "./Landing/Navbar";

const Footer = lazy(() => import("./Landing/Footer"));

const PageLayout = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen bg-[#F7F5F0] dark:bg-[#111110] text-zinc-900 dark:text-[#F4F1EA] font-sans overflow-x-hidden transition-colors duration-300 selection:bg-emerald-200 selection:text-emerald-950 dark:selection:bg-emerald-800 dark:selection:text-emerald-50 relative">
      <div className="fixed inset-0 studio-grid-bg pointer-events-none opacity-75" />

      <Navbar />

      <main className="relative z-10 pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-6">
          <header className="mb-10 pb-8 border-b border-[#E4DFD6] dark:border-[#2C2A27]">
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-zinc-900 dark:text-[#F4F1EA] tracking-tight">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-4 text-base sm:text-lg text-stone-600 dark:text-stone-400 leading-relaxed">
                {subtitle}
              </p>
            )}
          </header>

          {children}
        </div>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

export const Section = ({ title, children }) => (
  <section className="mb-8">
    {title && (
      <h2 className="font-display text-xl md:text-2xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mb-3">
        {title}
      </h2>
    )}

    <div className="space-y-3 text-stone-600 dark:text-stone-400 text-sm md:text-base leading-relaxed">
      {children}
    </div>
  </section>
);

export default PageLayout;
