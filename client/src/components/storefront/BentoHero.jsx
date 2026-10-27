import React, { useState, useEffect } from "react";
import { formatPrice } from "../../constants/commerceConstants.js";

export default function BentoHero({
  flashProduct,
  currency,
  onExploreClick,
  onAddToCart,
  onQuickView,
}) {
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 22 * 60 + 18);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 14400));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (sec) => {
    const h = String(Math.floor(sec / 3600)).padStart(2, "0");
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  return (
    <section className="w-full animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Flagship Showcase Card (8 cols) */}
        <div className="lg:col-span-8 rounded-3xl bg-gradient-to-br from-secondary-fixed via-surface-container-lowest to-surface-container-low p-6 sm:p-12 relative overflow-hidden flex flex-col justify-between shadow-sm border border-outline-variant/25 min-h-[420px]">
          <div className="absolute -right-16 -top-16 w-96 h-96 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none"></div>
          <div className="absolute right-8 bottom-6 opacity-10 pointer-events-none select-none hidden sm:block">
            <span className="font-headline-lg text-[130px] font-bold text-primary tracking-tighter leading-none">
              AURA
            </span>
          </div>

          {/* Top Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm shadow-xs">
              <span className="material-symbols-outlined text-secondary-container text-[16px]">
                bolt
              </span>
              <span className="font-label-mono text-label-mono text-on-secondary-fixed font-bold uppercase tracking-wider">
                2026 Studio Flagship Collection
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/80 text-on-surface-variant font-label-mono text-label-mono">
              <span className="w-2 h-2 rounded-full bg-secondary-container"></span>
              <span>Express Global Dispatch</span>
            </div>
          </div>

          {/* Center Headline */}
          <div className="my-6 sm:my-8 max-w-2xl relative z-10">
            <h1 className="font-display-hero text-3xl sm:text-[52px] sm:leading-[58px] text-primary font-bold tracking-tight">
              Precision Audio &amp; Pro Workspace Hardware
              <span className="text-secondary-container">.</span>
            </h1>
            <p className="mt-4 font-body-lg text-body-md sm:text-body-lg text-on-surface-variant max-w-xl">
              Engineered in Stockholm &amp; Tokyo. Pure uncompromised acoustic fidelity, bespoke
              mechanical actuation, and tactile machined anodized aluminum.
            </p>
            <div className="mt-6 inline-flex flex-wrap items-center gap-3 py-2 px-3.5 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md shadow-xs text-on-surface">
              <span className="font-label-mono text-label-mono font-medium">PLANAR MAGNETIC</span>
              <span className="text-outline-variant">•</span>
              <span className="font-label-mono text-label-mono font-medium">
                96kHz / 24-BIT LOSSLESS
              </span>
              <span className="text-outline-variant">•</span>
              <span className="font-label-mono text-label-mono font-medium">
                45H ENDURANCE BATTERY
              </span>
            </div>
          </div>

          {/* Action Footnote Row */}
          <div className="flex flex-wrap items-center gap-4 relative z-10 pt-2">
            <button
              type="button"
              onClick={onExploreClick}
              className="bg-primary text-on-primary hover:bg-inverse-surface px-7 py-3.5 rounded-lg font-body-md font-medium inline-flex items-center gap-2.5 transition-all shadow-sm active:scale-[0.99]"
            >
              <span>Explore Collection</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            {flashProduct && (
              <button
                type="button"
                onClick={() => onQuickView(flashProduct)}
                className="bg-surface-container-lowest/90 hover:bg-surface-container-lowest text-on-surface px-5 py-3.5 rounded-lg font-body-md font-medium inline-flex items-center gap-2 transition-colors shadow-xs"
              >
                <span className="material-symbols-outlined text-secondary-container text-[20px]">
                  visibility
                </span>
                <span>Inspect Flagship Specs</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column Stacked Cards (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6 justify-between">
          {flashProduct && (
            <div className="rounded-3xl bg-surface-container-lowest p-6 flex flex-col justify-between shadow-sm border border-outline-variant/25 hover:shadow-md transition-shadow flex-1">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-mono text-label-mono font-semibold">
                  <span className="material-symbols-outlined text-[13px]">bolt</span>
                  <span>FLASH DROP • SAVE 15%</span>
                </span>
                <span className="font-label-mono text-label-mono text-secondary px-2 py-0.5 rounded bg-secondary-fixed/50 font-semibold">
                  {formatCountdown(secondsLeft)}
                </span>
              </div>

              <div
                onClick={() => onQuickView(flashProduct)}
                className="flex items-center gap-4 my-2 cursor-pointer"
              >
                <div className="w-20 h-20 rounded-2xl bg-surface-container-low p-2 flex items-center justify-center shrink-0">
                  <img
                    src={flashProduct.image}
                    alt={flashProduct.title}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1 text-on-surface-variant text-body-sm">
                    <span className="text-secondary font-bold">★ {flashProduct.rating}</span>
                    <span className="text-outline font-label-mono text-label-mono">
                      ({flashProduct.reviewsCount} reviews)
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary font-semibold truncate mt-0.5">
                    {flashProduct.title}
                  </h3>
                  <span className="font-label-mono text-label-mono text-outline">
                    SPECIAL CARBON EDITION
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-2">
                <div>
                  {flashProduct.originalPrice && (
                    <span className="text-body-sm text-outline line-through block leading-none">
                      {formatPrice(flashProduct.originalPrice, currency)}
                    </span>
                  )}
                  <span className="font-price-lg text-price-lg font-bold text-primary">
                    {formatPrice(flashProduct.price, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onAddToCart(flashProduct, 1)}
                  className="bg-primary text-on-primary hover:bg-inverse-surface px-4 py-2.5 rounded-lg font-body-sm font-medium inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                >
                  <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                  <span>+ Add to Bag</span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom Atlas Studio Care Card */}
          <div className="rounded-3xl bg-primary-container text-on-primary-container p-6 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-surface-container-lowest/10 flex items-center justify-center text-surface-bright shrink-0">
                <span className="material-symbols-outlined text-[22px]">verified_user</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-headline-sm text-headline-sm text-surface-bright font-semibold">
                    Atlas Studio Care
                  </span>
                  <span className="font-label-mono text-[9px] px-1.5 py-0.2 rounded bg-tertiary-fixed text-on-tertiary-fixed font-bold">
                    PRO
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-surface-container-high mt-1">
                  2-Year Worldwide Express Hardware Replacement included on all flagship studio
                  units.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}