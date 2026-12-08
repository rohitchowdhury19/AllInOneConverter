import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { X, ChevronLeft, ChevronRight, Search } from "lucide-react";
import Logo from "../Logo";
import tools from "../../data/toolsData";

const Sidebar = ({ activeTab, isMobileMenuOpen, isMobile, onClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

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

    return toolName.includes(query) || toolDescription.includes(query);
  });

  const menuItems = filteredTools.map((t) => ({
    id: t.id,
    label: t.name,
    icon: t.icon,
    description: t.description,
    category: t.category || "Utilities",
  }));

  const groupedTools = menuItems.reduce((acc, tool) => {
    if (!acc[tool.category]) {
      acc[tool.category] = [];
    }
    acc[tool.category].push(tool);
    return acc;
  }, {});

  const categoryOrder = [
    "PDF Tools",
    "Image Tools",
    "AI Tools",
    "Conversion Tools",
    "Utilities",
  ];

  const visibleCategories = categoryOrder.filter(
    (category) => groupedTools[category]
  );

  const handleNavigation = (id) => {
    navigate(`/${id}`);
    if (isMobile) onClose();
  };

  return (
    <>
      {isMobile && isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[9998]"
          onClick={onClose}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        className={`
          ${isMobile ? "fixed" : "sticky"}
          top-0 left-0 h-screen bg-[#FCFBF8] dark:bg-[#171614]
          text-zinc-900 dark:text-[#F4F1EA] transition-all duration-300 ease-in-out z-[10000]
          ${isMobile && !isMobileMenuOpen ? "-translate-x-full" : "translate-x-0"}
          ${!isMobile && isCollapsed ? "w-[74px]" : "w-76"}
          flex flex-col border-r border-[#E4DFD6] dark:border-[#2C2A27]
        `}
      >
        {/* Header */}
        <div className="px-4 py-4 border-b border-[#E4DFD6] dark:border-[#2C2A27]">
          <div
            className={`flex items-center ${
              isCollapsed && !isMobile ? "flex-col gap-2" : "justify-between"
            }`}
          >
            {(!isCollapsed || isMobile) ? (
              <Link
                to="/"
                className="flex items-center gap-2.5 hover:opacity-85 transition-opacity"
              >
                <Logo className="w-8 h-8 shrink-0" />
                <div className="leading-tight">
                  <span className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-[#F4F1EA] block">
                    ConvertHub
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400 block">
                    Studio Index
                  </span>
                </div>
              </Link>
            ) : (
              <Link
                to="/"
                className="mx-auto block hover:opacity-85 transition-opacity"
                title="ConvertHub"
              >
                <Logo className="w-8 h-8" />
              </Link>
            )}
            <button
              onClick={isMobile ? onClose : toggleSidebar}
              aria-label={
                isMobile
                  ? "Close sidebar"
                  : isCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              className={`p-1.5 rounded-lg border border-transparent hover:border-[#E4DFD6] dark:hover:border-[#2C2A27] hover:bg-[#F2EFE8] dark:hover:bg-[#22201D] text-stone-600 dark:text-stone-300 transition-colors cursor-pointer ${
                isCollapsed && !isMobile ? "mx-auto" : ""
              }`}
            >
              {isMobile ? (
                <X className="w-4.5 h-4.5" />
              ) : isCollapsed ? (
                <ChevronRight className="w-4.5 h-4.5" />
              ) : (
                <ChevronLeft className="w-4.5 h-4.5" />
              )}
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {!isCollapsed && (
            <div className="mb-5 relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Find a tool..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#F7F5F0] dark:bg-[#111110] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-[#F4F1EA] placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 transition-colors"
              />
            </div>
          )}

          {visibleCategories.length > 0 ? (
            visibleCategories.map((category) => {
              const items = groupedTools[category];

              return (
                <div key={category} className="mb-5">
                  {!isCollapsed && (
                    <h3 className="px-2.5 mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 dark:text-stone-500">
                      {category}
                    </h3>
                  )}

                  <ul className="space-y-1">
                    {items.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            onClick={() => handleNavigation(item.id)}
                            className={`w-full flex ${
                              isCollapsed ? "justify-center px-2 py-2.5" : "items-start gap-2.5 px-2.5 py-2"
                            } rounded-xl transition-all duration-150 cursor-pointer text-left ${
                              isActive
                                ? "bg-emerald-700 dark:bg-emerald-600 text-white shadow-xs"
                                : "hover:bg-[#F2EFE8] dark:hover:bg-[#22201D] text-stone-700 dark:text-stone-300"
                            }`}
                            title={isCollapsed ? item.label : ""}
                          >
                            <span
                              className={`shrink-0 mt-0.5 ${
                                isActive
                                  ? "text-white"
                                  : "text-stone-400 dark:text-stone-500"
                              }`}
                            >
                              {typeof item.icon === "function" ? (
                                <item.icon className="w-4 h-4" />
                              ) : React.isValidElement(item.icon) ? (
                                React.cloneElement(item.icon, {
                                  className: "w-4 h-4",
                                })
                              ) : null}
                            </span>

                            {!isCollapsed && (
                              <div className="flex-1 min-w-0">
                                <div
                                  className={`font-semibold text-xs sm:text-[13px] truncate ${
                                    isActive
                                      ? "text-white"
                                      : "text-zinc-900 dark:text-[#F4F1EA]"
                                  }`}
                                >
                                  {item.label}
                                </div>
                                <div
                                  className={`text-[11px] truncate mt-0.5 ${
                                    isActive
                                      ? "text-emerald-100"
                                      : "text-stone-500 dark:text-stone-400"
                                  }`}
                                >
                                  {item.description}
                                </div>
                              </div>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          ) : (
            <div className="text-center text-stone-500 dark:text-stone-400 py-8 text-xs font-mono">
              No tools match &ldquo;{searchQuery}&rdquo;
            </div>
          )}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
