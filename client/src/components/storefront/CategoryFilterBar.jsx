import React, { useState, useRef, useEffect } from "react";
import {
  STORE_CATEGORIES,
  PRICE_RANGES,
  SORT_OPTIONS,
} from "../../constants/commerceConstants.js";

export default function CategoryFilterBar({
  totalCount,
  filteredCount,
  categoryFilter,
  onCategoryChange,
  inStockOnly,
  onToggleInStock,
  priceFilter,
  onPriceChange,
  sortBy,
  onSortChange,
  activeFilterCount,
  onClearFilters,
}) {
  const [openMenu, setOpenMenu] = useState(null); // "price" | "sort" | null
  const menuContainerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const currentPriceLabel =
    PRICE_RANGES.find((r) => r.id === priceFilter)?.label || "All Prices";
  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.id === sortBy)?.label || "Featured";

  return (
    <section
      ref={menuContainerRef}
      className="w-full bg-surface-container-lowest rounded-2xl p-4 sm:p-5 shadow-xs border border-outline-variant/25 flex flex-col gap-4 animate-fade-up"
    >
      {/* ROW 1: Full-Width Scrollable Category Pills (Never clipped by filter dropdowns) */}
      <div className="flex items-center justify-between gap-4 border-b border-surface-container pb-3.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 w-full">
          {STORE_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`h-9 px-4 rounded-full font-body-sm text-body-sm font-medium shrink-0 inline-flex items-center gap-2 transition-all ${
                  active
                    ? "bg-primary text-on-primary shadow-sm"
                    : "bg-surface-container-low text-on-surface hover:bg-surface-container-high"
                }`}
              >
                {cat.emoji && <span className="text-sm">{cat.emoji}</span>}
                <span>{cat.label}</span>
                {cat.id === "ALL" && (
                  <span
                    className={`font-label-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}
                  >
                    {totalCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ROW 2: Unified Filter Controls & Results Telemetry */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Live Result Count */}
        <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
          <span className="w-2 h-2 rounded-full bg-on-tertiary-container"></span>
          <span>
            Showing{" "}
            <strong className="font-label-mono text-primary font-semibold">
              {filteredCount ?? totalCount}
            </strong>{" "}
            of{" "}
            <strong className="font-label-mono text-primary font-semibold">
              {totalCount}
            </strong>{" "}
            studio units
          </span>
        </div>

        {/* Right: Uniform Height (h-9) Filter Pills & Custom Popover Menus */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 1. In-Stock Toggle Pill */}
          <button
            type="button"
            onClick={onToggleInStock}
            className={`h-9 px-3.5 rounded-full font-body-sm text-body-sm font-medium inline-flex items-center gap-2 transition-all border ${
              inStockOnly
                ? "bg-tertiary-container text-white border-tertiary-container shadow-xs"
                : "bg-surface-container-low hover:bg-surface-container-high text-on-surface border-transparent"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                inStockOnly ? "bg-tertiary-fixed" : "bg-on-tertiary-container"
              }`}
            ></span>
            <span>In Stock Only</span>
          </button>

          {/* 2. Custom Price Range Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "price" ? null : "price"))}
              className={`h-9 px-3.5 rounded-full font-body-sm text-body-sm inline-flex items-center gap-2 transition-all border ${
                priceFilter !== "ALL"
                  ? "bg-primary text-white border-primary"
                  : "bg-surface-container-low hover:bg-surface-container-high text-on-surface border-transparent"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              <span className="font-medium">{currentPriceLabel}</span>
              <span className="material-symbols-outlined text-[16px] opacity-75">
                expand_more
              </span>
            </button>

            {openMenu === "price" && (
              <div className="animate-pop-in absolute left-0 sm:left-auto sm:right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-outline-variant/40 py-1.5 z-50">
                {PRICE_RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      onPriceChange(r.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-body-sm flex items-center justify-between hover:bg-surface-container-low ${
                      priceFilter === r.id ? "font-semibold text-secondary-container" : "text-primary"
                    }`}
                  >
                    <span>{r.label}</span>
                    {priceFilter === r.id && (
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. Custom Sort By Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "sort" ? null : "sort"))}
              className="h-9 px-3.5 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface font-body-sm text-body-sm inline-flex items-center gap-1.5 transition-all"
            >
              <span className="text-outline">Sort:</span>
              <span className="font-semibold text-primary">{currentSortLabel}</span>
              <span className="material-symbols-outlined text-[16px] text-outline">
                expand_more
              </span>
            </button>

            {openMenu === "sort" && (
              <div className="animate-pop-in absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-outline-variant/40 py-1.5 z-50">
                {SORT_OPTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSortChange(s.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-body-sm flex items-center justify-between hover:bg-surface-container-low ${
                      sortBy === s.id ? "font-semibold text-secondary-container" : "text-primary"
                    }`}
                  >
                    <span>{s.label}</span>
                    {sortBy === s.id && (
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Active Filter Reset Button */}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="h-9 px-3.5 rounded-full bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary-container hover:text-white font-label-mono text-label-mono font-semibold inline-flex items-center gap-1.5 transition-all shadow-xs"
            >
              <span className="material-symbols-outlined text-[15px]">filter_alt_off</span>
              <span>Clear Filters ({activeFilterCount})</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}