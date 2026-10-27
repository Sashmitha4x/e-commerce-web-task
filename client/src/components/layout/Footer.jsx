import React from "react";

export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest mt-space-xl shadow-[0_-1px_8px_rgba(0,0,0,0.02)] border-t border-surface-container pb-20 md:pb-0">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-space-lg pb-space-lg">
          <div className="lg:col-span-2 space-y-space-md">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-primary text-white flex items-center justify-center font-headline-sm font-bold">
                A
              </div>
              <span className="font-headline-sm text-headline-sm font-bold text-primary">
                AURA<span className="text-secondary-container">.</span>
              </span>
            </div>
            <p className="text-body-md text-on-surface-variant max-w-sm">
              Auspify Aura represents physical tactile precision, industrial audio systems, and
              high-performance minimalist desk hardware curated for engineers and creators.
            </p>
            <div className="flex items-center gap-2 pt-space-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-label-mono text-label-mono">
                <span className="w-2 h-2 rounded-full bg-on-tertiary-container"></span>
                Global Express Hub: Active
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-label-mono text-label-mono text-primary uppercase font-bold tracking-wider mb-space-md">
              Hardware
            </h4>
            <ul className="space-y-space-sm text-body-sm text-on-surface-variant">
              <li>Mechanical Input</li>
              <li>Acoustic Monitors</li>
              <li>Desk Architecture</li>
              <li>Modular Cables</li>
            </ul>
          </div>

          <div>
            <h4 className="font-label-mono text-label-mono text-primary uppercase font-bold tracking-wider mb-space-md">
              Client Care
            </h4>
            <ul className="space-y-space-sm text-body-sm text-on-surface-variant">
              <li>Order Telemetry</li>
              <li>Lifetime Warranty</li>
              <li>Concierge Desk</li>
              <li>Returns &amp; Exchanges</li>
            </ul>
          </div>

          <div className="space-y-space-md">
            <h4 className="font-label-mono text-label-mono text-primary uppercase font-bold tracking-wider">
              Aura Dispatch
            </h4>
            <p className="text-body-sm text-on-surface-variant">
              Receive episodic drop notifications and hardware telemetry.
            </p>
          </div>
        </div>

        <div className="pt-space-lg border-t border-surface-container flex flex-col sm:flex-row items-center justify-between gap-space-md text-body-sm text-outline">
          <p>© 2026 Auspify Aura Technologies. Precision Engineered Hardware.</p>
          <div className="flex items-center gap-space-lg font-label-mono text-label-mono">
            <span>PRIVACY</span>
            <span>TERMS OF SERVICE</span>
            <span>SYSTEM HEALTH</span>
          </div>
        </div>
      </div>
    </footer>
  );
}