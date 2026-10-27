import React, { useRef } from "react";
import { useCommerce } from "./hooks/useCommerce.js";
import {
  downloadOrdersPDF,
  downloadOrdersExcel,
  downloadOrdersCSV,
} from "./services/commerceService.js";
import TopNavbar from "./components/layout/TopNavbar.jsx";
import MobileBottomBar from "./components/layout/MobileBottomBar.jsx";
import Footer from "./components/layout/Footer.jsx";
import BentoHero from "./components/storefront/BentoHero.jsx";
import CategoryFilterBar from "./components/storefront/CategoryFilterBar.jsx";
import ProductGrid from "./components/storefront/ProductGrid.jsx";
import CartDrawer from "./components/storefront/CartDrawer.jsx";
import OrdersAndTrackingView from "./components/orders/OrdersAndTrackingView.jsx";
import AuthView from "./components/auth/AuthView.jsx";
import SettingsView from "./components/settings/SettingsView.jsx";
import AdminStudioView from "./components/admin/AdminStudioView.jsx";
import QuickViewModal from "./components/ui/QuickViewModal.jsx";
import Toast from "./components/ui/Toast.jsx";

export default function App() {
  const {
    user,
    currency,
    setCurrency,
    activeView,
    setActiveView,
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
  } = useCommerce();

  const catalogGridRef = useRef(null);

  const flashProduct =
    products.find((p) => p.sku === "PRD-2026-002") || products[0] || null;

  const scrollToCatalog = () => {
    catalogGridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const lifetimeValue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

  const isAuthPage = activeView === "auth";

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen flex flex-col">
      <Toast toast={toast} onDismiss={dismissToast} />

      <QuickViewModal
        product={quickViewProduct}
        currency={currency}
        isAdmin={user?.role === "admin"}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={addToCart}
        onExpressBuy={() => setIsCartOpen(true)}
      />

<CartDrawer
        isOpen={isCartOpen}
        user={user}
        cart={cart}
        cartSummary={cartSummary}
        currency={currency}
        isPlacingOrder={isPlacingOrder}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />

      {/* Top Navigation Bar is now visible across all views including Login & Sign-Up */}
      <TopNavbar
        user={user}
        currency={currency}
        onCurrencyChange={setCurrency}
        activeView={activeView}
        onSelectView={setActiveView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartSummary={cartSummary}
        ordersCount={orders.length}
        isBackendLive={isBackendLive}
        latencyMs={latencyMs}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="w-full pt-[104px] sm:pt-[120px] bg-surface flex-1">
        {/* 1. STOREFRONT CATALOG VIEW */}
        {activeView === "storefront" && (
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-8 flex flex-col gap-10">
            <BentoHero
              flashProduct={flashProduct}
              currency={currency}
              onExploreClick={scrollToCatalog}
              onAddToCart={addToCart}
              onQuickView={setQuickViewProduct}
            />

            <div ref={catalogGridRef} className="flex flex-col gap-6 scroll-mt-32">
              <CategoryFilterBar
                totalCount={products.length}
                filteredCount={filteredProducts.length}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                inStockOnly={inStockOnly}
                onToggleInStock={() => setInStockOnly((p) => !p)}
                priceFilter={priceFilter}
                onPriceChange={setPriceFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                activeFilterCount={activeFilterCount}
                onClearFilters={clearAllFilters}
              />

              <ProductGrid
                products={filteredProducts}
                currency={currency}
                isAdmin={user?.role === "admin"}
                onAddToCart={addToCart}
                onQuickView={setQuickViewProduct}
                onClearFilters={clearAllFilters}
              />
            </div>
          </div>
        )}

        {/* 2. SPLIT-SCREEN AUTHENTICATION CONSOLE (Login & Sign-Up with Top Bar) */}
        {activeView === "auth" && (
          <AuthView
            isBackendLive={isBackendLive}
            latencyMs={latencyMs}
            onAuthenticate={handleAuthenticate}
            onContinueAsGuest={() => setActiveView("storefront")}
          />
        )}

        {/* 3. CUSTOMER ORDERS & LIVE TRACKING */}
        {activeView === "orders" && user && (
          <OrdersAndTrackingView
            user={user}
            orders={filteredOrders}
            allOrdersCount={orders.length}
            products={products}
            currency={currency}
            orderSearch={orderSearch}
            onOrderSearchChange={setOrderSearch}
            orderStatusFilter={orderStatusFilter}
            onOrderStatusFilterChange={setOrderStatusFilter}
            onQuickViewProduct={setQuickViewProduct}
            onBuyAgain={(prod) => addToCart(prod, 1, "Matte Obsidian", true)}
            onCustomerCancelOrder={handleCustomerCancelOrder}
            onDownloadSinglePDF={(ord) => {
              downloadOrdersPDF([ord], currency, `Official Receipt — #${ord.orderId}`);
              showToast("PDF Receipt Generated", `Receipt for #${ord.orderId} ready.`);
            }}
            onExportAllPDF={() => {
              downloadOrdersPDF(filteredOrders, currency);
              showToast("PDF Ledger Ready", "Complete order history PDF generated.");
            }}
            onExportExcel={() => {
              downloadOrdersExcel(filteredOrders, currency);
              showToast("Excel Exported", "Order history downloaded (.xls).");
            }}
            onExportCSV={() => {
              downloadOrdersCSV(filteredOrders, currency);
              showToast("CSV Exported", "Structured CSV order log downloaded.");
            }}
            onBackToShop={() => setActiveView("storefront")}
          />
        )}

        {/* 4. ACCOUNT PROFILE, SECURITY & PREFERENCES */}
        {activeView === "settings" && user && (
          <SettingsView
            user={user}
            ordersCount={orders.length}
            lifetimeValue={lifetimeValue}
            currency={currency}
            onSaveProfile={handleUpdateProfile}
            onSavePassword={handleUpdatePassword}
            onExportPDF={() => {
              downloadOrdersPDF(orders, currency);
              showToast("PDF Ledger Ready", "Consolidated PDF Receipt Book generated.");
            }}
            onExportExcel={() => {
              downloadOrdersExcel(orders, currency);
              showToast("Excel Exported", "Order history downloaded (.xls).");
            }}
            onExportCSV={() => {
              downloadOrdersCSV(orders, currency);
              showToast("CSV Exported", "Order history downloaded (.csv).");
            }}
            onClearOrders={handleClearMyOrders}
            onBackToStorefront={() => setActiveView("storefront")}
            onLogout={handleLogout}
          />
        )}

        {/* 5. ADMIN STUDIO CONSOLE */}
        {activeView === "admin" && user?.role === "admin" && (
          <AdminStudioView
            products={products}
            orders={orders}
            usersList={usersList}
            currency={currency}
            latencyMs={latencyMs}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleAdminUpdateOrderStatus}
            onUpdateUser={handleAdminUpdateUser}
            onDeleteUser={handleAdminDeleteUser}
            onDownloadOrderPDF={(ord) => {
              downloadOrdersPDF([ord], currency, `Admin Invoice — #${ord.orderId}`);
              showToast("Invoice Generated", `PDF invoice for #${ord.orderId} ready.`);
            }}
            onExportAllPDF={() => {
              downloadOrdersPDF(orders, currency, "Admin Store Fulfillment Report");
              showToast("Admin PDF Report", "Store fulfillment PDF generated.");
            }}
            onExportExcel={() => {
              downloadOrdersExcel(orders, currency);
              showToast("Admin Excel Report", "Store fulfillment .xls exported.");
            }}
            onExportCSV={() => {
              downloadOrdersCSV(orders, currency);
              showToast("Admin CSV Report", "Store fulfillment .csv exported.");
            }}
          />
        )}
      </main>

      <Footer />

      <MobileBottomBar
        activeView={activeView}
        user={user}
        cartCount={cartSummary.itemCount}
        onSelectView={setActiveView}
        onOpenCart={() => setIsCartOpen(true)}
      />
    </div>
  );
}