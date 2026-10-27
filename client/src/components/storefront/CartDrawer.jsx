import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "../../constants/commerceConstants.js";
import AuraSelect from "../ui/AuraSelect.jsx";

const PAYMENT_OPTIONS = [
  "Credit Card (Stripe • VISA 4242)",
  "Apple Pay •••• 8819",
  "Cash on Delivery (Express Courier)",
];

export default function CartDrawer({
  isOpen,
  user,
  cart,
  cartSummary,
  currency,
  isPlacingOrder = false,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}) {
  const [address, setAddress] = useState(
    user?.streetAddress || "42 Ward Place, Cinnamon Gardens, Colombo 07"
  );
  const [editingAddress, setEditingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);

  useEffect(() => {
    if (user?.streetAddress) setAddress(user.streetAddress);
  }, [user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {/* Full-Viewport Backdrop Blur */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-primary-container/45 backdrop-blur-md transition-opacity cursor-pointer"
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-[420px] bg-surface-container-lowest shadow-2xl flex flex-col justify-between animate-slide-right">
          {/* Cart Drawer Header */}
          <div className="p-6 bg-surface-container-lowest flex items-center justify-between border-b border-surface-container">
            <div className="flex items-center gap-2.5">
              <h2 className="font-headline-md text-headline-md font-bold text-primary">
                Your Shopping Bag
              </h2>
              <span className="font-label-mono text-label-mono bg-secondary-fixed text-on-secondary-fixed-variant px-2 py-0.5 rounded-full font-bold">
                {cartSummary.itemCount} items
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="px-6 py-3 bg-tertiary-fixed-dim/20 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-body-sm">
              <span className="font-medium text-tertiary-container flex items-center gap-1.5">
                <span>🎉</span>
                <span>
                  {cartSummary.freeShippingProgress >= 100
                    ? "Free Express Worldwide Delivery Unlocked!"
                    : `Add ${formatPrice(150 - cartSummary.subtotal, currency)} more for Free Express Shipping`}
                </span>
              </span>
              <span className="font-label-mono text-label-mono font-bold text-on-tertiary-container">
                {cartSummary.freeShippingProgress}%
              </span>
            </div>
            <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-on-tertiary-container h-full rounded-full transition-all duration-300"
                style={{ width: `${cartSummary.freeShippingProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-surface-container">
            {cart.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center gap-2">
                <span className="material-symbols-outlined text-[40px] text-outline">
                  shopping_bag
                </span>
                <p className="font-headline-sm text-primary">Your shopping bag is empty</p>
                <p className="font-body-sm text-on-surface-variant">
                  Explore the Aura storefront to add studio gear.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.sku} className="pt-4 first:pt-0 flex gap-4">
                  <div className="w-20 h-20 rounded-xl bg-surface-container-low p-2 shrink-0 flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-headline-sm text-body-md font-semibold text-primary truncate">
                          {item.title}
                        </h4>
                        <span className="font-label-mono text-[10px] text-outline block">
                          SKU: #{item.sku}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.sku)}
                        className="text-outline hover:text-error transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Tactile Stepper */}
                      <div className="inline-flex items-center bg-surface-container-low rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.sku, -1)}
                          className="w-6 h-6 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-lowest text-body-sm font-bold"
                        >
                          -
                        </button>
                        <span className="w-7 text-center font-label-mono text-label-mono font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.sku, 1)}
                          className="w-6 h-6 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-lowest text-body-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-price-md text-price-md font-bold text-primary">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Order Breakdown & Express Checkout Footer */}
          <div className="p-6 bg-surface-container-low/60 flex flex-col gap-4 border-t border-surface-container">
            <div className="space-y-1.5 text-body-sm">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-price-md text-primary">
                  {formatPrice(cartSummary.subtotal, currency)}
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Express Air Shipping</span>
                <span className="font-price-md text-on-tertiary-container font-medium">
                  {cartSummary.shipping === 0
                    ? "FREE ($0.00)"
                    : formatPrice(cartSummary.shipping, currency)}
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Estimated Tax (5%)</span>
                <span className="font-price-md text-primary">
                  {formatPrice(cartSummary.tax, currency)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-surface-container-high">
                <span className="font-headline-sm font-bold text-primary">Order Total</span>
                <span className="font-price-lg font-bold text-primary">
                  {formatPrice(cartSummary.total, currency)}
                </span>
              </div>
            </div>

            {/* Destination & Payment Pill (Shown when logged in) */}
            {user ? (
              <div className="bg-surface-container-lowest p-3 rounded-xl shadow-xs flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm gap-2">
                  <div className="flex items-center gap-1.5 text-on-surface min-w-0 flex-1">
                    <span className="material-symbols-outlined text-outline text-[16px] shrink-0">
                      location_on
                    </span>
                    {editingAddress ? (
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        onBlur={() => setEditingAddress(false)}
                        autoFocus
                        className="w-full bg-surface-container-low px-2 py-1 rounded text-body-sm focus:outline-none"
                      />
                    ) : (
                      <span className="truncate text-body-sm">{address}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingAddress((p) => !p)}
                    className="text-secondary font-label-mono text-label-mono font-bold hover:underline shrink-0"
                  >
                    {editingAddress ? "SAVE" : "EDIT"}
                  </button>
                </div>

                <div className="flex items-center justify-between text-body-sm pt-2 border-t border-surface-container">
                  <div className="flex items-center gap-2 w-full">
                    <span className="material-symbols-outlined text-outline text-[18px]">
                      credit_card
                    </span>
                    <div className="pt-2 border-t border-surface-container">
                  <AuraSelect
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    options={PAYMENT_OPTIONS}
                    icon="credit_card"
                  />
                </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-secondary-fixed/50 p-3 rounded-xl text-body-sm text-on-secondary-fixed flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-secondary-container">
                  lock
                </span>
                <span>Sign in or create a customer account to complete your order.</span>
              </div>
            )}

            {/* Electric Sunset Coral Checkout CTA (Locked during submission!) */}
            <button
              type="button"
              disabled={cart.length === 0 || isPlacingOrder}
              onClick={() => onCheckout({ shippingAddress: address, paymentMethod })}
              className="w-full bg-secondary-container hover:bg-secondary disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 px-4 rounded-xl font-body-md font-semibold text-center shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              {isPlacingOrder ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">
                    progress_activity
                  </span>
                  <span>Processing Express Order...</span>
                </>
              ) : (
                <>
                  <span>
                    {user ? "Complete Express Checkout" : "Sign In to Place Order"}
                  </span>
                  <span>→</span>
                  <span className="font-price-md">
                    {formatPrice(cartSummary.total, currency)}
                  </span>
                </>
              )}
            </button>

            <p className="text-center font-label-mono text-[10px] text-outline flex items-center justify-center gap-1.5">
              <span className="material-symbols-outlined text-[14px]">lock</span>
              <span>256-bit AES End-to-End Encryption • 30-Day Return Guarantee</span>
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}