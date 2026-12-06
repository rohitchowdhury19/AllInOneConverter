import React from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Lock,
  Linkedin,
  Mail,
  Github,
  Heart,
  Shield,
  Globe,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 bg-[#FCFBF8] dark:bg-[#141312] border-t border-[#E4DFD6] dark:border-[#2C2A27]">
      <div className="max-w-7xl mx-auto px-6 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3 group w-fit">
              <div className="w-9 h-9 rounded-xl bg-emerald-700 dark:bg-emerald-600 text-white flex items-center justify-center">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <span className="font-display text-xl font-semibold text-zinc-900 dark:text-[#F4F1EA]">
                AllInOneConverter
              </span>
            </Link>

            <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed max-w-sm">
              All-in-one studio for PDF, image, and document transformations.
              Fast, private, local-first, and free to use.
            </p>

            <div className="flex gap-2.5 pt-1">
              <a
                href="https://www.linkedin.com/in/rohit-chowdhury-7a965a191/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="p-2.5 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-300 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <a
                href="mailto:rohita3648@gmail.com"
                aria-label="Email"
                className="p-2.5 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-300 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>

              <a
                href="https://github.com/rohitchowdhury19"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="p-2.5 rounded-xl bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-300 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-stone-500 dark:text-stone-400 mb-4">
              Quick Links
            </h3>

            <ul className="space-y-2.5">
              <li>
                <Link
                  to="/"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <a
                  href="/#tools"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  Toolkit Index
                </a>
              </li>
              <li>
                <a
                  href="/#feature"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  Features
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-stone-500 dark:text-stone-400 mb-4">
              Legal & Compliance
            </h3>

            <ul className="space-y-2.5">
              <li>
                <Link
                  to="/privacy"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/cookies"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/gdpr"
                  className="text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 text-sm transition-colors"
                >
                  GDPR Compliance
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-7 border-t border-[#E4DFD6] dark:border-[#2C2A27]">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-stone-500 dark:text-stone-400">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                Zero Storage
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Local-First
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
                100% Free
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              <span>© {currentYear} AllInOneConverter</span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center gap-1">
                Made with <Heart className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                for the dev community
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
