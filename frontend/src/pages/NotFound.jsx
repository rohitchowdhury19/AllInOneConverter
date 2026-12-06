import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center font-sans">
      <span className="font-mono text-xs uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400 mb-3">
        Error 404
      </span>
      <h1 className="font-display text-7xl sm:text-8xl font-semibold text-zinc-900 dark:text-[#F4F1EA] m-0 leading-none">
        404
      </h1>
      <h2 className="font-display text-2xl sm:text-3xl font-medium text-stone-700 dark:text-stone-300 mt-4 mb-2">
        Page Not Found
      </h2>
      <p className="text-sm sm:text-base text-stone-500 dark:text-stone-400 mb-8 max-w-md">
        The workspace or utility you requested doesn&apos;t exist, has moved, or is unavailable.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-xl font-semibold text-sm shadow-xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Studio
      </Link>
    </div>
  );
};

export default NotFound;
