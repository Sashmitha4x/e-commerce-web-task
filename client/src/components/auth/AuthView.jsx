import React, { useState } from "react";
import { CURRENCIES } from "../../constants/commerceConstants.js";

export default function AuthView({
  isBackendLive,
  latencyMs,
  onAuthenticate,
  onContinueAsGuest,
}) {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCountry, setPostalCountry] = useState("");
  const [password, setPassword] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onAuthenticate(mode, {
      name,
      email,
      phone,
      streetAddress,
      city,
      postalCountry,
      password,
      currency,
    });
    setSubmitting(false);
  };

  const handleFillAdminCredentials = () => {
    setMode("signin");
    setEmail("admin@auspify.com");
    setPassword("Admin@2026!");
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 animate-fade-up">
      <section className="rounded-3xl bg-surface-container-lowest shadow-sm border border-outline-variant/25 overflow-hidden">
        <div className="flex flex-col-reverse lg:flex-row">
          {/* Left Editorial Retail Showcase Panel (46%) */}
          <div className="w-full lg:w-[46%] bg-gradient-to-br from-secondary-fixed/30 via-surface-container-lowest to-surface-container-low p-5 sm:p-8 lg:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-r border-surface-container">
            <div>
              {/* Brand & Commerce OS Header (Single-Line Pills — Never Wrap Mid-Badge) */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6 sm:mb-8">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary-container shrink-0"></span>
                  <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-primary">
                    AURA<span className="text-secondary-container">.</span>
                  </span>
                  <span className="bg-secondary-fixed text-on-secondary-fixed-variant font-label-mono text-[10px] px-2.5 py-0.5 rounded-full uppercase whitespace-nowrap">
                    by Auspify
                  </span>
                </div>
                <span className="bg-primary text-on-primary font-label-mono text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed animate-ping shrink-0"></span>
                  COMMERCE OS V4.0
                </span>
              </div>

              {/* Headline & Subtext */}
              <div className="space-y-3 mb-6 sm:mb-8">
                <div className="inline-flex items-center gap-1.5 text-secondary-container font-label-mono text-label-mono tracking-widest uppercase">
                  <span>[ EDITION: 2026 STUDIO ]</span>
                </div>
                <h1 className="font-headline-lg text-2xl sm:text-headline-lg font-bold text-primary tracking-tight">
                  Curated Flagship Tech. Engineered for Modern Workspaces.
                </h1>
                <p className="font-body-md text-on-surface-variant leading-relaxed">
                  Synchronize industrial audio, modular mechanical keyboards, and tactile studio
                  essentials across mobile, desktop, and physical showroom inventory.
                </p>
              </div>

              {/* Hardware Visual Showcase Card */}
              <div className="relative rounded-2xl overflow-hidden bg-surface-container shadow-md group mb-6 sm:mb-8">
                <img
                  className="w-full h-52 sm:h-64 object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                  alt="Aura Flagship Studio Desk"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5JEQWbJ1kMtmRqzFSkp6wCDMMfSHpOTy5f4P1KtfXjQIOP13WlTdK5JUBx6mmvJ3i0knLGpsqIPmy6MQxfFG-pgqaSOjdPCWPwoioav2ihChGW54pd2vhlsJ7RK_6ZtKCSfSbgn9iBDn-ZgA4X8SWr9CNrey03EiR8g0vrWJxv98j-CH2xa5dX9cFtVx7RT3wSkQuunHgjo5PRP4CTr04-9DF7wwy8CQ2pW6UzikCrWUOeXrJ8tkz_w"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent"></div>
                <div className="absolute top-3 left-3 right-3">
                  <span className="bg-surface-container-lowest/90 backdrop-blur-md font-label-mono text-[10px] text-primary px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 shadow-sm max-w-full truncate">
                    <span className="w-2 h-2 rounded-full bg-secondary-container shrink-0"></span>
                    <span className="truncate">FLAGSHIP DROP // 097 • LIMITED TO 150 UNITS</span>
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-on-primary font-label-mono text-label-mono">
                  <span className="truncate">AP-AUDIO-MK4 • STUDIO MONITOR PAIR</span>
                  <span className="font-price-md text-surface-bright shrink-0">$640.00</span>
                </div>
              </div>

              {/* 3 Floating Retail Architecture & Trust Cards */}
              <div className="space-y-3">
                <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                        database
                      </span>
                      <span className="font-headline-sm text-[14px] leading-5 font-semibold text-primary">
                        Live MongoDB Atlas Inventory &amp; Cart Sync
                      </span>
                    </div>
                    <p className="font-body-sm text-on-surface-variant">
                      Realtime distributed catalog cluster &amp; stock locking.
                    </p>
                  </div>
                  <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label-mono text-[10px] whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed animate-pulse"></span>
                    {isBackendLive ? `${latencyMs}ms` : "Fallback"}
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                        shield_person
                      </span>
                      <span className="font-headline-sm text-[14px] leading-5 font-semibold text-primary">
                        Strict Role-Based Access Control (RBAC)
                      </span>
                    </div>
                    <p className="font-body-sm text-on-surface-variant">
                      Cryptographic claim validation &amp; isolated scopes.
                    </p>
                  </div>
                  <span className="shrink-0 bg-surface-container text-on-surface font-label-mono text-[10px] px-2.5 py-1 rounded-full whitespace-nowrap">
                    CUSTOMER &amp; ADMIN
                  </span>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                        payments
                      </span>
                      <span className="font-headline-sm text-[14px] leading-5 font-semibold text-primary">
                        Multi-Currency Checkout &amp; Instant PDF Receipts
                      </span>
                    </div>
                    <p className="font-body-sm text-on-surface-variant">
                      Global auto-conversion with tax calculation.
                    </p>
                  </div>
                  <span className="shrink-0 bg-primary-fixed text-on-primary-fixed font-label-mono text-[10px] px-2.5 py-1 rounded-full font-medium whitespace-nowrap">
                    USD • LKR • EUR • GBP
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-6 sm:pt-8 flex items-center justify-between text-outline font-label-mono text-[10px] sm:text-label-mono">
              <span>HARDWARE CONSOLE #01</span>
              <span>SYSTEM HEALTH: 99.98%</span>
            </div>
          </div>

          {/* Right Authentication Card (54%) */}
          <div className="w-full lg:w-[54%] p-5 sm:p-8 lg:p-12 flex flex-col justify-between bg-surface-container-lowest">
            <div>
              {/* Top Security Header (Single-line responsive) */}
              <div className="flex items-center justify-between gap-2 pb-5 mb-5 border-b border-surface-container">
                <div className="flex items-center gap-1.5 text-on-surface-variant font-label-mono text-[10px] sm:text-label-mono min-w-0">
                  <span className="material-symbols-outlined text-[15px] text-on-tertiary-container shrink-0">
                    lock
                  </span>
                  <span className="truncate">TLS 1.3 256-bit Encrypted Session</span>
                </div>
                <span className="bg-surface-container px-2 py-0.5 rounded text-on-surface-variant font-label-mono text-[10px] whitespace-nowrap shrink-0">
                  NODE ID: SIN-01
                </span>
              </div>

              {/* Segmented Switcher (Equal Height, Single-Line on Mobile & Desktop!) */}
              <div className="p-1 bg-surface-container-low rounded-xl grid grid-cols-2 gap-1 mb-6">
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className={`h-10 px-3 rounded-lg font-body-sm sm:font-body-md font-medium transition-all flex items-center justify-center whitespace-nowrap ${
                    mode === "signin"
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={`h-10 px-3 rounded-lg font-body-sm sm:font-body-md font-medium transition-all flex items-center justify-center whitespace-nowrap ${
                    mode === "register"
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <span className="sm:hidden">Create Account</span>
                  <span className="hidden sm:inline">Create Customer Account</span>
                </button>
              </div>

              {/* Header Titles */}
              <div className="space-y-1 mb-6">
                <h2 className="font-headline-lg text-2xl sm:text-headline-lg font-bold text-primary tracking-tight">
                  {mode === "signin"
                    ? "Welcome Back to Aura Storefront"
                    : "Register Verified Customer Account"}
                </h2>
                <p className="font-body-md text-on-surface-variant">
                  {mode === "signin"
                    ? "Sign in to place orders, track active shipments, and manage your account profile."
                    : "Create your personal profile for instant checkout, live package tracking, and digital invoices."}
                </p>
              </div>

              {/* Dynamic Security Notice for Registration */}
              {mode === "register" && (
                <div className="mb-6 p-3.5 bg-surface-container rounded-xl flex items-start gap-3 animate-fade-up">
                  <span className="material-symbols-outlined text-[18px] text-secondary-container shrink-0 mt-0.5">
                    verified_user
                  </span>
                  <p className="font-body-sm text-on-surface-variant">
                    <strong className="font-medium text-primary">
                      Customer Profile Security:
                    </strong>{" "}
                    Standard registration creates an authenticated Customer profile. Admin
                    privileges are strictly governed via backend authorization.
                  </p>
                </div>
              )}

              {/* Authentication Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-fade-up">
                    <div className="space-y-1.5">
                      <label className="font-label-mono text-label-mono text-primary uppercase font-medium">
                        Full Legal Name
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-3.5 text-outline text-[18px]">
                          badge
                        </span>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Full Name"
                          className="w-full bg-surface-container-low pl-10 pr-4 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-label-mono text-label-mono text-primary uppercase font-medium">
                        Telephone (Optional)
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-3.5 text-outline text-[18px]">
                          phone_iphone
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+94 71 234 5678"
                          className="w-full bg-surface-container-low pl-10 pr-4 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Email Field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-label-mono text-label-mono text-primary uppercase font-medium">
                      Email Identifier
                    </label>
                    <span className="font-label-mono text-[10px] text-on-tertiary-container bg-tertiary-container/15 px-1.5 py-0.5 rounded whitespace-nowrap">
                      JWT Encrypted
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3.5 text-outline text-[18px]">
                      alternate_email
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full bg-surface-container-low pl-10 pr-4 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <label className="font-label-mono text-label-mono text-primary uppercase font-medium block">
                    Access Passphrase
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3.5 text-outline text-[18px]">
                      key
                    </span>
                    <input
                      type={showPass ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full bg-surface-container-low pl-10 pr-10 py-2.5 rounded-xl font-price-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      className="absolute right-3.5 text-outline hover:text-primary transition-colors flex items-center"
                      title={showPass ? "Hide passphrase" : "Show passphrase"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showPass ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Registration Extra Fields */}
                {mode === "register" && (
                  <div className="space-y-4 pt-1 animate-fade-up">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="font-label-mono text-label-mono text-primary uppercase font-medium">
                          Preferred Catalog Currency
                        </label>
                        <span className="font-label-mono text-[10px] text-outline">
                          AUTO-FX LOCK
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {Object.values(CURRENCIES).map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => setCurrency(c.code)}
                            className={`py-2 rounded-lg font-label-mono text-label-mono font-medium transition-all ${
                              currency === c.code
                                ? "bg-primary text-on-primary shadow-sm"
                                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                            }`}
                          >
                            {c.symbol} {c.code}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-label-mono text-label-mono text-primary uppercase font-medium">
                        Default Delivery Street Address
                      </label>
                      <div className="flex items-center bg-surface-container-low rounded-xl px-3.5 py-2.5 text-on-surface shadow-inner">
                        <span className="material-symbols-outlined text-outline text-[18px] mr-2 shrink-0">
                          location_on
                        </span>
                        <input
                          type="text"
                          required
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder="e.g., No. 42, Barnes Place, Colombo 07"
                          className="w-full bg-transparent font-body-sm text-on-surface focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City / Province (e.g., Colombo)"
                        className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-sm text-on-surface focus:outline-none focus:bg-white shadow-inner"
                      />
                      <input
                        type="text"
                        value={postalCountry}
                        onChange={(e) => setPostalCountry(e.target.value)}
                        placeholder="Postal Code & Country (e.g., 00700 • LK)"
                        className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-sm text-on-surface focus:outline-none focus:bg-white shadow-inner"
                      />
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-inverse-surface text-on-primary font-body-md font-medium py-3.5 rounded-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Authenticating..."
                        : mode === "signin"
                        ? "Sign In to Aura Store"
                        : "Create Authenticated Account"}
                    </span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </form>

              {/* Guest Storefront Preview Divider */}
              <div className="relative my-6 flex items-center justify-center">
                <div className="w-full h-px bg-surface-container-high"></div>
                <span className="absolute bg-surface-container-lowest px-3 font-label-mono text-[10px] uppercase tracking-wider text-outline whitespace-nowrap">
                  OR EXPLORE STOREFRONT AS GUEST
                </span>
              </div>

              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full p-4 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all text-left flex items-center justify-between gap-3 group shadow-xs active:scale-[0.99]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 mb-1.5">
                    <span className="font-headline-sm text-[15px] font-semibold text-primary">
                      🛍️ Continue Guest Storefront Preview
                    </span>
                    <span className="bg-tertiary-container text-on-tertiary-container font-label-mono text-[10px] px-2.5 py-0.5 rounded-full font-medium whitespace-nowrap shrink-0">
                      Guest Mode
                    </span>
                  </div>
                  <p className="font-body-sm text-on-surface-variant leading-snug">
                    Browse all flagship products, test category &amp; price filters, and add items
                    to bag without logging in. Sign in is only required when placing an order.
                  </p>
                </div>
                <span className="material-symbols-outlined text-[20px] text-primary group-hover:translate-x-1 transition-transform shrink-0">
                  storefront
                </span>
              </button>

              {/* Verified Member Privileges Bento Grid */}
              {mode === "signin" && (
                <div className="mt-6 pt-6 border-t border-surface-container space-y-4 animate-fade-up">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-outline font-semibold">
                      Verified Client Privileges &amp; Telemetry
                    </span>
                    <span className="font-label-mono text-[10px] text-secondary-container font-semibold whitespace-nowrap shrink-0">
                      INCLUDED FREE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center text-secondary-container shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[18px]">
                          local_shipping
                        </span>
                      </div>
                      <div>
                        <span className="font-headline-sm text-body-sm font-semibold text-primary block">
                          Live DHL Waybill Radar
                        </span>
                        <span className="font-body-sm text-[11px] text-on-surface-variant">
                          4-stage real-time package tracking from Tokyo &amp; Zurich hubs.
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[18px]">
                          picture_as_pdf
                        </span>
                      </div>
                      <div>
                        <span className="font-headline-sm text-body-sm font-semibold text-primary block">
                          Instant PDF Tax Invoices
                        </span>
                        <span className="font-body-sm text-[11px] text-on-surface-variant">
                          Exportable PDF, Excel (.xls), and CSV procurement ledgers.
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center text-on-tertiary-container shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                      </div>
                      <div>
                        <span className="font-headline-sm text-body-sm font-semibold text-primary block">
                          24-Month Studio Care
                        </span>
                        <span className="font-body-sm text-[11px] text-on-surface-variant">
                          Serialized warranty protection on all flagship hardware.
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shadow-xs shrink-0">
                        <span className="material-symbols-outlined text-[18px]">
                          admin_panel_settings
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-headline-sm text-body-sm font-semibold text-primary truncate">
                            Admin Studio Access
                          </span>
                          <button
                            type="button"
                            onClick={handleFillAdminCredentials}
                            className="font-label-mono text-[10px] text-secondary-container hover:underline font-bold shrink-0 whitespace-nowrap"
                          >
                            Auto-Fill →
                          </button>
                        </div>
                        <span className="font-body-sm text-[11px] text-on-surface-variant block">
                          RBAC-protected inventory &amp; order fulfillment console.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-surface-container flex flex-col sm:flex-row items-center justify-between gap-2 text-outline font-label-mono text-[10px] sm:text-label-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>
                AURA ENCRYPTION KEY: RSA-4096
              </span>
              <span>Security Ledger v2.4</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}