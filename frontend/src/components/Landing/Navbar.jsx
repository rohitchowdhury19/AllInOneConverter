import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FileText,
  Menu,
  X,
  Sun,
  Moon,
  ArrowUpRight,
} from "lucide-react";
import { useTheme } from "../../context/theme-context";

const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const location = useLocation();
  const isHome = location.pathname === "/";

  const navItems = [
    { name: "Home", link: isHome ? "#home" : "/" },
    { name: "Features", link: isHome ? "#feature" : "/#feature" },
    { name: "Tools", link: isHome ? "#tools" : "/#tools" },
    { name: "Privacy", link: isHome ? "#privacy" : "/#privacy" },
  ];

  const handleNavClick = (itemName) => {
    setActiveSection(itemName.toLowerCase());
    setIsMenuOpen(false);
  };

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl">
      <div className="h-[68px] px-5 sm:px-6 flex items-center justify-between rounded-2xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8]/88 dark:bg-[#191816]/88 backdrop-blur-xl shadow-[0_8px_30px_rgba(24,24,27,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-700 dark:bg-emerald-600 text-white shadow-xs group-hover:bg-emerald-800 dark:group-hover:bg-emerald-500 transition-colors">
            <FileText className="w-4.5 h-4.5" />
          </div>

          <div className="leading-tight">
            <span className="font-display font-semibold text-lg tracking-tight text-zinc-900 dark:text-[#F4F1EA] block">
              AllInOneConverter
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400 block">
              Editorial File Studio
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-1.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27]">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.link}
                onClick={() => handleNavClick(item.name)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === item.name.toLowerCase()
                    ? "bg-white dark:bg-[#141312] text-zinc-900 dark:text-[#F4F1EA] shadow-xs border border-[#E4DFD6] dark:border-[#34312D]"
                    : "text-stone-600 dark:text-stone-400 hover:text-zinc-900 dark:hover:text-[#F4F1EA]"
                }`}
              >
                {item.name}
              </a>
            ))}
          </div>

          <a
            href={isHome ? "#tools" : "/#tools"}
            className="ml-2 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold shadow-xs transition-all cursor-pointer"
          >
            Open Toolkit
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="ml-1.5 w-10 h-10 flex items-center justify-center rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-700 dark:text-stone-300 hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4.5 h-4.5 text-amber-400" />
            ) : (
              <Moon className="w-4.5 h-4.5 text-stone-700" />
            )}
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4.5 h-4.5 text-amber-400" />
            ) : (
              <Moon className="w-4.5 h-4.5 text-stone-700" />
            )}
          </button>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Menu"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-zinc-900 dark:text-[#F4F1EA] cursor-pointer"
          >
            {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden mt-2.5 rounded-2xl bg-[#FCFBF8]/95 dark:bg-[#191816]/95 backdrop-blur-xl border border-[#E4DFD6] dark:border-[#2C2A27] shadow-xl overflow-hidden">
          <div className="p-3 flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.link}
                onClick={() => handleNavClick(item.name)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  activeSection === item.name.toLowerCase()
                    ? "bg-emerald-700 text-white"
                    : "text-stone-700 dark:text-stone-300 hover:bg-[#F2EFE8] dark:hover:bg-[#22201D]"
                }`}
              >
                {item.name}
              </a>
            ))}

            <a
              href={isHome ? "#tools" : "/#tools"}
              onClick={() => setIsMenuOpen(false)}
              className="mt-1.5 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-700 dark:bg-emerald-600 text-white text-sm font-semibold"
            >
              Open Toolkit
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
