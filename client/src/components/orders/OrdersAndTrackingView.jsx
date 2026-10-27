import React, { useState } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "../../constants/commerceConstants.js";
import ExportDropdown from "../ui/ExportDropdown.jsx";

const CUSTOMER_CANCEL_REASONS = [
  "Ordered by mistake / Changed my mind",
  "Found a different hardware model",
  "Need to update delivery shipping address",
  "Delivery timeframe is too long",
];

export default function OrdersAndTrackingView({
  user,
  orders,
  allOrdersCount,
  products,
  currency,
  orderSearch,
  onOrderSearchChange,
  orderStatusFilter,
  onOrderStatusFilterChange,
  onQuickViewProduct,
  onBuyAgain,
  onCustomerCancelOrder,
  onDownloadSinglePDF,
  onExportAllPDF,
  onExportExcel,
  onExportCSV,
  onBackToShop,
}) {
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [selectedReason, setSelectedReason] = useState(CUSTOMER_CANCEL_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const activeCount = orders.filter(
    (o) =>
      o.status === "Order Confirmed" ||
      o.status === "Processing" ||
      o.status === "Out for Delivery"
  ).length;
  const completedCount = orders.filter((o) => o.status === "Completed").length;
  const cancelledCount = orders.filter((o) => o.status === "Cancelled").length;

  const lifetimeTotal = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const findCatalogProduct = (item) => {
    return (
      products.find((p) => p.sku === item.sku) || {
        sku: item.sku,
        title: item.title,
        category: item.category || "Audio & Studio",
        price: item.price,
        stock: 10,
        rating: 4.9,
        reviewsCount: 128,
        shortDesc: "Aura Studio Certified Hardware",
        image: item.image,
      }
    );
  };

  const handleConfirmCustomerCancel = async (e) => {
    e.preventDefault();
    if (!orderToCancel) return;
    const finalReason =
      selectedReason === "OTHER" ? customReason.trim() : selectedReason;
    if (!finalReason) return;

    setIsCancelling(true);
    const ok = await onCustomerCancelOrder(orderToCancel.orderId, finalReason);
    setIsCancelling(false);
    if (ok) {
      setOrderToCancel(null);
      setCustomReason("");
    }
  };

  // Exact percentage between center of Circle 1 (0%) and center of Circle 4 (100%)
  const getStepInfo = (status) => {
    switch (status) {
      case "Order Confirmed":
        return { step: 1, width: "0%" };
      case "Processing":
        return { step: 2, width: "33.33%" };
      case "Out for Delivery":
        return { step: 3, width: "66.66%" };
      case "Completed":
        return { step: 4, width: "100%" };
      case "Cancelled":
        return { step: 0, width: "0%" };
      default:
        return { step: 1, width: "0%" };
    }
  };

  return (
    <>
      {/* Customer Cancel Order Modal */}
      {orderToCancel &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-primary/45 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => !isCancelling && setOrderToCancel(null)}
          >
            <form
              onSubmit={handleConfirmCustomerCancel}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">cancel</span>
                </div>
                <div>
                  <h3 className="font-headline-sm font-bold text-primary">
                    Cancel Order #{orderToCancel.orderId}?
                  </h3>
                  <p className="font-body-sm text-on-surface-variant mt-0.5">
                    Please select a reason. This will immediately notify Admin Studio and restore
                    reserved product stock.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-label-mono text-[11px] uppercase text-outline font-semibold">
                  Reason for Cancellation
                </label>
                {CUSTOMER_CANCEL_REASONS.map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-body-sm ${
                      selectedReason === r
                        ? "border-primary bg-surface-container-low font-medium text-primary"
                        : "border-outline-variant/30 hover:bg-surface-container-low/50 text-on-surface-variant"
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      checked={selectedReason === r}
                      onChange={() => setSelectedReason(r)}
                      className="accent-black"
                    />
                    <span>{r}</span>
                  </label>
                ))}

                <label
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-body-sm ${
                    selectedReason === "OTHER"
                      ? "border-primary bg-surface-container-low font-medium text-primary"
                      : "border-outline-variant/30 hover:bg-surface-container-low/50 text-on-surface-variant"
                  }`}
                >
                  <input
                    type="radio"
                    name="cancelReason"
                    checked={selectedReason === "OTHER"}
                    onChange={() => setSelectedReason("OTHER")}
                    className="accent-black"
                  />
                  <span>Other reason (specify below)</span>
                </label>

                {selectedReason === "OTHER" && (
                  <textarea
                    rows="2"
                    required
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Write your cancellation reason..."
                    className="w-full p-3 rounded-xl bg-surface-container-low text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={() => setOrderToCancel(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm font-medium"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={isCancelling}
                  className="px-4 py-2 rounded-xl bg-error text-white font-body-sm font-semibold shadow-sm"
                >
                  {isCancelling ? "Cancelling..." : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-space-lg flex flex-col gap-space-lg animate-fade-up">
        {/* Breadcrumb & Page Header */}
        <section className="flex flex-col gap-space-md">
          <nav className="flex flex-wrap items-center gap-1.5 font-label-mono text-label-mono text-on-surface-variant">
            <button
              type="button"
              onClick={onBackToShop}
              className="hover:text-primary transition-colors whitespace-nowrap"
            >
              Storefront
            </button>
            <span className="material-symbols-outlined text-[14px] text-outline">
              chevron_right
            </span>
            <span className="whitespace-nowrap">My Account</span>
            <span className="material-symbols-outlined text-[14px] text-outline">
              chevron_right
            </span>
            <span className="text-primary font-medium whitespace-nowrap">
              Orders &amp; Tracking
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
            <div className="space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-headline-lg text-2xl sm:text-headline-lg text-primary tracking-tight">
                  My Orders &amp; Live Package Tracking
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label-mono text-label-mono font-medium">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary-fixed opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-on-tertiary-container"></span>
                  </span>
                  Live Sync Active
                </span>
              </div>
              <p className="text-body-md text-on-surface-variant max-w-2xl">
                Track active studio hardware shipments, inspect real-time Admin Studio fulfillment
                updates, and download verified digital receipts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex items-center flex-1 sm:flex-initial">
                <span className="material-symbols-outlined absolute left-3 text-outline text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => onOrderSearchChange(e.target.value)}
                  placeholder="Search by Order ID (#ORD) or Item..."
                  className="w-full sm:w-72 h-10 pl-9 pr-3 bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-sm rounded-xl shadow-xs border border-outline-variant/30 focus:outline-none"
                />
              </div>

              <ExportDropdown
                label="Export History"
                onPDF={onExportAllPDF}
                onExcel={onExportExcel}
                onCSV={onExportCSV}
              />
            </div>
          </div>
        </section>

        {/* Quick Telemetry Stats Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex items-start justify-between">
            <div className="space-y-1">
              <span className="font-label-mono text-label-mono text-outline uppercase tracking-wider">
                Active Shipments
              </span>
              <div className="font-headline-md text-headline-md text-primary font-bold">
                {activeCount} {activeCount === 1 ? "Order" : "Orders"} in Progress
              </div>
              <p className="font-body-sm text-on-surface-variant flex items-center gap-1.5 pt-1">
                <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
                Synced live with Admin Studio
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shrink-0">
              <span className="material-symbols-outlined text-[22px]">local_shipping</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex items-start justify-between">
            <div className="space-y-1">
              <span className="font-label-mono text-label-mono text-outline uppercase tracking-wider">
                Completed Orders
              </span>
              <div className="font-headline-md text-headline-md text-on-tertiary-container font-bold">
                {completedCount} Fulfilled &amp; Delivered
              </div>
              <p className="font-price-md text-primary font-medium pt-1">
                {formatPrice(lifetimeTotal, currency)}{" "}
                <span className="font-body-sm text-on-surface-variant font-normal">
                  active hardware value
                </span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-tertiary-container flex items-center justify-center text-tertiary-fixed shrink-0">
              <span className="material-symbols-outlined text-[22px]">task_alt</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex items-start justify-between">
            <div className="space-y-1 min-w-0">
              <span className="font-label-mono text-label-mono text-outline uppercase tracking-wider">
                Default Delivery Hub
              </span>
              <div className="font-headline-md text-headline-md text-primary font-bold truncate">
                {user?.streetAddress || "Colombo 07, LK"}
              </div>
              <p className="font-body-sm text-on-tertiary-container flex items-center gap-1 pt-1 font-medium">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Verified Customer Destination
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[22px]">pin_drop</span>
            </div>
          </div>
        </section>

        {/* Filter Pills Strip (Added no-scrollbar so no ugly grey scrollbar appears on mobile!) */}
        <section className="flex items-center justify-between gap-space-md overflow-x-auto no-scrollbar pb-1">
          <div className="flex items-center gap-2">
            {[
              { id: "ALL", label: `All Orders (${allOrdersCount})` },
              { id: "Order Confirmed", label: "Order Confirmed" },
              { id: "Processing", label: "Processing" },
              { id: "Out for Delivery", label: "Out for Delivery" },
              { id: "Completed", label: `Completed (${completedCount})` },
              { id: "Cancelled", label: `Cancelled (${cancelledCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onOrderStatusFilterChange(tab.id)}
                className={`px-4 py-2 rounded-full font-label-mono text-label-mono shrink-0 transition-colors ${
                  orderStatusFilter === tab.id
                    ? "bg-primary text-white font-medium shadow-sm"
                    : "bg-surface-container-lowest hover:bg-surface-container-high text-on-surface border border-outline-variant/20"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-12 text-center shadow-xs">
            <span className="material-symbols-outlined text-[42px] text-outline">package_2</span>
            <h3 className="font-headline-md text-primary mt-2">No matching orders found</h3>
            <p className="font-body-sm text-on-surface-variant mt-1 max-w-md mx-auto">
              Add flagship hardware from the Aura Storefront to your shopping bag and complete
              checkout to track your live shipments here.
            </p>
            <button
              type="button"
              onClick={onBackToShop}
              className="mt-4 bg-primary text-white px-6 py-2.5 rounded-lg font-body-sm font-medium"
            >
              Browse Storefront Hardware →
            </button>
          </div>
        ) : (
          <div className="space-y-space-lg">
            {orders.map((ord) => {
              const { step, width } = getStepInfo(ord.status);
              const isCompleted = ord.status === "Completed";
              const isCancelled = ord.status === "Cancelled";
              const canCustomerCancel =
                ord.status === "Order Confirmed" || ord.status === "Processing";

              return (
                <article
                  key={ord.orderId}
                  className={`bg-surface-container-lowest rounded-2xl shadow-md overflow-hidden border ${
                    isCancelled
                      ? "border-error/30"
                      : isCompleted
                      ? "border-on-tertiary-container/40"
                      : "border-outline-variant/25"
                  }`}
                >
                  {/* Order Header (Clean Mobile Stacking without floating '|' pipes!) */}
                  <div className="bg-surface-container-low px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-3">
                      <div className="flex items-center justify-between sm:justify-start gap-2.5">
                        <span className="font-label-mono text-price-md font-bold text-primary">
                          #{ord.orderId}
                        </span>

                        {isCancelled ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-error font-label-mono text-[10px] sm:text-label-mono font-bold uppercase">
                            <span className="material-symbols-outlined text-[14px]">cancel</span>
                            CANCELLED ({ord.cancelledBy || "System"})
                          </span>
                        ) : isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container text-tertiary-fixed font-label-mono text-[10px] sm:text-label-mono font-bold uppercase">
                            <span className="material-symbols-outlined text-[14px]">
                              task_alt
                            </span>
                            COMPLETED • DELIVERED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-mono text-[10px] sm:text-label-mono font-bold uppercase">
                            <span className="material-symbols-outlined text-[14px] text-secondary-container">
                              local_shipping
                            </span>
                            {ord.status}
                          </span>
                        )}
                      </div>

                      <span className="hidden sm:inline text-outline">|</span>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-on-surface-variant">
                        <span>
                          Placed:{" "}
                          <strong className="text-on-surface font-medium">
                            {new Date(ord.createdAt || Date.now()).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </strong>
                        </span>
                        <span className="text-outline">•</span>
                        <span>{ord.paymentMethod}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-surface-container-high">
                      <div className="text-left sm:text-right mr-2">
                        <span className="font-label-mono text-[10px] text-outline uppercase block">
                          Order Total
                        </span>
                        <span
                          className={`font-price-lg text-xl sm:text-price-lg font-bold ${
                            isCancelled ? "line-through text-outline" : "text-primary"
                          }`}
                        >
                          {formatPrice(ord.totalAmount, currency)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {canCustomerCancel && (
                          <button
                            type="button"
                            onClick={() => setOrderToCancel(ord)}
                            className="px-3 py-2 rounded-xl bg-error-container/60 hover:bg-error hover:text-white text-on-error-container text-body-sm font-medium flex items-center gap-1.5 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">cancel</span>
                            <span>Cancel</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onDownloadSinglePDF(ord)}
                          className="px-3.5 py-2 rounded-xl bg-surface-container-highest hover:bg-surface-dim text-primary text-body-sm font-medium flex items-center gap-1.5 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            receipt_long
                          </span>
                          <span>Receipt PDF</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 sm:p-6 space-y-6">
                    {/* Cancelled Banner */}
                    {isCancelled && (
                      <div className="p-4 rounded-xl bg-[#fff1f2] border border-[#fecdd3] text-error flex items-start gap-3">
                        <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5">
                          report
                        </span>
                        <div className="space-y-1">
                          <div className="font-headline-sm font-bold text-error">
                            Order Cancelled by {ord.cancelledBy || "Admin"}
                          </div>
                          <p className="font-body-sm text-on-error-container">
                            <strong>Reason Provided:</strong>{" "}
                            {ord.cancelReason ||
                              "Order cancelled and stock returned to inventory."}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Completed Banner */}
                    {isCompleted && (
                      <div className="p-4 rounded-xl bg-[#ecfdf5] border border-tertiary-fixed text-on-tertiary-fixed-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="material-symbols-outlined text-[22px] text-on-tertiary-container shrink-0 mt-0.5">
                            verified
                          </span>
                          <div>
                            <div className="font-headline-sm font-bold text-on-tertiary-fixed">
                              Order Completed &amp; Handed to Consignee
                            </div>
                            <p className="font-body-sm text-on-tertiary-fixed-variant">
                              This order has been marked as Delivered and Completed. Your 24-Month
                              Aura Studio Hardware Warranty is now active.
                            </p>
                          </div>
                        </div>
                        <span className="font-label-mono text-label-mono bg-white px-3 py-1 rounded-full text-on-tertiary-container font-bold shrink-0 w-fit">
                          ✓ COMPLETED
                        </span>
                      </div>
                    )}

                    {/* Carrier Telemetry Strip */}
                    <div className="bg-surface-container-low/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start sm:items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            local_shipping
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-headline-sm font-bold text-primary">
                              {ord.carrier || "DHL Express Worldwide"}
                            </span>
                            <span className="font-label-mono text-[10px] sm:text-label-mono bg-surface-container px-2 py-0.5 rounded text-primary font-medium">
                              WAYBILL #{ord.waybill || "DHL-8849-9201-LK"}
                            </span>
                          </div>
                          <p className="font-body-sm text-on-surface-variant">
                            Consignee Destination:{" "}
                            <strong className="text-on-surface">{ord.shippingAddress}</strong>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* =========================================================
                        4-STEP VISUAL PROGRESS STEPPER (Bounded Track — Never Overflows!)
                       ========================================================= */}
                    {!isCancelled && (
                      <div className="relative py-2 overflow-hidden">
                        <div className="relative flex items-start justify-between w-full max-w-4xl mx-auto">
                          {/* Bounded Track Container strictly between Center of Step 1 (12.5%) and Step 4 (12.5%) */}
                          <div className="absolute left-[12.5%] right-[12.5%] top-5 h-1 bg-surface-container-high rounded-full overflow-hidden">
                            <div
                              className="h-full bg-on-tertiary-container transition-all duration-500 rounded-full"
                              style={{ width }}
                            ></div>
                          </div>

                          {[
                            {
                              idx: 1,
                              title: "Order Confirmed",
                              sub: "Received & Verified",
                              icon: "check",
                            },
                            {
                              idx: 2,
                              title: "Packed & Sealed",
                              sub: "Warehouse Processing",
                              icon: "inventory_2",
                            },
                            {
                              idx: 3,
                              title: "Out for Delivery",
                              sub: "Express Courier",
                              icon: "near_me",
                            },
                            {
                              idx: 4,
                              title: "Completed",
                              sub: "Delivered to Address",
                              icon: "task_alt",
                            },
                          ].map((s) => {
                            const done = step > s.idx || isCompleted;
                            const current = step === s.idx && !isCompleted;
                            return (
                              <div
                                key={s.idx}
                                className="flex flex-col items-center text-center relative z-10 w-1/4 px-1"
                              >
                                <div
                                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ring-4 transition-all ${
                                    done
                                      ? "bg-on-tertiary-container text-white ring-white shadow-sm"
                                      : current
                                      ? "bg-secondary-container text-white ring-secondary-fixed shadow-md"
                                      : "bg-surface-container-high text-outline ring-white"
                                  }`}
                                >
                                  <span className="material-symbols-outlined text-[18px] sm:text-[20px]">
                                    {done ? "check" : s.icon}
                                  </span>
                                </div>
                                <span
                                  className={`text-[11px] sm:text-body-sm leading-tight mt-2 ${
                                    done || current
                                      ? "font-bold text-primary"
                                      : "font-medium text-outline"
                                  }`}
                                >
                                  {s.title}
                                </span>
                                <span
                                  className={`text-[10px] sm:text-[11px] leading-tight mt-0.5 ${
                                    done
                                      ? "text-on-tertiary-container font-medium"
                                      : current
                                      ? "text-secondary-container font-semibold"
                                      : "text-outline"
                                  }`}
                                >
                                  {s.sub}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Ordered Items List */}
                    <div className="space-y-3 pt-2">
                      {(ord.items || []).map((item, idx) => (
                        <div
                          key={`${ord.orderId}-${idx}`}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-surface-container-low/40 hover:bg-surface-container-low rounded-xl gap-4 transition-colors"
                        >
                          <div className="flex items-center gap-3.5 w-full sm:w-auto">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-16 h-16 object-contain rounded-lg bg-white p-1.5 shrink-0"
                            />
                            <div className="space-y-0.5 min-w-0">
                              <span className="font-label-mono text-[10px] text-outline uppercase bg-surface-container px-1.5 py-0.5 rounded">
                                SKU: #{item.sku}
                              </span>
                              <h4 className="font-headline-sm text-base sm:text-headline-sm font-semibold text-primary truncate">
                                {item.title}
                              </h4>
                              <div className="flex items-center gap-3 text-body-sm text-on-surface-variant">
                                <span>
                                  Qty: <strong className="text-on-surface">{item.quantity}</strong>
                                </span>
                                <span>•</span>
                                <span className="font-price-md font-semibold text-primary">
                                  {formatPrice(item.price * item.quantity, currency)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                            <button
                              type="button"
                              onClick={() => onQuickViewProduct(findCatalogProduct(item))}
                              className="flex-1 sm:flex-initial justify-center px-3.5 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high text-primary text-body-sm font-medium flex items-center gap-1.5 transition-colors shadow-xs"
                            >
                              <span className="material-symbols-outlined text-[16px] text-secondary-container">
                                visibility
                              </span>
                              <span>Quick View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onBuyAgain(findCatalogProduct(item))}
                              className="flex-1 sm:flex-initial justify-center px-3.5 py-2 rounded-lg bg-primary hover:bg-inverse-surface text-white text-body-sm font-medium flex items-center gap-1.5 transition-all active:scale-[0.98]"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                replay
                              </span>
                              <span>Buy Again</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}