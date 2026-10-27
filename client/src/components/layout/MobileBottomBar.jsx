import React from "react";

export default function MobileBottomBar({
  activeView,
  user,
  cartCount,
  onSelectView,
  onOpenCart,
}) {
  const isAdmin = user?.role === "admin";

  if (isAdmin) {
    return (
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-container z-40 grid grid-cols-3 items-center px-2 md:hidden select-none">
        <button
          type="button"
          onClick={() => onSelectView("admin")}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeView === "admin" ? "text-secondary-container font-semibold" : "text-outline"
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">admin_panel_settings</span>
          <span className="font-label-mono text-[10px]">Admin Studio</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView("storefront")}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeView === "storefront" ? "text-primary font-semibold" : "text-outline"
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">visibility</span>
          <span className="font-label-mono text-[10px]">Store Preview</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView("settings")}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            activeView === "settings" ? "text-primary font-semibold" : "text-outline"
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">manage_accounts</span>
          <span className="font-label-mono text-[10px]">Admin Profile</span>
        </button>
      </nav>
    );
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-container z-40 grid grid-cols-4 items-center px-2 md:hidden select-none">
      <button
        type="button"
        onClick={() => onSelectView("storefront")}
        className={`flex flex-col items-center justify-center gap-0.5 ${
          activeView === "storefront" ? "text-primary font-semibold" : "text-outline"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">storefront</span>
        <span className="font-label-mono text-[10px]">Shop</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectView("orders")}
        className={`flex flex-col items-center justify-center gap-0.5 ${
          activeView === "orders" ? "text-primary font-semibold" : "text-outline"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">package_2</span>
        <span className="font-label-mono text-[10px]">Orders</span>
      </button>

      <button
        type="button"
        onClick={onOpenCart}
        className="flex flex-col items-center justify-center gap-0.5 text-secondary-container font-semibold"
      >
        <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
        <span className="font-label-mono text-[10px]">Bag ({cartCount})</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectView(user ? "settings" : "auth")}
        className={`flex flex-col items-center justify-center gap-0.5 ${
          activeView === "settings" || activeView === "auth"
            ? "text-primary font-semibold"
            : "text-outline"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">
          {user ? "manage_accounts" : "login"}
        </span>
        <span className="font-label-mono text-[10px]">
          {user ? "Settings" : "Sign In"}
        </span>
      </button>
    </nav>
  );
}