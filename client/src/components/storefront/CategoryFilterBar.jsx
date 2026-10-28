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
  const [alignRight, setAlignRight] = useState(false);
  const menuContainerRef = useRef(null);
  const priceBtnRef = useRef(null);
  const sortBtnRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const toggleMenu = (menuName, btnRef) => {
    if (openMenu === menuName) {
      setOpenMenu(null);
      return;
    }
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      // If opening to the right would overflow the phone screen, anchor to right-0; otherwise anchor to left-0
      setAlignRight(rect.left + 215 > window.innerWidth - 12);
    }
    setOpenMenu(menuName);
  };

  const currentPriceLabel =
    PRICE_RANGES.find((r) => r.id === priceFilter)?.label || "All Prices";
  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.id === sortBy)?.label || "Featured";

  return (
    <section
      ref={menuContainerRef}
      className={`w-full bg-surface-container-lowest rounded-2xl p-4 sm:p-5 shadow-xs border border-outline-variant/25 flex flex-col gap-4 relative ${
        openMenu ? "z-30" : "z-10"
      }`}
    >
      {/* ROW 1: Scrollable Category Pills */}
      <div className="flex items-center justify-between gap-4 border-b border-surface-container pb-3.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 w-full">
          {STORE_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`h-9 px-4 rounded-full font-body-sm text-body-sm font-medium shrink-0 inline-flex items-center gap-2 transition-all whitespace-nowrap ${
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

      {/* ROW 2: Filter Controls & Results Telemetry */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
          <span className="w-2 h-2 rounded-full bg-on-tertiary-container shrink-0"></span>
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

        <div className="flex flex-wrap items-center gap-2">
          {/* 1. In-Stock Toggle Pill */}
          <button
            type="button"
            onClick={onToggleInStock}
            className={`h-9 px-3.5 rounded-full font-body-sm text-body-sm font-medium inline-flex items-center gap-2 transition-all border whitespace-nowrap ${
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

          {/* 2. Price Range Popover (Floats above product cards & never clips off screen) */}
          <div className="relative">
            <button
              ref={priceBtnRef}
              type="button"
              onClick={() => toggleMenu("price", priceBtnRef)}
              className={`h-9 px-3.5 rounded-full font-body-sm text-body-sm inline-flex items-center gap-2 transition-all border whitespace-nowrap ${
                priceFilter !== "ALL"
                  ? "bg-primary text-white border-primary"
                  : "bg-surface-container-low hover:bg-surface-container-high text-on-surface border-transparent"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              <span className="font-medium">{currentPriceLabel}</span>
              <span
                className={`material-symbols-outlined text-[16px] opacity-75 transition-transform ${
                  openMenu === "price" ? "rotate-180" : ""
                }`}
              >
                expand_more
              </span>
            </button>

            {openMenu === "price" && (
              <div
                className={`animate-pop-in absolute ${
                  alignRight ? "right-0" : "left-0"
                } mt-2 w-48 max-w-[88vw] bg-white rounded-2xl shadow-[0_18px_40px_rgba(15,23,42,0.18)] border border-outline-variant/40 py-1.5 z-[80] divide-y divide-surface-container`}
              >
                {PRICE_RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      onPriceChange(r.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left text-body-sm flex items-center justify-between hover:bg-surface-container-low ${
                      priceFilter === r.id
                        ? "font-semibold text-secondary-container bg-secondary-fixed/25"
                        : "text-primary"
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

          {/* 3. Sort By Popover (Floats above product cards & never clips off left edge) */}
          <div className="relative">
            <button
              ref={sortBtnRef}
              type="button"
              onClick={() => toggleMenu("sort", sortBtnRef)}
              className="h-9 px-3.5 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface font-body-sm text-body-sm inline-flex items-center gap-1.5 transition-all whitespace-nowrap"
            >
              <span className="text-outline">Sort:</span>
              <span className="font-semibold text-primary">{currentSortLabel}</span>
              <span
                className={`material-symbols-outlined text-[16px] text-outline transition-transform ${
                  openMenu === "sort" ? "rotate-180" : ""
                }`}
              >
                expand_more
              </span>
            </button>

            {openMenu === "sort" && (
              <div
                className={`animate-pop-in absolute ${
                  alignRight ? "right-0" : "left-0"
                } mt-2 w-52 max-w-[88vw] bg-white rounded-2xl shadow-[0_18px_40px_rgba(15,23,42,0.18)] border border-outline-variant/40 py-1.5 z-[80] divide-y divide-surface-container`}
              >
                {SORT_OPTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSortChange(s.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left text-body-sm flex items-center justify-between hover:bg-surface-container-low ${
                      sortBy === s.id
                        ? "font-semibold text-secondary-container bg-secondary-fixed/25"
                        : "text-primary"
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
              className="h-9 px-3.5 rounded-full bg-secondary-fixed text-on-secondary-fixed hover:bg-secondary-container hover:text-white font-label-mono text-label-mono font-semibold inline-flex items-center gap-1.5 transition-all shadow-xs whitespace-nowrap"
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