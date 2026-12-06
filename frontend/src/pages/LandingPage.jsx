import React, { lazy, Suspense } from "react";
import Navbar from "../components/Landing/Navbar";
import HeroSection from "../components/Landing/HeroSection";

const FeatureSection = lazy(() =>
  import("../components/Landing/FeatureSection")
);

const ToolsGrid = lazy(() =>
  import("../components/Landing/ToolsGrid")
);

const TrustBanner = lazy(() =>
  import("../components/Landing/TrustBanner")
);

const Footer = lazy(() =>
  import("../components/Landing/Footer")
);

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#F7F5F0] dark:bg-[#111110] text-zinc-900 dark:text-[#F4F1EA] font-sans selection:bg-emerald-200/70 selection:text-emerald-950 dark:selection:bg-emerald-800/60 dark:selection:text-emerald-50 overflow-x-hidden relative transition-colors duration-300">
      {/* Fine Architectural Grid */}
      <div className="fixed inset-0 studio-grid-bg pointer-events-none opacity-80" />

      {/* Subtle Warm Top Wash */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-emerald-500/[0.045] dark:bg-emerald-500/[0.04] rounded-full blur-[120px]" />
        <div className="absolute top-[30%] -right-32 w-[480px] h-[480px] bg-amber-500/[0.045] dark:bg-amber-500/[0.025] rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <Navbar />

      <main className="relative z-10">
        <HeroSection />

        <Suspense fallback={null}>
          <FeatureSection />
          <ToolsGrid />
          <TrustBanner />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default LandingPage;
