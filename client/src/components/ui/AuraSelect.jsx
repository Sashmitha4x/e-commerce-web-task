import React, { useState, useRef, useEffect } from "react";

export default function AuraSelect({
  value,
  onChange,
  options = [],
  icon = "",
  label = "",
  align = "auto",
  variant = "default",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [openRight, setOpenRight] = useState(align === "right");
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleToggle = () => {
    if (!open && ref.current) {
      if (align === "right") {
        setOpenRight(true);
      } else if (align === "left") {
        setOpenRight(false);
      } else {
        const rect = ref.current.getBoundingClientRect();
        setOpenRight(rect.left + 210 > window.innerWidth - 12);
      }
    }
    setOpen((p) => !p);
  };

  const normalized = options.map((opt) =>
    typeof opt === "object" ? opt : { value: opt, label: opt }
  );
  const selected =
    normalized.find((o) => o.value === value) ||
    normalized[0] || { value, label: value };

  const getButtonStyle = () => {
    if (variant === "dark") {
      return "bg-inverse-surface hover:bg-white/15 text-white px-2.5 py-1 rounded-full font-label-mono text-[11px] border border-white/10";
    }
    if (variant === "status") {
      return "h-9 px-3.5 rounded-xl bg-secondary-fixed text-secondary border border-secondary/30 font-label-mono text-xs font-semibold shadow-xs";
    }
    return `w-full h-10 px-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm text-body-sm border transition-all ${
      open
        ? "border-primary bg-white ring-2 ring-primary/10"
        : "border-outline-variant/25"
    }`;
  };

  return (
    <div
      ref={ref}
      className={`relative select-none ${open ? "z-50" : "z-10"} ${className}`}
    >
      {label && (
        <label className="block font-label-mono text-label-mono text-on-surface-variant uppercase mb-1">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={handleToggle}
        className={`flex items-center justify-between gap-2 text-left transition-all ${getButtonStyle()}`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {icon && (
            <span className="material-symbols-outlined text-[17px] text-outline shrink-0">
              {icon}
            </span>
          )}
          <span className="truncate font-medium">{selected.label}</span>
        </span>
        <span
          className={`material-symbols-outlined text-[16px] opacity-75 transition-transform duration-200 shrink-0 ${
            open ? "rotate-180" : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          className={`animate-pop-in absolute mt-1.5 min-w-[200px] w-full max-w-[88vw] bg-white rounded-2xl shadow-[0_18px_40px_rgba(15,23,42,0.18)] border border-outline-variant/40 py-1.5 z-[90] max-h-64 overflow-y-auto divide-y divide-surface-container ${
            openRight ? "right-0" : "left-0"
          }`}
        >
          {normalized.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-left font-body-sm text-body-sm flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? "bg-secondary-fixed/40 text-secondary font-semibold"
                    : "text-on-surface hover:bg-surface-container-low"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <span className="material-symbols-outlined text-[16px] text-secondary-container shrink-0">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}