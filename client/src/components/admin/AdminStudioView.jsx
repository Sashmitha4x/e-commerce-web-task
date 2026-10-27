import React, { useState, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import {
  formatPrice,
  STORE_CATEGORIES,
  getInitials,
} from "../../constants/commerceConstants.js";
import ExportDropdown from "../ui/ExportDropdown.jsx";
import AuraSelect from "../ui/AuraSelect.jsx";

const generateNextSku = (products = []) => {
  const maxNum = products.reduce((max, p) => {
    const match = String(p.sku || "").match(/PRD-\d{4}-(\d+)/i);
    const num = match ? parseInt(match[1], 10) : 0;
    return num > max ? num : max;
  }, 0);
  return `PRD-2026-${String(maxNum + 1).padStart(3, "0")}`;
};

const ADMIN_CANCEL_PRESETS = [
  "Item out of stock at fulfillment warehouse",
  "Unable to verify consignee delivery address",
  "Payment authorization declined by gateway",
  "Customer requested order cancellation",
];

const CATEGORY_SELECT_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  ...STORE_CATEGORIES.filter((c) => c.id !== "ALL").map((c) => ({
    value: c.id,
    label: `${c.emoji ? c.emoji + " " : ""}${c.label}`,
  })),
];

const FORM_CATEGORY_OPTIONS = STORE_CATEGORIES.filter((c) => c.id !== "ALL").map((c) => ({
  value: c.id,
  label: `${c.emoji ? c.emoji + " " : ""}${c.label}`,
}));

const STOCK_SELECT_OPTIONS = [
  { value: "ALL", label: "All Stock Levels" },
  { value: "IN_STOCK", label: "In Stock (>3 units)" },
  { value: "LOW_STOCK", label: "Low Stock (≤3 units)" },
  { value: "OUT", label: "Out of Stock (0)" },
];

const ORDER_STATUS_OPTIONS = [
  { value: "Order Confirmed", label: "1. Order Confirmed" },
  { value: "Processing", label: "2. Processing (Packed)" },
  { value: "Out for Delivery", label: "3. Out for Delivery" },
  { value: "Completed", label: "4. Completed (Delivered) ✓" },
  { value: "Cancelled", label: "✕ Cancel Order..." },
];

const USER_STATUS_OPTIONS = [
  { value: "Active", label: "Active (Verified Access)" },
  { value: "Suspended", label: "Suspended (Login Blocked)" },
];

const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 720;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function AdminStudioView({
  products,
  orders,
  usersList = [],
  currency,
  latencyMs,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateUser,
  onDeleteUser,
  onDownloadOrderPDF,
  onExportAllPDF,
  onExportExcel,
  onExportCSV,
}) {
  const [studioSection, setStudioSection] = useState("ALL");

  // Inventory Filters
  const [adminSearch, setAdminSearch] = useState("");
  const [adminCatFilter, setAdminCatFilter] = useState("ALL");
  const [adminStockFilter, setAdminStockFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  // Order Fulfillment Tabs
  const [orderTab, setOrderTab] = useState("ACTIVE");
  const [orderQuery, setOrderQuery] = useState("");

  // User Management Search & Modals
  const [userSearch, setUserSearch] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);

  // Multi-Photo Product Form State (Starts with 0 photos for new products!)
  const fileInputRef = useRef(null);
  const [urlInput, setUrlInput] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [formMode, setFormMode] = useState("create");
  const [mobileFormOpen, setMobileFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    sku: generateNextSku(products),
    title: "",
    category: "Audio & Studio",
    price: "",
    originalPrice: "",
    stock: "12",
    lowStockThreshold: "3",
    images: [],
    featured: true,
    shortDesc: "Precision engineered studio hardware • 24-month warranty.",
  });

  // Modals
  const [productToDelete, setProductToDelete] = useState(null);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [adminCancelPreset, setAdminCancelPreset] = useState(ADMIN_CANCEL_PRESETS[0]);
  const [adminCustomReason, setAdminCustomReason] = useState("");
  const [isCancellingOrder, setIsCancellingOrder] = useState(false);

  const [orderToComplete, setOrderToComplete] = useState(null);
  const [isCompletingOrder, setIsCompletingOrder] = useState(false);

  const filteredInventory = useMemo(() => {
    const q = adminSearch.toLowerCase().trim();
    return products.filter((p) => {
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesCat = adminCatFilter === "ALL" || p.category === adminCatFilter;
      let matchesStock = true;
      if (adminStockFilter === "IN_STOCK") matchesStock = p.stock > 3;
      else if (adminStockFilter === "LOW_STOCK") matchesStock = p.stock > 0 && p.stock <= 3;
      else if (adminStockFilter === "OUT") matchesStock = p.stock === 0;
      return matchesQ && matchesCat && matchesStock;
    });
  }, [products, adminSearch, adminCatFilter, adminStockFilter]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredInventory.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedInventory = filteredInventory.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeOrdersList = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === "Order Confirmed" ||
          o.status === "Processing" ||
          o.status === "Out for Delivery"
      ),
    [orders]
  );
  const completedOrdersList = useMemo(
    () => orders.filter((o) => o.status === "Completed"),
    [orders]
  );
  const cancelledOrdersList = useMemo(
    () => orders.filter((o) => o.status === "Cancelled"),
    [orders]
  );

  const visibleOrders = useMemo(() => {
    let base = orders;
    if (orderTab === "ACTIVE") base = activeOrdersList;
    else if (orderTab === "COMPLETED") base = completedOrdersList;
    else if (orderTab === "CANCELLED") base = cancelledOrdersList;

    const q = orderQuery.toLowerCase().trim();
    if (!q) return base;
    return base.filter(
      (o) =>
        o.orderId.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q))
    );
  }, [
    orders,
    orderTab,
    activeOrdersList,
    completedOrdersList,
    cancelledOrdersList,
    orderQuery,
  ]);

  // Customer Accounts Only
  const enrichedUsers = useMemo(() => {
    const q = userSearch.toLowerCase().trim();
    return usersList
      .filter((u) => u.role === "customer")
      .map((u) => {
        const userOrders = orders.filter(
          (o) =>
            (o.customerEmail &&
              u.email &&
              o.customerEmail.toLowerCase() === u.email.toLowerCase()) ||
            String(o.user) === String(u.id)
        );
        const validSpend = userOrders
          .filter((o) => o.status !== "Cancelled")
          .reduce((s, o) => s + Number(o.totalAmount || 0), 0);
        return {
          ...u,
          ordersCount: userOrders.length,
          totalSpend: validSpend,
        };
      })
      .filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.phone && u.phone.toLowerCase().includes(q))
      );
  }, [usersList, orders, userSearch]);

  const grossRevenue = useMemo(() => {
    return orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);
  }, [orders]);

  const lowStockCount = products.filter(
    (p) => p.stock <= (p.lowStockThreshold || 3)
  ).length;

  const resetProductForm = () => {
    setFormMode("create");
    setUrlInput("");
    setPhotoError("");
    setFormData({
      sku: generateNextSku(products),
      title: "",
      category: "Audio & Studio",
      price: "",
      originalPrice: "",
      stock: "12",
      lowStockThreshold: "3",
      images: [],
      featured: true,
      shortDesc: "Precision engineered studio hardware • 24-month warranty.",
    });
  };

  const handleEditClick = (prod) => {
    setFormMode("edit");
    setUrlInput("");
    setPhotoError("");
    const existingGallery =
      Array.isArray(prod.images) && prod.images.length > 0
        ? prod.images
        : prod.image
        ? [prod.image]
        : [];

    setFormData({
      sku: prod.sku,
      title: prod.title,
      category: prod.category,
      price: String(prod.price),
      originalPrice: prod.originalPrice ? String(prod.originalPrice) : "",
      stock: String(prod.stock),
      lowStockThreshold: String(prod.lowStockThreshold || 3),
      images: existingGallery.slice(0, 6),
      featured: Boolean(prod.featured),
      shortDesc: prod.shortDesc || "",
    });
    if (window.innerWidth < 1280) {
      setMobileFormOpen(true);
    } else {
      document.getElementById("product-form-card")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleComputerFilesSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setPhotoError("");

    const remainingSlots = 6 - formData.images.length;
    if (remainingSlots <= 0) {
      setPhotoError("Maximum 6 photos reached. Remove a photo first to add another.");
      e.target.value = "";
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    try {
      const compressedList = await Promise.all(filesToProcess.map(compressImageFile));
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...compressedList].slice(0, 6),
      }));
    } catch {
      setPhotoError("Could not process one of the selected image files.");
    }
    e.target.value = "";
  };

  const handleAddImageUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (formData.images.length >= 6) {
      setPhotoError("Maximum 6 photos allowed per product.");
      return;
    }
    setPhotoError("");
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, clean].slice(0, 6),
    }));
    setUrlInput("");
  };

  const handleRemovePhotoAt = (idx) => {
    setPhotoError("");
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleSetPrimaryPhoto = (idx) => {
    setFormData((prev) => {
      const chosen = prev.images[idx];
      const rest = prev.images.filter((_, i) => i !== idx);
      return { ...prev, images: [chosen, ...rest] };
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.images || formData.images.length === 0) {
      setPhotoError("Please upload at least 1 product photo (up to 6 max).");
      return;
    }

    const cleanImages = formData.images.slice(0, 6);
    const payload = {
      sku: formMode === "create" ? generateNextSku(products) : formData.sku,
      title: formData.title.trim(),
      category: formData.category,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      stock: Number(formData.stock),
      lowStockThreshold: Number(formData.lowStockThreshold || 3),
      image: cleanImages[0],
      images: cleanImages,
      featured: Boolean(formData.featured),
      shortDesc: formData.shortDesc.trim() || "Aura Studio Certified Hardware",
    };
    const ok = await onSaveProduct(formMode, payload);
    if (ok) {
      resetProductForm();
      setMobileFormOpen(false);
    }
  };

  const handleStatusSelectChange = (ord, nextStatus) => {
    if (nextStatus === ord.status) return;
    if (nextStatus === "Cancelled") {
      setOrderToCancel(ord);
      setAdminCancelPreset(ADMIN_CANCEL_PRESETS[0]);
      setAdminCustomReason("");
    } else if (nextStatus === "Completed") {
      setOrderToComplete(ord);
    } else {
      onUpdateOrderStatus(ord.orderId, nextStatus);
    }
  };

  const handleConfirmCompleteOrder = async () => {
    if (!orderToComplete) return;
    setIsCompletingOrder(true);
    await onUpdateOrderStatus(orderToComplete.orderId, "Completed");
    setIsCompletingOrder(false);
    setOrderToComplete(null);
  };

  const handleConfirmAdminCancel = async (e) => {
    e.preventDefault();
    if (!orderToCancel) return;
    const reason =
      adminCancelPreset === "CUSTOM" ? adminCustomReason.trim() : adminCancelPreset;
    if (!reason) return;

    setIsCancellingOrder(true);
    await onUpdateOrderStatus(orderToCancel.orderId, "Cancelled", reason);
    setIsCancellingOrder(false);
    setOrderToCancel(null);
  };

  const hasActiveInventoryFilters =
    adminSearch.trim() !== "" || adminCatFilter !== "ALL" || adminStockFilter !== "ALL";

  const renderProductForm = (isMobile = false) => (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-space-sm mt-space-xs">
      <div className="bg-surface-container rounded-lg p-space-sm flex items-center justify-between">
        <div className="flex items-center gap-space-xs text-on-surface-variant">
          <span className="material-symbols-outlined text-[18px]">lock</span>
          <span className="font-label-mono text-label-mono font-semibold text-on-surface">
            #{formMode === "create" ? generateNextSku(products) : formData.sku}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-label-mono text-[10px] font-semibold uppercase">
          {formMode === "create" ? "Auto-Generated" : "Editing SKU"}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
          Product Title
        </label>
        <input
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Sennheiser HD 800S Studio Headphones"
          className="w-full h-10 px-3 bg-surface-container rounded-xl font-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Custom Responsive Category Dropdown */}
      <AuraSelect
        label="Catalog Category"
        value={formData.category}
        onChange={(val) => setFormData({ ...formData, category: val })}
        options={FORM_CATEGORY_OPTIONS}
        icon="category"
      />

      <div className="grid grid-cols-2 gap-space-sm">
        <div className="flex flex-col gap-1">
          <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
            Retail Price (USD)
          </label>
          <input
            type="number"
            step="0.01"
            min="1"
            required
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="399.00"
            className="w-full h-10 px-3 bg-surface-container rounded-xl font-price-md text-on-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
            Original ($)
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.originalPrice}
            onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
            placeholder="449.00"
            className="w-full h-10 px-3 bg-surface-container rounded-xl font-price-md text-outline focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-space-sm">
        <div className="flex flex-col gap-1">
          <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
            Stock Units
          </label>
          <input
            type="number"
            min="0"
            required
            value={formData.stock}
            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
            className="w-full h-10 px-3 bg-surface-container rounded-xl font-label-mono text-on-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
            Low Threshold
          </label>
          <input
            type="number"
            min="1"
            value={formData.lowStockThreshold}
            onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
            className="w-full h-10 px-3 bg-surface-container rounded-xl font-label-mono text-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Multi-Photo Studio Uploader (Starts Empty for New Products!) */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center justify-between">
          <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
            Studio Photos (1 to 6 Max)
          </label>
          <span className="font-label-mono text-[10px] px-2 py-0.5 rounded-full bg-surface-container text-primary font-semibold">
            {formData.images.length} / 6 Photos
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleComputerFilesSelect}
          className="hidden"
        />

        <button
          type="button"
          disabled={formData.images.length >= 6}
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-2.5 px-3 rounded-xl border border-dashed border-primary/40 bg-surface-container-low hover:bg-surface-container disabled:opacity-40 text-primary font-body-sm font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px] text-secondary-container">
            add_photo_alternate
          </span>
          <span>
            {formData.images.length >= 6
              ? "Maximum 6 Photos Added"
              : "Upload Photos from Computer (Select 1–6)"}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Optional: Paste image URL & click + Add"
            className="flex-1 h-9 px-3 bg-surface-container rounded-xl font-label-mono text-[11px] text-on-surface focus:outline-none"
          />
          <button
            type="button"
            disabled={!urlInput.trim() || formData.images.length >= 6}
            onClick={handleAddImageUrl}
            className="h-9 px-3 rounded-xl bg-surface-container-high hover:bg-primary hover:text-white text-primary font-label-mono text-[11px] font-semibold disabled:opacity-40 transition-colors shrink-0"
          >
            + Add URL
          </button>
        </div>

        {photoError && (
          <span className="text-[11px] text-error font-medium">{photoError}</span>
        )}

        {formData.images.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {formData.images.map((imgSrc, idx) => (
              <div
                key={idx}
                className={`relative aspect-square rounded-xl overflow-hidden bg-surface-container-low border-2 p-1.5 flex items-center justify-center group ${
                  idx === 0 ? "border-secondary-container" : "border-outline-variant/30"
                }`}
              >
                <img
                  src={imgSrc}
                  alt={`Studio Angle ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
                {idx === 0 ? (
                  <span className="absolute bottom-1 left-1 right-1 text-center bg-secondary-container text-white font-label-mono text-[8px] py-0.5 rounded uppercase font-bold">
                    Main Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetPrimaryPhoto(idx)}
                    className="opacity-0 group-hover:opacity-100 absolute bottom-1 left-1 right-1 bg-primary/90 text-white font-label-mono text-[8px] py-0.5 rounded uppercase transition-opacity"
                  >
                    Set Cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePhotoAt(idx)}
                  className="w-5 h-5 rounded-full bg-error text-white flex items-center justify-center absolute top-1 right-1 shadow-xs"
                  title="Remove Photo"
                >
                  <span className="material-symbols-outlined text-[12px]">close</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-label-mono text-label-mono text-on-surface-variant uppercase">
          Key Specification Summary
        </label>
        <textarea
          rows="2"
          value={formData.shortDesc}
          onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
          className="w-full p-2.5 bg-surface-container rounded-xl font-body-sm text-on-surface focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-space-xs pt-space-xs">
        <button
          type="submit"
          className="w-full py-3 px-space-md rounded-xl bg-primary hover:bg-primary-container text-on-primary font-body-md font-medium transition-all shadow-sm flex items-center justify-center gap-space-xs"
        >
          <span>
            {formMode === "create" ? "Publish Product to Storefront" : "Save SKU Changes"}
          </span>
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
        <button
          type="button"
          onClick={isMobile ? () => setMobileFormOpen(false) : resetProductForm}
          className="w-full py-2 px-space-md rounded-xl bg-surface-container hover:bg-surface-container-highest text-on-surface-variant font-body-md transition-colors text-center"
        >
          {isMobile ? "Cancel" : "Reset Form"}
        </button>
      </div>
    </form>
  );

  return (
    <>
      {/* MODAL 1: CONFIRM MARK ORDER AS COMPLETED */}
      {orderToComplete &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-primary/45 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => !isCompletingOrder && setOrderToComplete(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-full bg-tertiary-container text-tertiary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]">task_alt</span>
                </div>
                <div>
                  <h3 className="font-headline-sm font-bold text-primary">
                    Complete &amp; Lock Order #{orderToComplete.orderId}?
                  </h3>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    Are you sure you want to mark{" "}
                    <strong>{orderToComplete.customerName}&apos;s</strong> order as{" "}
                    <strong>Completed (Delivered)</strong>? Once completed, this order is
                    permanently finalized and cannot be changed back to processing.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-low p-3.5 rounded-xl flex items-center justify-between text-body-sm">
                <span className="text-on-surface-variant">Consignment Total:</span>
                <span className="font-price-md font-bold text-primary">
                  {formatPrice(orderToComplete.totalAmount, currency)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isCompletingOrder}
                  onClick={() => setOrderToComplete(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isCompletingOrder}
                  onClick={handleConfirmCompleteOrder}
                  className="px-4 py-2 rounded-xl bg-on-tertiary-container hover:opacity-95 text-white font-body-sm font-semibold shadow-sm flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[17px]">check_circle</span>
                  <span>
                    {isCompletingOrder ? "Completing..." : "Yes, Mark as Completed"}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* MODAL 2: ADMIN ORDER CANCELLATION REASON MODAL */}
      {orderToCancel &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-primary/45 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => !isCancellingOrder && setOrderToCancel(null)}
          >
            <form
              onSubmit={handleConfirmAdminCancel}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">report</span>
                </div>
                <div>
                  <h3 className="font-headline-sm font-bold text-primary">
                    Cancel Customer Order #{orderToCancel.orderId}?
                  </h3>
                  <p className="font-body-sm text-on-surface-variant mt-0.5">
                    Customer: <strong>{orderToCancel.customerName}</strong>. Select or type a
                    cancellation reason below—this will be shown on the customer&apos;s order page.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-label-mono text-[11px] uppercase text-outline font-semibold">
                  Cancellation Reason (Shown to Customer)
                </label>
                {ADMIN_CANCEL_PRESETS.map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-body-sm ${
                      adminCancelPreset === r
                        ? "border-primary bg-surface-container-low font-medium text-primary"
                        : "border-outline-variant/30 hover:bg-surface-container-low/50 text-on-surface-variant"
                    }`}
                  >
                    <input
                      type="radio"
                      name="adminCancelReason"
                      checked={adminCancelPreset === r}
                      onChange={() => setAdminCancelPreset(r)}
                      className="accent-black"
                    />
                    <span>{r}</span>
                  </label>
                ))}

                <label
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-body-sm ${
                    adminCancelPreset === "CUSTOM"
                      ? "border-primary bg-surface-container-low font-medium text-primary"
                      : "border-outline-variant/30 hover:bg-surface-container-low/50 text-on-surface-variant"
                  }`}
                >
                  <input
                    type="radio"
                    name="adminCancelReason"
                    checked={adminCancelPreset === "CUSTOM"}
                    onChange={() => setAdminCancelPreset("CUSTOM")}
                    className="accent-black"
                  />
                  <span>Write custom reason...</span>
                </label>

                {adminCancelPreset === "CUSTOM" && (
                  <textarea
                    rows="2"
                    required
                    value={adminCustomReason}
                    onChange={(e) => setAdminCustomReason(e.target.value)}
                    placeholder="Enter specific reason for the customer..."
                    className="w-full p-3 rounded-xl bg-surface-container-low text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isCancellingOrder}
                  onClick={() => setOrderToCancel(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isCancellingOrder}
                  className="px-4 py-2 rounded-xl bg-error text-white font-body-sm font-semibold shadow-sm"
                >
                  {isCancellingOrder ? "Updating..." : "Cancel Order & Notify Customer"}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* MODAL 3: DELETE PRODUCT CONFIRMATION MODAL */}
      {productToDelete &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-primary/45 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setProductToDelete(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">warning</span>
                </div>
                <div>
                  <h3 className="font-headline-sm font-semibold text-on-surface">
                    Remove Product from Storefront?
                  </h3>
                  <p className="font-body-md text-on-surface-variant mt-1">
                    Are you sure you want to delete{" "}
                    <span className="font-label-mono font-bold text-on-surface">
                      #{productToDelete.sku}
                    </span>
                    ? This will immediately delist the product from the Aura Storefront.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container rounded-xl p-4 flex items-center gap-4">
                <img
                  src={productToDelete.image}
                  alt={productToDelete.title}
                  className="w-14 h-14 object-contain rounded bg-white p-1 shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-headline-sm text-[15px] font-medium text-on-surface truncate">
                    {productToDelete.title}
                  </span>
                  <div className="flex items-center gap-2 font-label-mono text-label-mono text-outline mt-0.5">
                    <span>{formatPrice(productToDelete.price, currency)}</span>
                    <span>•</span>
                    <span className="text-secondary font-semibold">
                      Stock: {productToDelete.stock} units
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProductToDelete(null)}
                  className="px-5 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-body-md"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteProduct(productToDelete.sku);
                    setProductToDelete(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-error hover:bg-error/90 text-on-error font-body-md font-medium shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">delete_forever</span>
                  <span>Yes, Remove Product</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* MODAL 4: EDIT USER ACCOUNT MODAL (Uses Custom <AuraSelect />) */}
      {editingUser &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-primary/45 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setEditingUser(null)}
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onUpdateUser(editingUser.id, editingUser);
                setEditingUser(null);
              }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-center justify-between border-b border-surface-container pb-3">
                <div>
                  <h3 className="font-headline-sm font-bold text-primary">
                    Manage Customer Account
                  </h3>
                  <span className="font-label-mono text-label-mono text-outline">
                    {editingUser.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="font-label-mono text-[11px] uppercase text-outline block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingUser.name}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, name: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-surface-container-low rounded-xl text-body-md"
                  />
                </div>
                <div>
                  <label className="font-label-mono text-[11px] uppercase text-outline block mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={editingUser.phone || ""}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, phone: e.target.value })
                    }
                    placeholder="+94 71 234 5678"
                    className="w-full h-10 px-3 bg-surface-container-low rounded-xl text-body-md"
                  />
                </div>
                <div>
                  <label className="font-label-mono text-[11px] uppercase text-outline block mb-1">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    value={editingUser.streetAddress || ""}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, streetAddress: e.target.value })
                    }
                    placeholder="Street Address, City"
                    className="w-full h-10 px-3 bg-surface-container-low rounded-xl text-body-md"
                  />
                </div>

                <AuraSelect
                  label="Account Access Status"
                  value={editingUser.status || "Active"}
                  onChange={(status) => setEditingUser({ ...editingUser, status })}
                  options={USER_STATUS_OPTIONS}
                  icon="verified_user"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container text-on-surface font-body-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-white font-body-sm font-semibold"
                >
                  Save Customer Changes
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* MODAL 5: DELETE USER CONFIRMATION MODAL */}
      {userToDelete &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] bg-primary/45 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setUserToDelete(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/40 flex flex-col gap-4 animate-pop-in"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">person_remove</span>
                </div>
                <div>
                  <h3 className="font-headline-sm font-bold text-primary">
                    Remove Customer Account?
                  </h3>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    Are you sure you want to permanently remove{" "}
                    <strong>{userToDelete.name}</strong> ({userToDelete.email})?
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setUserToDelete(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container text-on-surface font-body-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteUser(userToDelete.id, userToDelete.name);
                    setUserToDelete(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-error text-white font-body-sm font-semibold"
                >
                  Yes, Delete Account
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Mobile Slide-Up Product Form Drawer */}
      {mobileFormOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="xl:hidden fixed inset-0 z-[100] bg-primary/45 backdrop-blur-sm flex flex-col justify-end"
            onClick={() => setMobileFormOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-t-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-up"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-surface-container">
                <span className="font-headline-sm font-bold text-primary">
                  {formMode === "create" ? "Publish New Product" : "Edit Catalog SKU"}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFormOpen(false)}
                  className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              {renderProductForm(true)}
            </div>
          </div>,
          document.body
        )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-space-lg animate-fade-up">
        <div className="flex flex-col w-full pb-space-xl">
          {/* Top Operational Context Banner */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-6">
            <div className="flex flex-col gap-space-xs">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-mono text-label-mono uppercase tracking-wider">
                <span>Admin Studio</span>
                <span className="opacity-40">/</span>
                <span className="text-secondary font-semibold">
                  Inventory, Order Fulfillment &amp; Customer Accounts
                </span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-headline-lg text-on-surface tracking-tight">
                Storefront Operations &amp; Management Console
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <ExportDropdown
                label="Export Report"
                onPDF={onExportAllPDF}
                onExcel={onExportExcel}
                onCSV={onExportCSV}
              />

              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  if (window.innerWidth < 1280) {
                    setMobileFormOpen(true);
                  } else {
                    document
                      .getElementById("product-form-card")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary-container hover:bg-secondary text-on-secondary font-body-sm font-medium transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                <span>+ Add New Product</span>
              </button>
            </div>
          </div>

          {/* Admin Section Navigation Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-6 pb-1">
            {[
              { id: "ALL", label: "All Studio Operations", icon: "dashboard" },
              {
                id: "INVENTORY",
                label: `Catalog Inventory (${products.length})`,
                icon: "inventory_2",
              },
              {
                id: "ORDERS",
                label: `Order Fulfillment (${orders.length})`,
                icon: "local_shipping",
              },
              {
                id: "USERS",
                label: `Customer Accounts (${enrichedUsers.length})`,
                icon: "group",
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStudioSection(tab.id)}
                className={`px-4 py-2 rounded-full font-body-sm font-medium inline-flex items-center gap-2 shrink-0 transition-all ${
                  studioSection === tab.id
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-high border border-outline-variant/25"
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Bento KPI Metrics Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-xl">
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-space-xs mb-space-sm">
                <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
                  Gross Store Revenue
                </span>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-mono text-label-mono font-medium">
                  Net Active
                </span>
              </div>
              <div>
                <div className="font-price-lg text-price-lg text-on-surface font-semibold">
                  {formatPrice(grossRevenue, currency)}
                </div>
                <p className="font-body-sm text-outline mt-1">
                  Excludes {cancelledOrdersList.length} cancelled orders
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-space-xs mb-space-sm">
                <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
                  Active Storefront SKUs
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-mono text-label-mono font-medium">
                  {products.length - lowStockCount} In • {lowStockCount} Low
                </span>
              </div>
              <div>
                <div className="font-price-lg text-price-lg text-on-surface font-semibold">
                  {products.length} Products
                </div>
                <p className="font-body-sm text-outline mt-1">Up to 6 studio photos per SKU</p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-space-xs mb-space-sm">
                <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
                  Order Fulfillment
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-secondary font-label-mono text-label-mono font-medium">
                  {activeOrdersList.length} Active
                </span>
              </div>
              <div>
                <div className="font-price-lg text-price-lg text-on-surface font-semibold">
                  {completedOrdersList.length} Completed
                </div>
                <p className="font-body-sm text-outline mt-1">
                  {activeOrdersList.length} in progress • {cancelledOrdersList.length} cancelled
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-space-xs mb-space-sm">
                <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
                  Customer Accounts
                </span>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-mono text-label-mono font-medium">
                  Verified Buyers
                </span>
              </div>
              <div>
                <div className="font-price-lg text-price-lg text-on-surface font-semibold">
                  {enrichedUsers.length} Customers
                </div>
                <p className="font-body-sm text-outline mt-1">
                  Isolated from Admin credentials
                </p>
              </div>
            </div>
          </section>

          {/* 12-Column Main Workspace Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
            {/* LEFT 8 COLUMNS */}
            <div className="xl:col-span-8 flex flex-col gap-space-xl min-w-0">
              {/* PANEL A: CATEGORIZED CUSTOMER ORDER FULFILLMENT QUEUE */}
              {(studioSection === "ALL" || studioSection === "ORDERS") && (
                <section className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 p-4 sm:p-space-lg flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
                        Customer Order Fulfillment Queue
                      </h2>
                      <p className="font-body-sm text-on-surface-variant">
                        Separated by fulfillment state so active dispatches, completed deliveries,
                        and cancelled orders stay organized.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 font-label-mono text-label-mono text-on-tertiary-container shrink-0">
                      <span className="w-2 h-2 rounded-full bg-on-tertiary-container animate-pulse"></span>
                      <span>LIVE CUSTOMER SYNC</span>
                    </div>
                  </div>

                  {/* Segmented Order Category Tabs + Search */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-surface-container">
                    <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl overflow-x-auto no-scrollbar">
                      <button
                        type="button"
                        onClick={() => setOrderTab("ACTIVE")}
                        className={`px-3 py-1.5 rounded-lg font-label-mono text-[11px] font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                          orderTab === "ACTIVE"
                            ? "bg-secondary-container text-white shadow-xs"
                            : "text-on-surface-variant hover:text-primary"
                        }`}
                      >
                        <span>🚚 Active Queue</span>
                        <span className="px-1.5 py-0.2 rounded-full bg-black/15">
                          {activeOrdersList.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOrderTab("COMPLETED")}
                        className={`px-3 py-1.5 rounded-lg font-label-mono text-[11px] font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                          orderTab === "COMPLETED"
                            ? "bg-on-tertiary-container text-white shadow-xs"
                            : "text-on-surface-variant hover:text-primary"
                        }`}
                      >
                        <span>✓ Completed</span>
                        <span className="px-1.5 py-0.2 rounded-full bg-black/15">
                          {completedOrdersList.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOrderTab("CANCELLED")}
                        className={`px-3 py-1.5 rounded-lg font-label-mono text-[11px] font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                          orderTab === "CANCELLED"
                            ? "bg-error text-white shadow-xs"
                            : "text-on-surface-variant hover:text-primary"
                        }`}
                      >
                        <span>✕ Cancelled</span>
                        <span className="px-1.5 py-0.2 rounded-full bg-black/15">
                          {cancelledOrdersList.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOrderTab("ALL")}
                        className={`px-3 py-1.5 rounded-lg font-label-mono text-[11px] font-semibold transition-all shrink-0 ${
                          orderTab === "ALL"
                            ? "bg-primary text-white shadow-xs"
                            : "text-on-surface-variant hover:text-primary"
                        }`}
                      >
                        All ({orders.length})
                      </button>
                    </div>

                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-[17px]">
                        search
                      </span>
                      <input
                        type="text"
                        value={orderQuery}
                        onChange={(e) => setOrderQuery(e.target.value)}
                        placeholder="Search #ORD or customer..."
                        className="h-9 pl-9 pr-3 bg-surface-container rounded-xl font-body-sm text-on-surface focus:outline-none w-full md:w-52"
                      />
                    </div>
                  </div>

                  {visibleOrders.length === 0 ? (
                    <div className="py-10 text-center bg-surface-container-low/50 rounded-xl text-on-surface-variant font-body-sm">
                      No orders in the{" "}
                      <strong className="text-primary">{orderTab}</strong> queue right now.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {visibleOrders.map((ord) => {
                        const isCancelled = ord.status === "Cancelled";
                        const isCompleted = ord.status === "Completed";
                        return (
                          <div
                            key={ord.orderId}
                            className={`p-4 rounded-xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                              isCancelled
                                ? "bg-[#fff1f2]/40 border-error/25"
                                : isCompleted
                                ? "bg-[#ecfdf5]/40 border-on-tertiary-container/30"
                                : "bg-surface-container-low/50 hover:bg-surface-container-low border-outline-variant/25"
                            }`}
                          >
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-label-mono text-price-md font-bold text-secondary">
                                  #{ord.orderId}
                                </span>
                                <span className="font-body-sm font-semibold text-primary">
                                  {ord.customerName}
                                </span>
                                <span className="font-label-mono text-[10px] bg-surface-container px-2 py-0.5 rounded text-outline truncate max-w-[200px]">
                                  {ord.customerEmail}
                                </span>
                                <span className="font-body-sm text-xs text-outline">
                                  • {new Date(ord.createdAt || Date.now()).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="font-body-sm text-on-surface-variant flex flex-wrap items-center gap-2">
                                <span className="font-medium text-on-surface">
                                  {(ord.items || []).reduce((s, i) => s + i.quantity, 0)} items:
                                </span>
                                <span className="truncate max-w-md">
                                  {(ord.items || [])
                                    .map((i) => `${i.title} (×${i.quantity})`)
                                    .join(", ")}
                                </span>
                              </div>

                              <div className="font-body-sm text-xs text-outline flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">
                                  location_on
                                </span>
                                <span className="truncate">{ord.shippingAddress}</span>
                              </div>

                              {isCancelled && ord.cancelReason && (
                                <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-error font-medium bg-error-container/50 px-2.5 py-1 rounded-lg">
                                  <span className="material-symbols-outlined text-[14px]">
                                    info
                                  </span>
                                  <span>
                                    Cancelled by {ord.cancelledBy || "Admin"}: &ldquo;
                                    {ord.cancelReason}&rdquo;
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-surface-container">
                              <div className="text-left lg:text-right mr-1">
                                <span className="font-label-mono text-[10px] text-outline uppercase block">
                                  Paid Total
                                </span>
                                <span
                                  className={`font-price-md font-bold ${
                                    isCancelled ? "line-through text-outline" : "text-primary"
                                  }`}
                                >
                                  {formatPrice(ord.totalAmount, currency)}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                {/* Locked Final Badge if Completed or Cancelled; Custom <AuraSelect /> if Active */}
                                {isCompleted ? (
                                  <span
                                    className="h-9 px-3.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed border border-on-tertiary-container/30 font-label-mono text-xs font-bold inline-flex items-center gap-1.5 select-none"
                                    title="Completed orders are permanently finalized"
                                  >
                                    <span className="material-symbols-outlined text-[15px]">
                                      lock
                                    </span>
                                    <span>Completed (Final)</span>
                                  </span>
                                ) : isCancelled ? (
                                  <span
                                    className="h-9 px-3.5 rounded-xl bg-error-container text-error border border-error/30 font-label-mono text-xs font-bold inline-flex items-center gap-1.5 select-none"
                                    title="Cancelled orders are permanently finalized"
                                  >
                                    <span className="material-symbols-outlined text-[15px]">
                                      lock
                                    </span>
                                    <span>Cancelled (Final)</span>
                                  </span>
                                ) : (
                                  <AuraSelect
                                    variant="status"
                                    align="right"
                                    value={ord.status}
                                    onChange={(nextStatus) =>
                                      handleStatusSelectChange(ord, nextStatus)
                                    }
                                    options={ORDER_STATUS_OPTIONS}
                                  />
                                )}

                                <button
                                  type="button"
                                  onClick={() => onDownloadOrderPDF(ord)}
                                  className="h-9 px-3 rounded-xl bg-surface-container hover:bg-surface-container-highest text-on-surface font-label-mono text-xs inline-flex items-center gap-1 transition-colors shrink-0"
                                  title="Download Order PDF Invoice"
                                >
                                  <span className="material-symbols-outlined text-[15px]">
                                    receipt_long
                                  </span>
                                  <span>PDF</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* ===============================================================
                  PANEL B: CATALOG INVENTORY MANAGER (Custom Dropdowns + Mobile Cards!)
                 =============================================================== */}
              {(studioSection === "ALL" || studioSection === "INVENTORY") && (
                <section className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 p-4 sm:p-space-lg flex flex-col">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-space-md">
                    <div>
                      <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
                        Catalog Inventory ({filteredInventory.length} SKUs)
                      </h2>
                      <p className="font-body-sm text-on-surface-variant">
                        Manage hardware pricing, stock levels, and multi-photo studio galleries.
                      </p>
                    </div>
                  </div>

                  {/* Mobile-Responsive Filter Bar using Custom <AuraSelect /> */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 py-space-md">
                    <div className="sm:col-span-5 relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-outline text-[18px]">
                        search
                      </span>
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => {
                          setAdminSearch(e.target.value);
                          setPage(1);
                        }}
                        placeholder="Filter by title, brand, or SKU..."
                        className="w-full h-10 pl-10 pr-3 bg-surface-container rounded-xl font-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary border border-outline-variant/25"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <AuraSelect
                        value={adminCatFilter}
                        onChange={(val) => {
                          setAdminCatFilter(val);
                          setPage(1);
                        }}
                        options={CATEGORY_SELECT_OPTIONS}
                        icon="category"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <AuraSelect
                        value={adminStockFilter}
                        onChange={(val) => {
                          setAdminStockFilter(val);
                          setPage(1);
                        }}
                        options={STOCK_SELECT_OPTIONS}
                        icon="inventory"
                      />
                    </div>

                    <div className="sm:col-span-1 flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          setAdminSearch("");
                          setAdminCatFilter("ALL");
                          setAdminStockFilter("ALL");
                          setPage(1);
                        }}
                        className={`h-10 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 w-full font-label-mono text-xs ${
                          hasActiveInventoryFilters
                            ? "bg-secondary-fixed text-secondary font-semibold"
                            : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                        }`}
                        title="Clear Inventory Filters"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          filter_alt_off
                        </span>
                        <span className="sm:hidden">Reset Filters</span>
                      </button>
                    </div>
                  </div>

                  {/* Desktop Table (md and up) */}
                  <div className="hidden md:block w-full overflow-x-auto">
                    <table className="w-full text-left font-body-md border-collapse">
                      <thead>
                        <tr className="bg-surface-container text-on-surface-variant font-label-mono text-label-mono uppercase tracking-wider">
                          <th className="py-3 px-4 font-medium rounded-l-lg">Product &amp; SKU</th>
                          <th className="py-3 px-4 font-medium">Category</th>
                          <th className="py-3 px-4 font-medium">Price ({currency})</th>
                          <th className="py-3 px-4 font-medium">Stock</th>
                          <th className="py-3 px-4 font-medium">Photos</th>
                          <th className="py-3 px-4 font-medium text-right rounded-r-lg">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-high/60">
                        {paginatedInventory.map((prod) => {
                          const isLow = prod.stock <= (prod.lowStockThreshold || 3);
                          const photoCount =
                            Array.isArray(prod.images) && prod.images.length > 0
                              ? prod.images.length
                              : 1;
                          return (
                            <tr
                              key={prod.sku}
                              className="hover:bg-surface-container-low transition-colors group"
                            >
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={prod.image}
                                    alt={prod.title}
                                    className="w-10 h-10 object-contain rounded bg-white p-1 shrink-0"
                                  />
                                  <div>
                                    <div className="font-headline-sm text-[15px] font-medium text-on-surface">
                                      {prod.title}
                                    </div>
                                    <span className="font-label-mono text-label-mono text-outline">
                                      #{prod.sku}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-body-sm text-on-surface-variant">
                                {prod.category}
                              </td>
                              <td className="py-3.5 px-4 font-price-md font-medium text-on-surface">
                                {formatPrice(prod.price, currency)}
                              </td>
                              <td
                                className={`py-3.5 px-4 font-label-mono text-label-mono ${
                                  isLow ? "text-secondary font-semibold" : "text-on-surface"
                                }`}
                              >
                                {prod.stock} units
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container font-label-mono text-[10px] text-primary font-semibold">
                                  <span className="material-symbols-outlined text-[12px]">
                                    photo_library
                                  </span>
                                  {photoCount}/6
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleEditClick(prod)}
                                    className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
                                    title="Edit SKU & Photos"
                                  >
                                    <span className="material-symbols-outlined text-[18px]">
                                      edit
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setProductToDelete(prod)}
                                    className="p-1.5 rounded hover:bg-error-container hover:text-error text-on-surface-variant transition-colors"
                                    title="Delete Product"
                                  >
                                    <span className="material-symbols-outlined text-[18px]">
                                      delete
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Inventory Cards (<768px — Never Cuts Off Horizontally!) */}
                  <div className="md:hidden flex flex-col gap-3">
                    {paginatedInventory.map((prod) => {
                      const isLow = prod.stock <= (prod.lowStockThreshold || 3);
                      const photoCount =
                        Array.isArray(prod.images) && prod.images.length > 0
                          ? prod.images.length
                          : 1;
                      return (
                        <div
                          key={prod.sku}
                          className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/25 flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={prod.image}
                                alt={prod.title}
                                className="w-12 h-12 object-contain rounded-lg bg-white p-1 shrink-0"
                              />
                              <div className="min-w-0">
                                <span className="font-label-mono text-[10px] text-outline block">
                                  #{prod.sku} • {prod.category}
                                </span>
                                <h4 className="font-headline-sm text-body-md font-semibold text-primary truncate">
                                  {prod.title}
                                </h4>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleEditClick(prod)}
                                className="p-2 rounded-lg bg-white text-primary shadow-xs"
                                title="Edit SKU"
                              >
                                <span className="material-symbols-outlined text-[17px]">
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setProductToDelete(prod)}
                                className="p-2 rounded-lg bg-error-container/70 text-error"
                                title="Delete SKU"
                              >
                                <span className="material-symbols-outlined text-[17px]">
                                  delete
                                </span>
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-surface-container-high text-xs">
                            <span className="font-price-md font-bold text-primary">
                              {formatPrice(prod.price, currency)}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white font-label-mono text-[10px] text-primary">
                                <span className="material-symbols-outlined text-[12px]">
                                  photo_library
                                </span>
                                {photoCount}/6
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full font-label-mono text-[10px] font-semibold ${
                                  isLow
                                    ? "bg-secondary-fixed text-secondary"
                                    : "bg-tertiary-fixed text-on-tertiary-fixed"
                                }`}
                              >
                                {prod.stock} units
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  <div className="flex items-center justify-between pt-space-md mt-space-sm text-on-surface-variant font-label-mono text-label-mono">
                    <span>
                      Page {currentPage} of {totalPages} ({filteredInventory.length} items)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* ===============================================================
                  PANEL C: REGISTERED CUSTOMER ACCOUNTS (Desktop Table + Mobile Cards)
                 =============================================================== */}
              {(studioSection === "ALL" || studioSection === "USERS") && (
                <section className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/25 p-4 sm:p-space-lg flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="font-headline-md text-headline-md text-on-surface font-semibold">
                        Registered Customer Accounts ({enrichedUsers.length})
                      </h2>
                      <p className="font-body-sm text-on-surface-variant">
                        Inspect customer profiles, order activity, delivery addresses, and manage
                        account access.
                      </p>
                    </div>

                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-[17px]">
                        search
                      </span>
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search customer name, email..."
                        className="h-9 pl-9 pr-3 bg-surface-container rounded-xl font-body-sm text-on-surface focus:outline-none w-full sm:w-64"
                      />
                    </div>
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block w-full overflow-x-auto">
                    <table className="w-full text-left font-body-md border-collapse">
                      <thead>
                        <tr className="bg-surface-container text-on-surface-variant font-label-mono text-label-mono uppercase tracking-wider">
                          <th className="py-3 px-4 font-medium rounded-l-lg">
                            Customer &amp; Email
                          </th>
                          <th className="py-3 px-4 font-medium">Phone &amp; Delivery Address</th>
                          <th className="py-3 px-4 font-medium">Orders &amp; Spend</th>
                          <th className="py-3 px-4 font-medium">Account Status</th>
                          <th className="py-3 px-4 font-medium text-right rounded-r-lg">
                            Manage
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-high/60">
                        {enrichedUsers.map((u) => {
                          const isSuspended = u.status === "Suspended";
                          return (
                            <tr
                              key={u.id}
                              className="hover:bg-surface-container-low transition-colors"
                            >
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-label-mono text-xs font-bold shrink-0">
                                    {getInitials(u.name)}
                                  </div>
                                  <div>
                                    <div className="font-headline-sm text-[15px] font-medium text-on-surface">
                                      {u.name}
                                    </div>
                                    <div className="font-label-mono text-label-mono text-outline">
                                      {u.email}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 font-body-sm text-on-surface-variant">
                                <div className="font-medium text-on-surface">
                                  {u.phone || "No phone added"}
                                </div>
                                <div className="text-xs text-outline truncate max-w-[200px]">
                                  {u.streetAddress || "No default address set"}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-label-mono text-xs font-semibold text-primary">
                                  {u.ordersCount} {u.ordersCount === 1 ? "Order" : "Orders"}
                                </div>
                                <div className="font-price-md text-xs text-secondary-container font-semibold">
                                  {formatPrice(u.totalSpend, currency)}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full font-label-mono text-[10px] font-semibold uppercase ${
                                    isSuspended
                                      ? "bg-error-container text-error"
                                      : "bg-tertiary-fixed text-on-tertiary-fixed"
                                  }`}
                                >
                                  {u.status || "Active"}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingUser({ ...u })}
                                    className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors"
                                    title="Edit Customer Account"
                                  >
                                    <span className="material-symbols-outlined text-[18px]">
                                      edit
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setUserToDelete(u)}
                                    className="p-1.5 rounded hover:bg-error-container hover:text-error text-on-surface-variant transition-colors"
                                    title="Delete Customer Account"
                                  >
                                    <span className="material-symbols-outlined text-[18px]">
                                      delete
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Customer Cards (<768px) */}
                  <div className="md:hidden flex flex-col gap-3">
                    {enrichedUsers.map((u) => {
                      const isSuspended = u.status === "Suspended";
                      return (
                        <div
                          key={u.id}
                          className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/25 flex flex-col gap-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-label-mono text-xs font-bold shrink-0">
                                {getInitials(u.name)}
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-headline-sm text-body-md font-semibold text-primary truncate">
                                  {u.name}
                                </h4>
                                <span className="font-label-mono text-[11px] text-outline block truncate">
                                  {u.email}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full font-label-mono text-[10px] font-semibold uppercase shrink-0 ${
                                isSuspended
                                  ? "bg-error-container text-error"
                                  : "bg-tertiary-fixed text-on-tertiary-fixed"
                              }`}
                            >
                              {u.status || "Active"}
                            </span>
                          </div>

                          <div className="text-xs text-on-surface-variant space-y-0.5">
                            <div>
                              <strong>Phone:</strong> {u.phone || "Not provided"}
                            </div>
                            <div className="truncate">
                              <strong>Address:</strong> {u.streetAddress || "Not provided"}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-surface-container-high">
                            <div className="font-label-mono text-xs">
                              <span className="font-bold text-primary">
                                {u.ordersCount} Orders
                              </span>{" "}
                              •{" "}
                              <span className="text-secondary-container font-bold">
                                {formatPrice(u.totalSpend, currency)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingUser({ ...u })}
                                className="p-1.5 rounded-lg bg-white text-primary shadow-xs"
                              >
                                <span className="material-symbols-outlined text-[17px]">
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setUserToDelete(u)}
                                className="p-1.5 rounded-lg bg-error-container/70 text-error"
                              >
                                <span className="material-symbols-outlined text-[17px]">
                                  delete
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT 4 COLUMNS: Sticky Docked Add/Edit Product Console */}
            <div className="hidden xl:block xl:col-span-4 sticky top-28">
              <section
                id="product-form-card"
                className="bg-surface-container-lowest rounded-2xl shadow-md border border-outline-variant/25 p-space-lg flex flex-col"
              >
                <div className="flex items-center justify-between pb-space-sm">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                      {formMode === "create" ? "Publish / Edit Product" : "Edit Catalog SKU"}
                    </h2>
                    <p className="font-body-sm text-on-surface-variant">
                      Upload 1 to 6 studio photos from your computer.
                    </p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary-container"></span>
                </div>
                {renderProductForm(false)}
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}