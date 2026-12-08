import React, { useState, useEffect } from "react";
import { useLocation, Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import { Menu, Sun, Moon, Home } from "lucide-react";
import Logo from "../Logo";
import { useTheme } from "../../context/theme-context";

const Layout = () => {
  const { isDark, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const isLandingPage = location.pathname === "/";

  return (
    <div className="flex h-screen bg-[#F7F5F0] dark:bg-[#111110] overflow-hidden text-zinc-900 dark:text-[#F4F1EA] transition-colors duration-300">
      <Sidebar
        activeTab={location.pathname.substring(1)}
        isMobileMenuOpen={isMobileMenuOpen}
        isMobile={isMobile}
        onClose={closeMobileMenu}
      />

      <main className="flex-1 overflow-y-auto relative studio-grid-bg">
        {/* Floating Desktop Controls */}
        {!isMobile && (
          <div className="fixed top-4 right-5 z-40 flex items-center gap-2">
            {!isLandingPage && (
              <button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 rounded-xl bg-[#FCFBF8]/90 dark:bg-[#191816]/90 backdrop-blur-md border border-[#E4DFD6] dark:border-[#2C2A27] px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-stone-200 shadow-xs hover:border-emerald-600/50 dark:hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all cursor-pointer"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Home</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#FCFBF8]/90 dark:bg-[#191816]/90 backdrop-blur-md border border-[#E4DFD6] dark:border-[#2C2A27] shadow-xs hover:border-stone-400 dark:hover:border-stone-600 transition-all cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-stone-700" />
              )}
            </button>
          </div>
        )}

        {/* Mobile Header */}
        {isMobile && (
          <header className="bg-[#FCFBF8]/90 dark:bg-[#191816]/90 backdrop-blur-md sticky top-0 z-50 border-b border-[#E4DFD6] dark:border-[#2C2A27]">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={toggleMobileMenu}
                  aria-label="Open menu"
                  className="p-2 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-zinc-800 dark:text-stone-200 cursor-pointer"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <Logo className="w-7 h-7 shrink-0" />
                <span className="font-display font-semibold text-base text-zinc-900 dark:text-[#F4F1EA] truncate max-w-[160px] sm:max-w-none">
                  ConvertHub
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isLandingPage && (
                  <button
                    onClick={() => navigate("/")}
                    className="p-2 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-emerald-700 dark:text-emerald-400 cursor-pointer"
                    aria-label="Go home"
                  >
                    <Home className="w-4.5 h-4.5" />
                  </button>
                )}
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-700 dark:text-stone-300 cursor-pointer"
                  aria-label="Toggle dark mode"
                >
                  {isDark ? (
                    <Sun className="w-4.5 h-4.5 text-amber-400" />
                  ) : (
                    <Moon className="w-4.5 h-4.5 text-stone-700" />
                  )}
                </button>
              </div>
            </div>
          </header>
        )}

        <div
          className={`min-h-full flex justify-center items-center px-4 sm:px-6 pb-10 ${
            isMobile ? "pt-6" : "py-14"
          }`}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
