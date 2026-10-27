import React, { useState } from "react";
import { createPortal } from "react-dom";

export default function AuthGateModal({ isOpen, onClose, onAuthenticate }) {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onAuthenticate(mode, { name, email, phone, streetAddress, password });
    setLoading(false);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-primary/45 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface-container-lowest rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/40 animate-pop-in"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary-container"></span>
            <span className="font-headline-sm font-bold text-primary">
              AURA<span className="text-secondary-container">.</span> Client Access
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Segmented Switcher */}
        <div className="p-1 bg-surface-container-low rounded-xl flex items-center mb-5">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`flex-1 py-2 px-3 rounded-lg text-body-sm font-medium transition-all ${
              mode === "signin"
                ? "bg-primary text-white shadow-sm"
                : "text-on-surface-variant"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-2 px-3 rounded-lg text-body-sm font-medium transition-all ${
              mode === "register"
                ? "bg-primary text-white shadow-sm"
                : "text-on-surface-variant"
            }`}
          >
            Create Account
          </button>
        </div>

        <h3 className="font-headline-md text-xl font-bold text-primary">
          {mode === "signin"
            ? "Sign in to place & track orders"
            : "Create your Customer Account"}
        </h3>
        <p className="font-body-sm text-on-surface-variant mt-1 mb-5">
          {mode === "signin"
            ? "Enter your email and passphrase to access your personal orders and express checkout."
            : "Register a verified customer profile to unlock express checkout and live package telemetry."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <>
              <div>
                <label className="font-label-mono text-[11px] uppercase text-primary block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-label-mono text-[11px] uppercase text-primary block mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 71 234 5678"
                    className="w-full bg-surface-container-low px-3 py-2.5 rounded-xl text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="font-label-mono text-[11px] uppercase text-primary block mb-1">
                    Delivery City / Address
                  </label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="Colombo 07, Sri Lanka"
                    className="w-full bg-surface-container-low px-3 py-2.5 rounded-xl text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="font-label-mono text-[11px] uppercase text-primary block mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-surface-container-low px-3.5 py-2.5 rounded-xl text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="font-label-mono text-[11px] uppercase text-primary block mb-1">
              Passphrase
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full bg-surface-container-low px-3.5 pr-10 py-2.5 rounded-xl font-price-md focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-2.5 text-outline hover:text-primary"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPass ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-inverse-surface text-white font-body-md font-medium py-3 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <span>
              {loading
                ? "Authenticating..."
                : mode === "signin"
                ? "Sign In & Continue"
                : "Create Account & Continue"}
            </span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}