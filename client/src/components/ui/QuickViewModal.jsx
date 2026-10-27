import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "../../constants/commerceConstants.js";

const FINISHES = [
  { name: "Matte Obsidian", color: "#000000" },
  { name: "Silver Alabaster", color: "#D1D5DB" },
  { name: "Midnight Navy", color: "#1E293B" },
];

export default function QuickViewModal({
  product,
  currency,
  isAdmin = false,
  onClose,
  onAddToCart,
  onExpressBuy,
}) {
  const [qty, setQty] = useState(1);
  const [finish, setFinish] = useState("Matte Obsidian");
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setActiveImageIdx(0);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  // Build gallery array (1 to 6 photos)
  const galleryImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image];

  const currentImage = galleryImages[activeImageIdx] || product.image;

  const specsEntries = Object.entries(
    product.specs || {
      Architecture: "Precision Machined Studio Grade",
      Connectivity: "Ultra-Low Latency Wireless + USB-C",
      Warranty: "24-Month Global Express Swap",
    }
  );

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-primary/45 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-surface-container-lowest rounded-2xl shadow-2xl max-w-4xl w-full mx-auto overflow-hidden z-10 my-auto animate-pop-in border border-outline-variant/30"
      >
        {/* Top Console Bar */}
        <div className="px-6 py-4 bg-surface-container-low/80 flex items-center justify-between border-b border-surface-container">
          <div className="flex items-center gap-2">
            <span className="font-label-mono text-label-mono text-outline uppercase tracking-wider">
              Quick Specification Inspection
            </span>
            <span className="text-outline">/</span>
            <span className="font-label-mono text-label-mono text-primary font-bold">
              {galleryImages.length} STUDIO {galleryImages.length === 1 ? "PHOTO" : "PHOTOS"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest text-primary flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Modal Body Split Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 p-6 sm:p-8 gap-6 lg:gap-8">
          {/* Left Column: Multi-Photo Interactive Gallery (Up to 6 Photos) */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square rounded-xl bg-surface-container-low p-6 overflow-hidden flex items-center justify-center group shadow-inner">
              <img
                src={currentImage}
                alt={`${product.title} — View ${activeImageIdx + 1}`}
                className="w-full h-full object-contain transition-all duration-300"
              />

              {/* Prev / Next Gallery Arrows when multiple photos exist */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((i) =>
                        i === 0 ? galleryImages.length - 1 : i - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-primary hover:text-white text-primary shadow-md flex items-center justify-center transition-colors"
                    title="Previous Photo"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((i) =>
                        i === galleryImages.length - 1 ? 0 : i + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-primary hover:text-white text-primary shadow-md flex items-center justify-center transition-colors"
                    title="Next Photo"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      chevron_right
                    </span>
                  </button>
                </>
              )}

              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-on-tertiary-container font-label-mono text-label-mono font-bold shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container animate-pulse"></span>
                  {product.stock > 0
                    ? `In Stock (${product.stock}) • Express Ready`
                    : "Out of Stock"}
                </span>
              </div>

              <div className="absolute bottom-3 right-3 bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded font-label-mono text-[10px] text-primary shadow-sm">
                PHOTO {activeImageIdx + 1} OF {galleryImages.length}
              </div>
            </div>

            {/* Interactive Thumbnail Strip (Up to 6 Thumbnails) */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-6 gap-2">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square rounded-lg bg-surface-container-low p-1 overflow-hidden border-2 transition-all ${
                      activeImageIdx === idx
                        ? "border-secondary-container scale-105 shadow-sm bg-white"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Detail & Purchase Intent */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-mono text-label-mono text-secondary-container font-bold uppercase tracking-wider">
                  {product.category}
                </span>
                <span className="font-label-mono text-label-mono text-outline">
                  SKU: #{product.sku}
                </span>
              </div>

              <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-primary leading-tight">
                {product.title}
              </h2>

              <div className="flex items-center gap-2">
                <span className="text-secondary font-bold text-sm">★ {product.rating}</span>
                <span className="text-outline">•</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {product.reviewsCount} Verified Studio Reviews
                </span>
              </div>

              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-price-lg text-price-lg font-bold text-primary">
                  {formatPrice(product.price, currency)}
                </span>
                {product.originalPrice && (
                  <span className="font-price-md text-price-md text-outline line-through">
                    {formatPrice(product.originalPrice, currency)}
                  </span>
                )}
              </div>

              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {product.description || product.shortDesc}
              </p>

              <div className="bg-surface-container-low/70 rounded-xl p-3.5 space-y-1.5 border border-surface-container-high">
                {specsEntries.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-2 font-body-sm text-body-sm py-0.5"
                  >
                    <span className="text-on-surface-variant">{k}:</span>
                    <span className="font-label-mono text-label-mono font-medium text-primary text-right">
                      {v}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between font-label-mono text-label-mono">
                  <span className="text-outline uppercase">Finish:</span>
                  <span className="text-primary font-medium">{finish}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {FINISHES.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => setFinish(f.name)}
                      style={{ backgroundColor: f.color }}
                      className={`w-7 h-7 rounded-full transition-all ${
                        finish === f.name
                          ? "ring-2 ring-primary ring-offset-2 ring-offset-white"
                          : "opacity-75 hover:opacity-100"
                      }`}
                      title={f.name}
                    />
                  ))}
                </div>
              </div>
            </div>

            {!isAdmin && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-surface-container rounded-lg px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container-high rounded text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-label-mono text-label-mono font-bold text-primary">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container-high rounded text-sm font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product, qty, finish, true);
                      onClose();
                    }}
                    className="flex-1 bg-primary hover:bg-inverse-surface text-white py-2.5 px-4 rounded-lg font-body-sm text-body-sm font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                    <span>+ Add to Shopping Bag</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, qty, finish, true);
                    onClose();
                    if (onExpressBuy) onExpressBuy();
                  }}
                  className="w-full bg-secondary-container hover:bg-secondary text-white py-2.5 px-4 rounded-lg font-body-sm text-body-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  <span>Buy Now with Express Delivery</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}