import React, { useRef, useEffect } from "react";
import { CURRENCIES, formatPrice, getInitials } from "../../constants/commerceConstants.js";

export default function TopNavbar({
  user,
  currency,
  onCurrencyChange,
  activeView,
  onSelectView,
  searchQuery,
  onSearchChange,
  cartSummary,
  ordersCount,
  isBackendLive,
  latencyMs,
  onOpenCart,
}) {
  const searchRef = useRef(null);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const mobileFirstName = user?.name ? user.name.trim().split(" ")[0] : "";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex flex-col">
      {/* TIER 1: Obsidian Utility Bar (Mobile & Desktop Responsive) */}
      <div className="h-10 bg-primary-container text-on-primary-container px-2.5 sm:px-6 flex items-center justify-between gap-2 text-body-sm">
        {/* Left: Compact Atlas Telemetry Pill */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full bg-tertiary-container shrink-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isBackendLive ? "bg-tertiary-fixed" : "bg-error"
                }`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isBackendLive ? "bg-on-tertiary-container" : "bg-error"
                }`}
              ></span>
            </span>
            <span className="font-label-mono text-[10px] text-on-tertiary-container uppercase tracking-wider whitespace-nowrap">
              {isBackendLive ? (
                <>
                  <span className="sm:hidden">Atlas • {latencyMs}ms</span>
                  <span className="hidden sm:inline">
                    Atlas Cluster: Live • {latencyMs}ms
                  </span>
                </>
              ) : (
                "Offline Cache"
              )}
            </span>
          </div>
          <span className="hidden lg:inline text-outline">|</span>
          <span className="hidden lg:inline-block font-body-sm text-surface-container-high truncate">
            {isAdmin
              ? "RBAC Security: Verified Admin Session"
              : "Free Express Shipping on orders over $150"}
          </span>
        </div>

        {/* Right: View Switcher + Currency Selector */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isAdmin ? (
            <div className="flex items-center bg-inverse-surface p-0.5 rounded-full font-label-mono text-[10px]">
              <button
                type="button"
                onClick={() => onSelectView("storefront")}
                className={`px-2 sm:px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap ${
                  activeView === "storefront"
                    ? "bg-surface-container-lowest text-primary font-semibold shadow-sm"
                    : "text-outline hover:text-white"
                }`}
              >
                <span className="sm:hidden">👁️ Store</span>
                <span className="hidden sm:inline">👁️ Storefront Preview</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectView("admin")}
                className={`px-2 sm:px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap ${
                  activeView === "admin"
                    ? "bg-secondary-container text-white font-semibold shadow-sm"
                    : "text-outline hover:text-white"
                }`}
              >
                <span className="sm:hidden">⚡ Studio</span>
                <span className="hidden sm:inline">⚡ Admin Studio</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onSelectView("storefront")}
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label-mono text-[10px] font-medium transition-colors whitespace-nowrap ${
                activeView === "storefront"
                  ? "bg-surface-container-lowest text-primary shadow-xs"
                  : "bg-inverse-surface text-surface-container-high hover:text-white"
              }`}
            >
              <span className="sm:hidden">🛍️ Storefront</span>
              <span className="hidden sm:inline">🛍️ Storefront View</span>
            </button>
          )}

          <span className="text-outline hidden sm:inline">|</span>

          <div className="relative flex items-center shrink-0">
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-transparent text-surface-container-high hover:text-white font-label-mono text-[11px] sm:text-label-mono cursor-pointer focus:outline-none appearance-none pr-3.5"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code} className="bg-primary-container text-white">
                  {c.label}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-outline pointer-events-none absolute right-0 text-[13px]">
              expand_more
            </span>
          </div>
        </div>
      </div>

      {/* TIER 2: Glassmorphic Storefront Megabar */}
      <div className="h-16 sm:h-20 bg-surface-container-lowest/95 backdrop-blur-md px-2.5 sm:px-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-surface-container flex items-center justify-between gap-2">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onSelectView(isAdmin ? "admin" : "storefront")}
            className="flex items-center gap-2 text-left shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-headline-sm font-bold shrink-0">
              A
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-headline-md text-lg sm:text-headline-md font-bold tracking-tight text-primary">
                AURA<span className="text-secondary-container">.</span>
              </span>
              <span className="hidden md:inline-block bg-secondary-fixed text-on-secondary-fixed-variant font-label-mono text-[10px] px-2 py-0.5 rounded-full uppercase">
                {isAdmin ? "Studio Admin" : "by Auspify"}
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-5 ml-2">
            <button
              type="button"
              onClick={() => onSelectView("storefront")}
              className={`text-body-md transition-colors ${
                activeView === "storefront"
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              {isAdmin ? "Storefront Preview" : "Storefront"}
            </button>

            {user && !isAdmin && (
              <button
                type="button"
                onClick={() => onSelectView("orders")}
                className={`text-body-md transition-colors ${
                  activeView === "orders"
                    ? "text-primary font-semibold"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                My Orders
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => onSelectView("admin")}
                className={`text-body-md transition-colors ${
                  activeView === "admin"
                    ? "text-secondary-container font-semibold"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                Admin Studio Console
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={() => onSelectView("settings")}
                className={`text-body-md transition-colors ${
                  activeView === "settings"
                    ? "text-primary font-semibold"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                Account Settings
              </button>
            )}
          </nav>
        </div>

        {/* Center Search Input (Desktop) */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="w-full bg-surface-container-low focus-within:bg-white focus-within:ring-1 focus-within:ring-primary rounded-full py-2 px-4 flex items-center gap-2.5 text-on-surface-variant shadow-inner transition-all">
            <span className="material-symbols-outlined text-outline text-[20px]">search</span>
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeView !== "storefront") onSelectView("storefront");
              }}
              placeholder="Search headphones, keyboards, monitors, or SKU..."
              className="bg-transparent w-full text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="text-outline hover:text-primary flex items-center"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            ) : (
              <kbd
                onClick={() => searchRef.current?.focus()}
                className="cursor-pointer font-label-mono text-[10px] bg-surface-container-high text-on-surface-variant px-1.5 py-0.5 rounded shadow-xs shrink-0"
              >
                Ctrl+K
              </kbd>
            )}
          </div>
        </div>

        {/* Right Actions: User Pill / Sign In + Shopping Bag */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {user && !isAdmin && (
            <button
              type="button"
              onClick={() => onSelectView("orders")}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors ${
                activeView === "orders"
                  ? "bg-primary text-white"
                  : "bg-surface-container-low text-on-surface hover:bg-surface-container-high"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">package_2</span>
              <span className="text-body-sm font-medium">My Orders</span>
              <span className="bg-secondary-container text-white font-label-mono text-[10px] px-1.5 py-0.2 rounded-full">
                {ordersCount}
              </span>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={() => onSelectView("settings")}
              title="Open Account Profile & Settings"
              className={`flex items-center gap-1.5 sm:gap-2 pl-1 pr-2.5 sm:pl-1.5 sm:pr-3 py-1 rounded-full border transition-colors shrink-0 ${
                activeView === "settings"
                  ? "bg-primary text-white border-primary"
                  : "bg-surface-container-low hover:bg-surface-container-high border-outline-variant/30 text-on-surface"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-label-mono text-[11px] font-bold shrink-0 ${
                  isAdmin ? "bg-secondary-container text-white" : "bg-primary text-white"
                }`}
              >
                {getInitials(user.name)}
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[11px] sm:text-body-sm font-semibold leading-tight max-w-[76px] sm:max-w-[115px] truncate">
                  <span className="sm:hidden">{mobileFirstName}</span>
                  <span className="hidden sm:inline">{user.name}</span>
                </span>
                <span className="font-label-mono text-[8px] sm:text-[9px] opacity-75 uppercase leading-tight">
                  {isAdmin ? "Admin" : "Customer"}
                </span>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onSelectView(activeView === "auth" ? "storefront" : "auth")
              }
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-body-sm font-medium transition-colors shrink-0 ${
                activeView === "auth"
                  ? "bg-secondary-container text-white shadow-xs"
                  : "bg-surface-container-low hover:bg-surface-container-high text-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[16px] sm:text-[17px]">
                {activeView === "auth" ? "storefront" : "person"}
              </span>
              <span>{activeView === "auth" ? "Browse Shop" : "Sign In"}</span>
            </button>
          )}

          {/* Shopping Bag for Customers/Guests; Studio Pill for Admin */}
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onSelectView("admin")}
              className="bg-secondary-container text-white hover:bg-secondary px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-full flex items-center gap-1.5 shadow-sm transition-all active:scale-[0.98] shrink-0"
            >
              <span className="material-symbols-outlined text-[17px]">
                admin_panel_settings
              </span>
              <span className="text-xs sm:text-body-sm font-semibold">
                <span className="sm:hidden">Studio ({ordersCount})</span>
                <span className="hidden sm:inline">Admin Studio ({ordersCount} Orders)</span>
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCart}
              className="bg-primary text-white hover:bg-inverse-surface px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-full flex items-center gap-1.5 sm:gap-2 shadow-sm transition-all active:scale-[0.98] shrink-0"
            >
              <span className="material-symbols-outlined text-[17px]">shopping_bag</span>
              <span className="text-xs sm:text-body-sm font-medium">
                Bag ({cartSummary.itemCount})
              </span>
              <span className="hidden sm:inline font-price-md text-sm text-surface-bright pl-1">
                {formatPrice(cartSummary.subtotal, currency)}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}