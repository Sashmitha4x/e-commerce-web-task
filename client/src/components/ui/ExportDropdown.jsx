import React, { useState, useRef, useEffect } from "react";

export default function ExportDropdown({
  onPDF,
  onExcel,
  onCSV,
  label = "Export History",
}) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleToggle = () => {
    if (!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const menuWidth = 230;
      // If opening toward the right would overflow the screen width, anchor to right-0 instead
      setAlignRight(rect.left + menuWidth > window.innerWidth - 12);
    }
    setOpen((p) => !p);
  };

  return (
    <div ref={ref} className={`relative select-none ${open ? "z-50" : "z-10"}`}>
      <button
        type="button"
        onClick={handleToggle}
        className="h-10 flex items-center gap-2 bg-surface-container-lowest hover:bg-surface-container-low text-primary px-3.5 py-2 rounded-xl shadow-xs border border-outline-variant/40 text-body-sm font-medium transition-colors whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-[18px] text-secondary-container shrink-0">
          file_download
        </span>
        <span>{label}</span>
        <span
          className={`material-symbols-outlined text-[16px] text-outline transition-transform shrink-0 ${
            open ? "rotate-180" : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          className={`animate-pop-in absolute ${
            alignRight ? "right-0" : "left-0"
          } mt-2 w-56 max-w-[88vw] bg-white rounded-2xl shadow-[0_18px_40px_rgba(15,23,42,0.18)] border border-outline-variant/40 py-2 z-[90]`}
        >
          <div className="px-3.5 py-1 font-label-mono text-[10px] text-outline uppercase tracking-wider">
            Telemetry Export
          </div>
          <button
            type="button"
            onClick={() => {
              onPDF();
              setOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-surface-container-low text-body-sm text-on-surface transition-colors text-left"
          >
            <span className="material-symbols-outlined text-[18px] text-error shrink-0">
              picture_as_pdf
            </span>
            <span className="truncate">PDF Receipt Ledger (.pdf)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onExcel();
              setOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-surface-container-low text-body-sm text-on-surface transition-colors text-left"
          >
            <span className="material-symbols-outlined text-[18px] text-on-tertiary-container shrink-0">
              table_view
            </span>
            <span className="truncate">Excel Studio Book (.xls)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onCSV();
              setOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-surface-container-low text-body-sm text-on-surface transition-colors text-left"
          >
            <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
              data_object
            </span>
            <span className="truncate">Structured Log (.csv)</span>
          </button>
        </div>
      )}
    </div>
  );
}