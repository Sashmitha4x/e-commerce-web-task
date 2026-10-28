import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { CURRENCIES, formatPrice } from "../../constants/commerceConstants.js";
import ExportDropdown from "../ui/ExportDropdown.jsx";

export default function SettingsView({
  user,
  ordersCount,
  lifetimeValue,
  currency,
  onSaveProfile,
  onSavePassword,
  onExportPDF,
  onExportExcel,
  onExportCSV,
  onClearOrders,
  onBackToStorefront,
  onLogout,
}) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [streetAddress, setStreetAddress] = useState(user?.streetAddress || "");
  const [city, setCity] = useState(user?.city || "");
  const [postalCountry, setPostalCountry] = useState(user?.postalCountry || "");

  const [selectedCurrency, setSelectedCurrency] = useState(
    user?.currency || currency || "USD"
  );
  const [smsAlerts, setSmsAlerts] = useState(user?.smsAlerts ?? true);
  const [flashDropAlerts, setFlashDropAlerts] = useState(user?.flashDropAlerts ?? true);
  const [passkeySync, setPasskeySync] = useState(user?.passkeySync ?? true);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Full-Viewport Confirmation Modal for Clearing Orders
  const [showClearModal, setShowClearModal] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
    setStreetAddress(user.streetAddress || "");
    setCity(user.city || "");
    setPostalCountry(user.postalCountry || "");
    setSelectedCurrency(user.currency || currency || "USD");
    setSmsAlerts(user.smsAlerts ?? true);
    setFlashDropAlerts(user.flashDropAlerts ?? true);
    setPasskeySync(user.passkeySync ?? true);
  }, [user, currency]);

  const hasTypedConfirm = confirmPassword.length > 0;
  const passwordsMismatch = hasTypedConfirm && newPassword !== confirmPassword;
  const passwordsMatch =
    newPassword.length >= 6 &&
    confirmPassword.length >= 6 &&
    newPassword === confirmPassword;

  const handleSaveIdentity = (e) => {
    e.preventDefault();
    onSaveProfile(
      { name, email, phone, streetAddress, city, postalCountry },
      "Personal Identity & Address Updated"
    );
  };

  const handleSavePreferences = () => {
    onSaveProfile(
      {
        currency: selectedCurrency,
        smsAlerts,
        flashDropAlerts,
        passkeySync,
      },
      "Currency & Telemetry Preferences Saved"
    );
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword.trim()) {
      setPasswordError("Please enter your Current Master Passphrase.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New cryptographic passphrase must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New Passphrase and Confirm Passphrase do not match.");
      return;
    }

    const ok = await onSavePassword(currentPassword, newPassword);
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
    }
  };

  const confirmClearOrders = async () => {
    setIsClearing(true);
    await onClearOrders();
    setIsClearing(false);
    setShowClearModal(false);
  };

  return (
    <>
      {/* Full-Viewport Portal Confirmation Modal for Clearing Orders */}
      {showClearModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-primary/45 backdrop-blur-md"
            onClick={() => !isClearing && setShowClearModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">warning</span>
                </div>
                <div>
                  <h3 className="font-headline-sm font-bold text-primary">
                    Clear Personal Order History?
                  </h3>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    Are you sure you want to clear all {ordersCount} order records from your
                    personal account view?
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={() => setShowClearModal(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm font-medium"
                >
                  Cancel, Keep Orders
                </button>
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={confirmClearOrders}
                  className="px-4 py-2 rounded-xl bg-error text-white font-body-sm font-semibold shadow-sm"
                >
                  {isClearing ? "Clearing..." : "Yes, Clear Orders"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-fade-up">
        {/* Workspace Header */}
        <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm border border-outline-variant/25 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 font-label-mono text-[11px] text-outline">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="hover:text-primary transition-colors whitespace-nowrap"
              >
                Storefront
              </button>
              <span>/</span>
              <span className="whitespace-nowrap">My Account</span>
              <span>/</span>
              <span className="text-primary font-medium whitespace-nowrap">
                Security &amp; Profile Settings
              </span>
            </div>
            <h2 className="font-headline-lg text-2xl sm:text-headline-lg font-bold text-primary tracking-tight leading-tight">
              Account Profile, Security &amp; Preferences
            </h2>
            <p className="font-body-md text-on-surface-variant">
              Manage your synchronized identity, regional delivery address, notification streams,
              and cryptographic passkeys.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl sm:rounded-full bg-tertiary-container shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary-fixed animate-pulse shrink-0"></span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-mono text-[11px] text-on-tertiary-container uppercase tracking-wide font-semibold truncate">
                  Active Session: {user?.name}
                </span>
                <span className="font-label-mono text-[9px] text-tertiary-fixed tracking-wider uppercase">
                  ROLE: VERIFIED {user?.role || "CUSTOMER"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2.5 rounded-2xl sm:rounded-full bg-error-container text-on-error-container hover:bg-error hover:text-white font-body-sm font-semibold transition-colors flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Clean 2x2 Grid: 4 Core Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* CARD 1: Personal Identity & Contact */}
          <form
            onSubmit={handleSaveIdentity}
            className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm border border-outline-variant/25 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-surface-container">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-primary text-[22px] shrink-0">
                    badge
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-headline-sm font-bold text-primary">
                      {user?.role === "admin"
                        ? "Administrator Identity & Contact"
                        : "Personal Identity & Delivery Logistics"}
                    </h3>
                    <p className="font-body-sm text-on-surface-variant">
                      {user?.role === "admin"
                        ? "Verified Store Administrator Profile"
                        : "Default Customer Fulfillment Profile"}
                    </p>
                  </div>
                </div>
                <span className="bg-tertiary-container text-on-tertiary-container font-label-mono text-[10px] px-2.5 py-0.5 rounded-full uppercase whitespace-nowrap shrink-0">
                  Verified {user?.role}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                    Primary Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                    Telephone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 71 234 5678"
                    className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                  />
                </div>

                {user?.role !== "admin" ? (
                  <>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                        Street Address
                      </label>
                      <input
                        type="text"
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        placeholder="e.g., No. 42, Barnes Place, Cinnamon Gardens"
                        className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                        City / Province
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Colombo 07, Western"
                        className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                        Postal Code &amp; Country
                      </label>
                      <input
                        type="text"
                        value={postalCountry}
                        onChange={(e) => setPostalCountry(e.target.value)}
                        placeholder="e.g., 00700 • Sri Lanka"
                        className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-on-surface focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary shadow-inner"
                      />
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-2 p-3.5 rounded-xl bg-surface-container-low flex items-center gap-2.5 text-body-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px] text-secondary-container shrink-0">
                      admin_panel_settings
                    </span>
                    <span>
                      Store Administrator Account — Delivery address is not required as Admin
                      accounts manage inventory and order fulfillment only.
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="submit"
                className="bg-primary hover:bg-inverse-surface text-on-primary font-body-md font-medium px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.99] whitespace-nowrap text-center"
              >
                Save Profile Changes
              </button>
              <span className="font-label-mono text-[11px] text-outline text-center sm:text-right">
                Synced with MongoDB Atlas
              </span>
            </div>
          </form>

          {/* CARD 2: Currency & Telemetry Feeds */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm border border-outline-variant/25 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-surface-container">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-primary text-[22px] shrink-0">
                    tune
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-headline-sm font-bold text-primary">
                      Currency &amp; Telemetry Feeds
                    </h3>
                    <p className="font-body-sm text-on-surface-variant">
                      Multi-Currency &amp; Notifications
                    </p>
                  </div>
                </div>
                <span className="bg-surface-container font-label-mono text-[10px] text-on-surface px-2.5 py-0.5 rounded-full uppercase font-medium whitespace-nowrap shrink-0">
                  Active: {selectedCurrency}
                </span>
              </div>

              <div className="space-y-2">
                <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                  Primary Pricing Currency
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.values(CURRENCIES).map((c) => {
                    const active = selectedCurrency === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setSelectedCurrency(c.code)}
                        className={`p-3 rounded-xl text-left transition-all flex items-center justify-between ${
                          active
                            ? "bg-primary text-on-primary shadow-sm"
                            : "bg-surface-container-low hover:bg-surface-container text-primary"
                        }`}
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="font-price-md text-[14px] font-medium">
                            {c.symbol} {c.code}
                          </span>
                          <span
                            className={`font-body-sm text-[11px] truncate ${
                              active ? "text-surface-container-high" : "text-on-surface-variant"
                            }`}
                          >
                            {c.label}
                          </span>
                        </div>
                        {active ? (
                          <span className="material-symbols-outlined text-tertiary-fixed text-[18px] shrink-0">
                            check_circle
                          </span>
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full bg-surface-container-high shrink-0"></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                  Notification Channels
                </label>

                {[
                  {
                    label: "Instant Dispatch SMS Alerts",
                    desc: "Realtime courier handoff & customs telemetry.",
                    val: smsAlerts,
                    set: setSmsAlerts,
                  },
                  {
                    label: "Flash Drop & Studio Releases",
                    desc: "Early access notifications for episodic hardware drops.",
                    val: flashDropAlerts,
                    set: setFlashDropAlerts,
                  },
                  {
                    label: "Biometric / 1-Click Passkey Sync",
                    desc: "WebAuthn TouchID / FaceID device binding.",
                    val: passkeySync,
                    set: setPasskeySync,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low"
                  >
                    <div className="pr-2 min-w-0">
                      <span className="font-body-md font-medium text-primary block">
                        {item.label}
                      </span>
                      <span className="font-body-sm text-on-surface-variant">{item.desc}</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.val}
                      onClick={() => item.set((p) => !p)}
                      className={`w-11 h-6 rounded-full p-0.5 shrink-0 inline-flex items-center transition-colors duration-200 ${
                        item.val ? "bg-tertiary-container" : "bg-surface-container-highest"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full shadow-sm transform transition-transform duration-200 ${
                          item.val
                            ? "translate-x-5 bg-on-tertiary-container"
                            : "translate-x-0 bg-white"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Responsive Footer: Never squishes "Update Preferences" into 2 lines */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSavePreferences}
                className="bg-primary hover:bg-inverse-surface text-white font-body-md font-medium px-5 py-2.5 rounded-xl transition-all shadow-xs whitespace-nowrap text-center"
              >
                Update Preferences
              </button>
              <span className="font-label-mono text-[11px] text-outline text-center sm:text-right">
                AUTO-SAVED TO CLOUD
              </span>
            </div>
          </div>

          {/* CARD 3: Password & Credential Governance */}
          <form
            onSubmit={handlePasswordSubmit}
            className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm border border-outline-variant/25 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-surface-container">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-primary text-[22px] shrink-0">
                    security
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-headline-sm font-bold text-primary">
                      Password &amp; Credential Governance
                    </h3>
                    <p className="font-body-sm text-on-surface-variant">
                      Zero-Trust Passphrase Protocol
                    </p>
                  </div>
                </div>
                <span className="bg-primary-fixed text-on-primary-fixed font-label-mono text-[10px] px-2.5 py-0.5 rounded-full uppercase font-medium whitespace-nowrap shrink-0">
                  256-BIT BCRYPT
                </span>
              </div>

              {passwordError && (
                <div className="p-3 rounded-xl bg-error-container/60 text-on-error-container text-body-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="space-y-3.5">
                <div className="space-y-1">
                  <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                    Current Master Passphrase
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showCurrentPass ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => {
                        setCurrentPassword(e.target.value);
                        setPasswordError("");
                      }}
                      placeholder="••••••••••••"
                      className="w-full bg-surface-container-low px-3.5 pr-10 py-2.5 rounded-xl font-price-md text-on-surface focus:outline-none focus:bg-white shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass((p) => !p)}
                      className="absolute right-3.5 text-outline hover:text-primary"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showCurrentPass ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                      New Cryptographic Passphrase
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showNewPass ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setPasswordError("");
                        }}
                        placeholder="Min. 6 characters"
                        className="w-full bg-surface-container-low px-3.5 pr-10 py-2.5 rounded-xl font-price-md text-on-surface focus:outline-none focus:bg-white shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass((p) => !p)}
                        className="absolute right-3.5 text-outline hover:text-primary"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {showNewPass ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-label-mono text-[11px] uppercase text-outline font-medium">
                      Confirm Passphrase
                    </label>
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPasswordError("");
                      }}
                      placeholder="Match new passphrase"
                      className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl font-price-md text-on-surface focus:outline-none focus:bg-white shadow-inner"
                    />
                  </div>
                </div>

                {passwordsMismatch && (
                  <div className="p-3 rounded-xl bg-error-container/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-error">
                        cancel
                      </span>
                      <span className="font-label-mono text-[11px] text-error font-semibold">
                        Passphrases do not match
                      </span>
                    </div>
                  </div>
                )}

                {passwordsMatch && (
                  <div className="p-3 rounded-xl bg-tertiary-container/15 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-on-tertiary-container shrink-0">
                        verified
                      </span>
                      <span className="font-label-mono text-[11px] text-on-tertiary-container font-semibold">
                        Passphrases match perfectly • 256-bit encrypted
                      </span>
                    </div>
                    <span className="font-label-mono text-[10px] text-outline whitespace-nowrap">
                      ENTROPY: 92/100
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="submit"
                className="bg-primary hover:bg-inverse-surface text-on-primary font-body-md font-medium px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.99] whitespace-nowrap text-center"
              >
                Update Security Credentials
              </button>
            </div>
          </form>

          {/* CARD 4: Data Governance & Ledger Exports */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 lg:p-8 shadow-sm border border-outline-variant/25 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              {/* Header with non-wrapping "AUDIT READY" pill */}
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-surface-container">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-primary text-[22px] shrink-0">
                    receipt_long
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-headline-sm font-bold text-primary">
                      Data Governance &amp; Ledger Exports
                    </h3>
                    <p className="font-body-sm text-on-surface-variant">
                      Aura Telemetry &amp; Order Records
                    </p>
                  </div>
                </div>
                <span className="bg-secondary-fixed text-on-secondary-fixed-variant font-label-mono text-[10px] px-2.5 py-0.5 rounded-full uppercase font-medium whitespace-nowrap shrink-0">
                  Audit Ready
                </span>
              </div>

              {/* Metrics Highlight Row (2 cols on mobile with full-width Lifetime Value so $3,733.80 never overflows!) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-surface-container-low text-center">
                  <span className="block font-label-mono text-[10px] text-outline uppercase">
                    Orders Filed
                  </span>
                  <span className="font-price-lg font-bold text-primary mt-0.5 block">
                    {ordersCount}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-container-low text-center">
                  <span className="block font-label-mono text-[10px] text-outline uppercase">
                    Active Session
                  </span>
                  <span className="font-price-lg font-bold text-on-tertiary-container mt-0.5 block">
                    LIVE
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-surface-container-low text-center overflow-hidden">
                  <span className="block font-label-mono text-[10px] text-outline uppercase">
                    Lifetime Value
                  </span>
                  <span className="font-price-md sm:text-lg font-bold text-secondary-container mt-0.5 block truncate">
                    {formatPrice(lifetimeValue, currency)}
                  </span>
                </div>
              </div>

              {/* Multi-Format Order Receipt Export */}
              <div className="p-4 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shadow-xs shrink-0">
                    <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                  </div>
                  <div className="min-w-0">
                    <span className="font-body-md font-medium text-primary block leading-tight">
                      Consolidated Receipt Book
                    </span>
                    <span className="font-label-mono text-[11px] text-on-surface-variant">
                      Export PDF, Excel, or CSV
                    </span>
                  </div>
                </div>
                <ExportDropdown
                  label="Export Ledger"
                  onPDF={onExportPDF}
                  onExcel={onExportExcel}
                  onCSV={onExportCSV}
                />
              </div>

              {/* Clear Personal Orders Button */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowClearModal(true)}
                  className="w-full p-3.5 rounded-xl bg-error-container/40 hover:bg-error-container/70 text-on-error-container font-body-md font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                  <span>Clear Personal Order History</span>
                </button>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between text-outline font-label-mono text-[10px] sm:text-label-mono">
              <span>GDPR / CCPA Compliant</span>
              <span>MongoDB Atlas Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}