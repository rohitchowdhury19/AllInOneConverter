import React, { useState } from "react";
import ToolCard from "./ToolCard";
import tools from "../../data/toolsData";
import { Search, X } from "lucide-react";

const CATEGORIES = [
  "All",
  "PDF Tools",
  "Image Tools",
  "Conversion Tools",
  "AI Tools",
  "Utilities",
];

const ToolsGrid = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredTools = tools.filter((tool) => {
    const query = searchQuery
      .toLowerCase()
      .trim()
      .replace(/[-_\s]+/g, "");

    const toolName = tool.name
      .toLowerCase()
      .replace(/[-_\s]+/g, "");

    const toolDescription = tool.description
      .toLowerCase()
      .replace(/[-_\s]+/g, "");

    const matchesCategory =
      activeCategory === "All" || tool.category === activeCategory;

    const matchesSearch =
      toolName.includes(query) || toolDescription.includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <section id="tools" className="relative max-w-7xl mx-auto px-6 py-24">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-8 border-b border-[#E4DFD6] dark:border-[#2C2A27]">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400 font-semibold">
            02 / Toolkit Index ({filteredTools.length})
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-[#F4F1EA] mt-2">
            Every utility,{" "}
            <span className="italic font-medium text-emerald-700 dark:text-emerald-400">
              one desk.
            </span>
          </h2>
          <p className="mt-3 text-base text-stone-600 dark:text-stone-400 max-w-xl">
            Select a tool to launch its dedicated studio workspace.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full lg:w-96 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
          <input
            type="text"
            placeholder="Filter by format, action, or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-3 rounded-xl border border-[#DED8CE] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] text-sm text-zinc-900 dark:text-[#F4F1EA] placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-600/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-zinc-900 dark:hover:text-stone-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-10">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeCategory === category
                ? "bg-emerald-700 dark:bg-emerald-600 text-white shadow-xs"
                : "bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-400 hover:border-stone-400 dark:hover:border-stone-600 hover:text-zinc-900 dark:hover:text-[#F4F1EA]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Tools Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredTools.map((tool, idx) => (
            <ToolCard key={tool.id} tool={tool} index={idx} />
          ))}
        </div>
      ) : (
        <div className="max-w-lg mx-auto text-center rounded-2xl border border-dashed border-[#D6CFC3] dark:border-[#34312D] p-12 bg-[#FCFBF8] dark:bg-[#191816]">
          <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mb-2">
            No matching tools found
          </h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
            Try clearing your search term or switching back to all categories.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
            }}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
};

export default ToolsGrid;
