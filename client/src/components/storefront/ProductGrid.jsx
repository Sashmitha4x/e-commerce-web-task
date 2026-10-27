import React, { useState } from "react";
import { formatPrice } from "../../constants/commerceConstants.js";

export default function ProductGrid({
  products,
  currency,
  isAdmin = false,
  onAddToCart,
  onQuickView,
  onClearFilters,
}) {
  const [hoveredPhotoMap, setHoveredPhotoMap] = useState({});

  if (products.length === 0) {
    return (
      <div className="rounded-3xl bg-surface-container-lowest p-12 text-center shadow-xs border border-outline-variant/30 my-4">
        <span className="material-symbols-outlined text-[40px] text-outline">search_off</span>
        <h3 className="font-headline-md text-primary mt-2">
          No studio hardware matches your active filters
        </h3>
        <p className="font-body-sm text-on-surface-variant mt-1">
          Reset your category or price filters to view the full Aura flagship catalog.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 bg-primary text-white px-5 py-2.5 rounded-lg font-body-sm font-medium inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
          <span>Reset All Filters</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <section className="w-full animate-fade-up">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => {
            const isLow = product.stock <= (product.lowStockThreshold || 3);
            const gallery =
              Array.isArray(product.images) && product.images.length > 0
                ? product.images
                : [product.image];
            const activeIdx = hoveredPhotoMap[product.sku] || 0;
            const displayImage = gallery[activeIdx] || product.image;

            return (
              <article
                key={product.sku}
                className="rounded-2xl bg-surface-container-lowest p-4 flex flex-col justify-between shadow-xs border border-outline-variant/25 hover:-translate-y-1 hover:shadow-lg transition-all duration-200 group"
              >
                <div>
                  {/* 1:1 Media Container */}
                  <div
                    onClick={() => onQuickView(product)}
                    className="relative w-full aspect-square rounded-xl bg-surface-container-low p-6 flex items-center justify-center overflow-hidden cursor-pointer"
                  >
                    {/* Top Bar: Left = SKU, Right = Stock Status */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
                      <span className="font-label-mono text-[10px] bg-white/95 backdrop-blur-sm text-on-surface px-2.5 py-1 rounded-md shadow-xs font-semibold border border-outline-variant/20">
                        #{product.sku}
                      </span>

                      {isLow ? (
                        <span className="inline-flex items-center gap-1 font-label-mono text-[10px] bg-[#fff7ed] text-secondary border border-secondary-fixed px-2.5 py-1 rounded-full font-semibold shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
                          <span>Only {product.stock} left</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-label-mono text-[10px] bg-[#ecfdf5] text-on-tertiary-container border border-tertiary-fixed/60 px-2.5 py-1 rounded-full font-semibold shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>
                          <span>In Stock ({product.stock})</span>
                        </span>
                      )}
                    </div>

                    <img
                      src={displayImage}
                      alt={product.title}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Bottom Bar: Left = Promo Badge or Photo Count, Right = Specs Button */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                      <div className="flex items-center gap-1.5">
                        {product.badge && (
                          <span className="inline-block font-label-mono text-[10px] bg-secondary-container text-white px-2.5 py-1 rounded-md font-bold uppercase tracking-wider shadow-xs">
                            {product.badge}
                          </span>
                        )}
                        {gallery.length > 1 && (
                          <span className="inline-flex items-center gap-1 font-label-mono text-[10px] bg-white/95 text-primary px-2 py-1 rounded-md font-semibold shadow-xs border border-outline-variant/30">
                            <span className="material-symbols-outlined text-[12px] text-secondary-container">
                              photo_library
                            </span>
                            <span>{gallery.length}</span>
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickView(product);
                        }}
                        className="bg-white/95 hover:bg-primary hover:text-white text-primary px-2.5 py-1 rounded-full shadow-sm border border-outline-variant/30 flex items-center gap-1 font-label-mono text-[10px] font-semibold transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          visibility
                        </span>
                        <span>Specs</span>
                      </button>
                    </div>
                  </div>

                  {/* Mini Thumbnail Dots when product has 2–6 photos */}
                  {gallery.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5 pt-2.5">
                      {gallery.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onMouseEnter={() =>
                            setHoveredPhotoMap((m) => ({ ...m, [product.sku]: idx }))
                          }
                          onClick={() =>
                            setHoveredPhotoMap((m) => ({ ...m, [product.sku]: idx }))
                          }
                          className={`h-1.5 rounded-full transition-all ${
                            activeIdx === idx
                              ? "w-5 bg-secondary-container"
                              : "w-1.5 bg-outline-variant hover:bg-primary"
                          }`}
                          title={`View Photo ${idx + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Category & Verified Star Rating */}
                  <div className="pt-3 flex items-center justify-between">
                    <span className="font-label-mono text-[11px] uppercase text-outline font-semibold tracking-wider">
                      {product.category}
                    </span>
                    <div className="flex items-center gap-1 bg-surface-container-low px-2 py-0.5 rounded-full">
                      <span className="text-secondary font-bold text-body-sm">
                        ★ {product.rating}
                      </span>
                      <span className="font-label-mono text-[10px] text-outline">
                        ({product.reviewsCount})
                      </span>
                    </div>
                  </div>

                  {/* Product Title & Short Spec Summary */}
                  <h3
                    onClick={() => onQuickView(product)}
                    className="font-headline-sm text-[17px] leading-snug font-semibold text-primary mt-1.5 line-clamp-1 group-hover:text-secondary-container transition-colors cursor-pointer"
                  >
                    {product.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1 min-h-[36px]">
                    {product.shortDesc}
                  </p>
                </div>

                {/* Price & Action Footer */}
                <div className="pt-3.5 mt-3 border-t border-surface-container">
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-price-lg text-[22px] font-bold text-primary">
                        {formatPrice(product.price, currency)}
                      </span>
                      {product.originalPrice && (
                        <span className="font-price-md text-xs text-outline line-through">
                          {formatPrice(product.originalPrice, currency)}
                        </span>
                      )}
                    </div>
                    <span className="font-label-mono text-[10px] text-on-tertiary-container font-medium">
                      Free Air Ship
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddToCart(product, 1)}
                    className={`w-full py-2.5 px-4 rounded-xl font-body-sm font-medium flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all ${
                      isAdmin
                        ? "bg-surface-container-high hover:bg-primary hover:text-white text-primary"
                        : "bg-primary text-on-primary hover:bg-inverse-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isAdmin ? "edit_square" : "shopping_bag"}
                    </span>
                    <span>{isAdmin ? "Manage SKU in Studio" : "+ Add to Bag"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. TRUST & TECHNICAL GUARANTEE BANNER */}
      <section className="w-full rounded-2xl bg-surface-container-low p-6 sm:p-8 mt-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-surface-container-highest">
          <div className="flex items-start gap-4 pb-4 md:pb-0">
            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-[24px]">flight_takeoff</span>
            </div>
            <div>
              <h4 className="font-headline-sm font-semibold text-primary">
                Global Express Delivery
              </h4>
              <p className="font-body-sm text-on-surface-variant mt-1">
                Direct telemetry-tracked fulfillment from Zurich, Tokyo, and San Francisco within
                48 business hours.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6 pb-4 md:pb-0">
            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-[24px]">verified</span>
            </div>
            <div>
              <h4 className="font-headline-sm font-semibold text-primary">
                Aura Studio Certified
              </h4>
              <p className="font-body-sm text-on-surface-variant mt-1">
                Every unit is serialized, acoustic-curve calibrated, and backed with a
                comprehensive 24-month swap guarantee.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-[24px]">
                published_with_changes
              </span>
            </div>
            <div>
              <h4 className="font-headline-sm font-semibold text-primary">30-Day Studio Trial</h4>
              <p className="font-body-sm text-on-surface-variant mt-1">
                Zero-friction returns in pristine packaging with prepaid automated carrier dispatch
                labels.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}