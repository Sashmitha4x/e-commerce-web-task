import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  fetchStoreProducts,
  fetchCustomerOrders,
  fetchAllUsersAdmin,
  fetchSessionStatus,
  apiAdminUpdateUser,
  apiAdminDeleteUser,
  apiPlaceOrder,
  apiCreateProduct,
  apiUpdateProduct,
  apiDeleteProduct,
  apiUpdateOrderStatus,
  apiCancelCustomerOrder,
  apiClearMyOrders,
  apiAuth,
  pingHealth,
} from "../services/commerceService.js";
import { FALLBACK_PRODUCTS } from "../constants/commerceConstants.js";

export function useCommerce() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("aura_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem("aura_currency") || "USD";
  });

  const [activeView, setActiveView] = useState(() => {
    const saved = localStorage.getItem("aura_user");
    const parsed = saved ? JSON.parse(saved) : null;
    return parsed?.role === "admin" ? "admin" : "storefront";
  });
  const [authNextAction, setAuthNextAction] = useState(null);

  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [orders, setOrders] = useState([]);
  const [usersList, setUsersList] = useState([]);

  // Anti-Double-Click Checkout Lock
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const checkoutLockRef = useRef(false);

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("aura_cart");
    if (saved) return JSON.parse(saved);
    return [
      {
        sku: "PRD-2026-001",
        title: "Sony WH-1000XM6 Studio ANC Headphones",
        category: "Audio & Studio",
        price: 399.0,
        quantity: 1,
        image: FALLBACK_PRODUCTS[0].image,
        variant: "Matte Obsidian",
      },
    ];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Storefront Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceFilter, setPriceFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("FEATURED");

  // Order History Filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");

  // Live Telemetry
  const [isBackendLive, setIsBackendLive] = useState(false);
  const [latencyMs, setLatencyMs] = useState(18);

  const [toast, setToast] = useState({
    visible: false,
    title: "",
    message: "",
    isError: false,
  });

  const showToast = useCallback((title, message, isError = false) => {
    setToast({ visible: true, title, message, isError });
  }, []);

  const dismissToast = useCallback(() => {
    setToast((p) => ({ ...p, visible: false }));
  }, []);

  // Listen for instant Force-Logout when Admin suspends or deletes this user
  useEffect(() => {
    const handleForcedLogout = (e) => {
      localStorage.removeItem("aura_token");
      localStorage.removeItem("aura_user");
      setUser(null);
      setOrders([]);
      setUsersList([]);
      setIsCartOpen(false);
      setActiveView("auth");
      showToast(
        e.detail?.title || "Account Suspended",
        e.detail?.message || "Your account was suspended by an administrator.",
        true
      );
    };
    window.addEventListener("aura:force-logout", handleForcedLogout);
    return () => window.removeEventListener("aura:force-logout", handleForcedLogout);
  }, [showToast]);

  useEffect(() => {
    if (!toast.visible) return;
    const timer = setTimeout(dismissToast, 4000);
    return () => clearTimeout(timer);
  }, [toast.visible, dismissToast]);

  useEffect(() => {
    localStorage.setItem("aura_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("aura_currency", currency);
  }, [currency]);

  const loadProducts = useCallback(async () => {
    const { data, live, latency } = await fetchStoreProducts();
    setProducts(data);
    setIsBackendLive(live);
    if (latency) setLatencyMs(latency);
  }, []);

  const loadOrdersAndUsers = useCallback(async () => {
    if (!user || !localStorage.getItem("aura_token")) {
      setOrders([]);
      setUsersList([]);
      return;
    }
    try {
      // Verify active user session status (triggers auto-logout if Admin suspended this user!)
      await fetchSessionStatus();
      const isAdmin = user.role === "admin";
      const data = await fetchCustomerOrders(isAdmin);
      setOrders(data);
      if (isAdmin) {
        const allUsers = await fetchAllUsersAdmin();
        setUsersList(allUsers);
      }
    } catch {
      // Handled by checkSuspendedOrRemoved interceptor
    }
  }, [user]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadOrdersAndUsers();
  }, [loadOrdersAndUsers]);

  // Gentle 5-second background sync (with overlap guard so backend never gets flooded)
  const isPollingRef = useRef(false);
  useEffect(() => {
    const interval = setInterval(async () => {
      if (isPollingRef.current) return;
      isPollingRef.current = true;
      try {
        const { live, latency } = await pingHealth();
        setIsBackendLive(live);
        if (latency) setLatencyMs(latency);
        await loadProducts();
        if (user && localStorage.getItem("aura_token")) {
          await loadOrdersAndUsers();
        }
      } finally {
        isPollingRef.current = false;
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [user, loadProducts, loadOrdersAndUsers]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim() !== "") count++;
    if (categoryFilter !== "ALL") count++;
    if (inStockOnly) count++;
    if (priceFilter !== "ALL") count++;
    if (sortBy !== "FEATURED") count++;
    return count;
  }, [searchQuery, categoryFilter, inStockOnly, priceFilter, sortBy]);

  const clearAllFilters = useCallback(() => {
    setSearchQuery("");
    setCategoryFilter("ALL");
    setInStockOnly(false);
    setPriceFilter("ALL");
    setSortBy("FEATURED");
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = products.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === "ALL" || p.category === categoryFilter;
      const matchesStock = !inStockOnly || p.stock > 0;

      let matchesPrice = true;
      if (priceFilter === "UNDER_200") matchesPrice = p.price < 200;
      else if (priceFilter === "200_600") matchesPrice = p.price >= 200 && p.price <= 600;
      else if (priceFilter === "OVER_600") matchesPrice = p.price > 600;

      return matchesSearch && matchesCategory && matchesStock && matchesPrice;
    });

    if (sortBy === "PRICE_ASC") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "PRICE_DESC") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "RATING") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, searchQuery, categoryFilter, inStockOnly, priceFilter, sortBy]);

  const cartSummary = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= 150 ? 0 : 18;
    const tax = Number((subtotal * 0.05).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));
    const freeShippingProgress = Math.min(100, Math.round((subtotal / 150) * 100));

    return { itemCount, subtotal, shipping, tax, total, freeShippingProgress };
  }, [cart]);

  const addToCart = useCallback(
    (product, qty = 1, variant = "Matte Obsidian", openDrawer = true) => {
      if (user?.role === "admin") {
        setActiveView("admin");
        showToast(
          "Admin Mode Active",
          "Switched to Admin Studio to manage this SKU. Admin accounts do not place customer orders."
        );
        return;
      }

      setCart((prev) => {
        const exists = prev.find((i) => i.sku === product.sku);
        if (exists) {
          return prev.map((i) =>
            i.sku === product.sku ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [
          ...prev,
          {
            sku: product.sku,
            title: product.title,
            category: product.category,
            price: product.price,
            quantity: qty,
            image: product.image,
            variant,
          },
        ];
      });
      if (openDrawer) setIsCartOpen(true);
      showToast("Added to Shopping Bag", `${product.title} (${qty}x) added to your bag.`);
    },
    [user, showToast]
  );

  const updateCartQty = useCallback((sku, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.sku === sku ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((sku) => {
    setCart((prev) => prev.filter((item) => item.sku !== sku));
  }, []);

  const handleNavigate = useCallback(
    (targetView) => {
      if ((targetView === "orders" || targetView === "settings") && !user) {
        setAuthNextAction(targetView);
        setActiveView("auth");
        showToast(
          "Sign In Required",
          "Please sign in or create an account to access your orders and settings.",
          true
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (targetView === "orders" && user?.role === "admin") {
        setActiveView("admin");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (targetView === "admin" && (!user || user.role !== "admin")) {
        showToast(
          "RBAC Access Denied",
          "Admin Studio is restricted to verified Admin accounts.",
          true
        );
        return;
      }
      setActiveView(targetView);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [user, showToast]
  );

  // Express Checkout with Strict Single-Flight Lock (Prevents Duplicate Orders on Multi-Click!)
  const handleCheckout = async ({ shippingAddress, paymentMethod }) => {
    if (checkoutLockRef.current || isPlacingOrder) return;

    if (!user) {
      setIsCartOpen(false);
      setAuthNextAction("checkout");
      setActiveView("auth");
      showToast(
        "Sign In Required to Order",
        "Please sign in or register your customer account to place your order.",
        true
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (user.role === "admin") {
      setIsCartOpen(false);
      setActiveView("admin");
      showToast(
        "Admin Account Restriction",
        "Admin accounts are for store management only and cannot place customer orders.",
        true
      );
      return;
    }

    if (cart.length === 0) {
      showToast("Bag is Empty", "Add at least one studio item before checking out.", true);
      return;
    }

    checkoutLockRef.current = true;
    setIsPlacingOrder(true);

    try {
      const createdOrder = await apiPlaceOrder({
        items: cart,
        shippingAddress,
        paymentMethod,
      });
      setOrders((prev) => [createdOrder, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      setActiveView("orders");
      showToast(
        `Order #${createdOrder.orderId} Confirmed!`,
        "Your order is now in 'Order Confirmed' status and awaiting warehouse dispatch."
      );
      loadProducts();
    } catch (err) {
      showToast("Checkout Error", err.message, true);
    } finally {
      checkoutLockRef.current = false;
      setIsPlacingOrder(false);
    }
  };

  const handleAuthenticate = async (mode, formPayload) => {
    try {
      const endpoint = mode === "signin" ? "login" : "register";
      const res = await apiAuth(endpoint, formPayload);
      localStorage.setItem("aura_token", res.token);
      localStorage.setItem("aura_user", JSON.stringify(res.user));
      setUser(res.user);
      if (res.user.currency) setCurrency(res.user.currency);

      if (res.user.role === "admin") {
        setIsCartOpen(false);
        setActiveView("admin");
        showToast(
          "Admin Studio Unlocked",
          `Welcome ${res.user.name}! Connected to the Storefront Operations & Fulfillment Console.`
        );
        setAuthNextAction(null);
        return true;
      }

      showToast(
        mode === "register" ? "Customer Account Created" : "Authenticated to Aura",
        `Welcome ${res.user.name}!`
      );

      if (authNextAction === "checkout") {
        setActiveView("storefront");
        setIsCartOpen(true);
      } else if (authNextAction === "orders") {
        setActiveView("orders");
      } else if (authNextAction === "settings") {
        setActiveView("settings");
      } else {
        setActiveView("storefront");
      }
      setAuthNextAction(null);
      return true;
    } catch (err) {
      showToast("Authentication Error", err.message, true);
      return false;
    }
  };

  const handleUpdateProfile = async (updates, toastTitle = "Account Settings Saved") => {
    const nextUser = { ...user, ...updates };
    setUser(nextUser);
    localStorage.setItem("aura_user", JSON.stringify(nextUser));
    if (updates.currency) setCurrency(updates.currency);

    try {
      const res = await apiAuth("profile", nextUser);
      setUser(res.user);
      localStorage.setItem("aura_user", JSON.stringify(res.user));
      showToast(toastTitle, "Your profile preferences are synchronized.");
    } catch {
      showToast(toastTitle, "Saved to your active profile session.");
    }
  };

  const handleUpdatePassword = async (currentPassword, newPassword) => {
    try {
      await apiAuth("password", { currentPassword, newPassword });
      showToast(
        "Passphrase Updated",
        "Your 256-bit cryptographic passphrase has been rotated."
      );
      return true;
    } catch (err) {
      showToast("Password Update Failed", err.message, true);
      return false;
    }
  };

  const handleClearMyOrders = async () => {
    try {
      await apiClearMyOrders();
      setOrders([]);
      showToast("Order Ledger Cleared", "All personal order records have been purged.");
    } catch (err) {
      showToast("Clear Failed", err.message, true);
    }
  };

  const handleCustomerCancelOrder = async (orderId, cancelReason) => {
    try {
      const updated = await apiCancelCustomerOrder(orderId, cancelReason);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? updated : o))
      );
      await loadProducts();
      showToast(
        `Order #${orderId} Cancelled`,
        "Your cancellation reason has been sent to Admin Studio and stock was restored.",
        true
      );
      return true;
    } catch (err) {
      showToast("Cancellation Failed", err.message, true);
      return false;
    }
  };

  const handleAdminUpdateOrderStatus = async (orderId, newStatus, cancelReason = "") => {
    try {
      const updated = await apiUpdateOrderStatus(orderId, newStatus, cancelReason);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? updated : o))
      );
      if (newStatus === "Cancelled") {
        await loadProducts();
        showToast(
          `Order #${orderId} Cancelled by Admin`,
          `Customer notified with reason: "${cancelReason}"`,
          true
        );
      } else if (newStatus === "Completed") {
        showToast(
          `Order #${orderId} Completed & Locked!`,
          "Order permanently marked as Completed in customer's account."
        );
      } else {
        showToast("Order Telemetry Updated", `Order #${orderId} moved to '${newStatus}'.`);
      }
      return true;
    } catch (err) {
      showToast("Update Failed", err.message, true);
      return false;
    }
  };

  const handleAdminUpdateUser = async (userId, updates) => {
    try {
      const updated = await apiAdminUpdateUser(userId, updates);
      setUsersList((prev) =>
        prev.map((u) => (String(u.id) === String(userId) ? updated : u))
      );
      showToast(
        updates.status === "Suspended"
          ? "Customer Account Suspended"
          : "Customer Account Updated",
        updates.status === "Suspended"
          ? `${updated.name}'s active session will be terminated automatically.`
          : `${updated.name}'s account details have been updated.`
      );
      return true;
    } catch (err) {
      showToast("User Update Failed", err.message, true);
      return false;
    }
  };

  const handleAdminDeleteUser = async (userId, userName) => {
    try {
      await apiAdminDeleteUser(userId);
      setUsersList((prev) => prev.filter((u) => String(u.id) !== String(userId)));
      await loadOrdersAndUsers();
      showToast(
        "Customer Account Removed",
        `Account for ${userName} has been permanently deleted.`,
        true
      );
      return true;
    } catch (err) {
      showToast("Delete Failed", err.message, true);
      return false;
    }
  };

  const handleSaveProduct = async (mode, productPayload) => {
    try {
      if (mode === "create") {
        const created = await apiCreateProduct(productPayload);
        setProducts((prev) => [created, ...prev]);
        showToast("Product Published", `${created.title} (#${created.sku}) is now live.`);
      } else {
        const updated = await apiUpdateProduct(productPayload.sku, productPayload);
        setProducts((prev) =>
          prev.map((p) => (p.sku === productPayload.sku ? { ...p, ...updated } : p))
        );
        showToast(
          "Catalog SKU Updated",
          `${productPayload.title} (#${productPayload.sku}) updated.`
        );
      }
      return true;
    } catch (err) {
      showToast("Catalog Error", err.message, true);
      return false;
    }
  };

  const handleDeleteProduct = async (sku) => {
    try {
      await apiDeleteProduct(sku);
      setProducts((prev) => prev.filter((p) => p.sku !== sku));
      showToast("Product Delisted", `SKU #${sku} removed from Aura Storefront.`, true);
    } catch (err) {
      showToast("Delete Failed", err.message, true);
    }
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem("aura_token");
    localStorage.removeItem("aura_user");
    setUser(null);
    setOrders([]);
    setUsersList([]);
    setActiveView("storefront");
    showToast("Signed Out", "You are now browsing Aura Storefront in Guest Mode.");
  }, [showToast]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.toLowerCase().trim();
    return orders.filter((ord) => {
      const matchesStatus =
        orderStatusFilter === "ALL" || ord.status === orderStatusFilter;
      const matchesQuery =
        !q ||
        ord.orderId.toLowerCase().includes(q) ||
        (ord.items || []).some((i) => i.title.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  return {
    user,
    currency,
    setCurrency,
    activeView,
    setActiveView: handleNavigate,
    products,
    filteredProducts,
    orders,
    filteredOrders,
    usersList,
    cart,
    cartSummary,
    isCartOpen,
    setIsCartOpen,
    isPlacingOrder,
    quickViewProduct,
    setQuickViewProduct,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    inStockOnly,
    setInStockOnly,
    priceFilter,
    setPriceFilter,
    sortBy,
    setSortBy,
    activeFilterCount,
    clearAllFilters,
    orderSearch,
    setOrderSearch,
    orderStatusFilter,
    setOrderStatusFilter,
    isBackendLive,
    latencyMs,
    toast,
    showToast,
    dismissToast,
    addToCart,
    updateCartQty,
    removeFromCart,
    handleCheckout,
    handleAuthenticate,
    handleUpdateProfile,
    handleUpdatePassword,
    handleClearMyOrders,
    handleCustomerCancelOrder,
    handleSaveProduct,
    handleDeleteProduct,
    handleAdminUpdateOrderStatus,
    handleAdminUpdateUser,
    handleAdminDeleteUser,
    handleLogout,
  };
}