import React from "react";

export default function Toast({ toast, onDismiss }) {
  if (!toast.visible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[120] max-w-sm w-full animate-pop-in">
      <div
        className={`p-4 rounded-2xl shadow-2xl border flex items-start gap-3 ${
          toast.isError
            ? "bg-[#fff1f2] border-[#fecdd3] text-error"
            : "bg-primary-container border-outline/30 text-white"
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] mt-0.5 ${
            toast.isError ? "text-error" : "text-tertiary-fixed"
          }`}
        >
          {toast.isError ? "error" : "check_circle"}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-headline-sm text-body-md font-semibold leading-tight">
            {toast.title}
          </p>
          <p
            className={`font-body-sm text-body-sm mt-1 ${
              toast.isError ? "text-on-error-container" : "text-surface-container-high"
            }`}
          >
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="opacity-70 hover:opacity-100 transition-opacity"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>
    </div>
  );
}