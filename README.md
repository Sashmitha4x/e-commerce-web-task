# 🛍️ Full-Stack E-Commerce & Inventory

> **Full-Stack E-Commerce Website**  
> Built with the **MERN Stack** (MongoDB Atlas, Express.js, React 18, Node.js) and styled with the **Kinetic Atelier** design system (Tailwind CSS).

---

## 🔑 Evaluator Quick-Access & Role Credentials

This platform enforces strict **Role-Based Access Control (RBAC)** separating **Guests**, **Verified Customers**, and **Store Administrators**:

| Role | Access Method / Credentials | Capabilities |
| :--- | :--- | :--- |
| **1. Guest Visitor** | Open the site directly (Default) | Browse the flagship catalog, filter by category/price/stock, inspect multi-photo galleries in the Quick-View Modal, switch currencies (`USD`, `LKR`, `EUR`, `GBP`), and add items to the Shopping Bag. Prompted to sign in when placing an order. |
| **2. Customer Account** | Click **Sign In** $\rightarrow$ **Create Customer Account** | Place express orders, track live 4-stage shipments (`Order Confirmed` $\rightarrow$ `Packed & Sealed` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Completed`), cancel pending orders with a reason, download PDF receipts, and manage personal profile & delivery address settings. |
| **3. Store Admin** | **Email:** `admin@aura1.com`<br>**Passphrase:** `Admin@1234` | Full access to **Admin Studio**: publish/edit/delete products, upload **1 to 6 photos per product** directly from computer, manage the categorized Customer Order Fulfillment Queue, manage/suspend Customer Accounts, and export store reports in **PDF, Excel (`.xls`), and CSV**. |

---

## ✨ Core Features & Task 4 Requirements Coverage

### 1. Product Catalog & Storefront (`Step 1`)
- **Editorial Bento Hero:** Flagship collection showcase with live flash-drop countdown timer and instant spec inspection.
- **Multi-Dimensional Filtering & Sorting:** Filter by Category (`Audio & Studio`, `Workstation & Compute`, `Mechanical Keyboards`, `Displays & Lighting`), Stock Availability (`In Stock Only`), Price Range (`Under $200`, `$200–$600`, `$600+`), and Sort order (`Featured`, `Price: Low to High`, `Price: High to Low`, `Top Rated`), plus a one-click **Clear Filters** reset.
- **360° Pedestal Quick-View Modal:** Interactive **1 to 6 Photo Gallery** with thumbnail strip, technical specification matrix, finish selector, and quantity stepper.

### 2. Product Management APIs & Multi-Photo Upload (`Step 2`)
- **Auto-Generated Locked SKUs:** Automatically assigns sequential `#PRD-2026-XXX` SKU identifiers.
- **Computer Photo Upload (1 to 6 Photos per Item):** Upload up to 6 studio product photos directly from your computer (with client-side canvas optimization) or via remote URLs, and select any photo as the primary cover.
- **Real-Time Stock Reservation:** Placing an order automatically decrements available SKU stock; cancelling an order automatically restores stock.

### 3. Slide-Over Shopping Bag & Express Checkout (`Step 3`)
- **Live Cart Calculations:** Automatic subtotal, free express worldwide shipping threshold tracker (`$150+`), 5% estimated tax calculation, and multi-currency conversion (`USD $`, `LKR Rs.`, `EUR €`, `GBP £`).
- **Single-Flight Checkout Protection:** Anti-double-click lock and collision-proof `#ORD-2026-XXX` order ID generator.

### 4. Order Fulfillment & User Account Management (`Step 4`)
- **4-Stage Visual Package Tracker:** Real-time progress bar across `1. Order Confirmed`, `2. Packed & Sealed`, `3. Out for Delivery`, and `4. Completed (Delivered)`.
- **Permanent Completion Lock & Confirmation:** Marking an order as `Completed` requires Admin confirmation and permanently locks the finalized status.
- **Two-Way Cancellation with Reason Sync:** Both Admins and Customers can cancel eligible orders by selecting or typing a reason, which syncs across windows in real time and restores inventory stock.
- **Admin Customer Account Governance:** View registered customer profiles, order counts, and lifetime spend; edit customer details; or suspend/reactivate accounts (suspending a logged-in user automatically terminates their active session).
- **Multi-Format Telemetry Exports:** Export order ledgers and official tax receipts in **PDF**, **Excel (`.xls`)**, and **CSV**.

---

## 🛠️ Tech Stack & Security Architecture

- **Frontend:** React 18 (Vite), Tailwind CSS, Custom Portal Modals (`createPortal`), Custom Responsive Select Popovers (`AuraSelect`), HTML5 Canvas Image Compression.
- **Backend:** Node.js, Express.js, Mongoose ODM, MongoDB Atlas (with automatic DNS-resilient IPv4 resolution and In-Memory fail-safe engine).
- **Security:**
  - `bcryptjs` (12-round salt password hashing)
  - `jsonwebtoken` (Stateless 256-bit JWT authentication + real-time suspension verification)
  - `helmet` (HTTP security headers)
  - `express-rate-limit` (API abuse protection)
  - Custom NoSQL injection & XSS request sanitizer (`security.js`)

---

## 📂 Project Directory Structure

```text
E-Commerce Website/
├── client/                         # React + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/              # AdminStudioView (Inventory, Orders, Customer Accounts)
│   │   │   ├── auth/               # AuthView (Split-screen Sign In & Customer Registration)
│   │   │   ├── layout/             # TopNavbar, MobileBottomBar, Footer
│   │   │   ├── orders/             # OrdersAndTrackingView (4-step tracker & receipts)
│   │   │   ├── settings/           # SettingsView (Profile, Address, Currency, Password)
│   │   │   ├── storefront/         # BentoHero, CategoryFilterBar, ProductGrid, CartDrawer
│   │   │   └── ui/                 # QuickViewModal, AuraSelect, ExportDropdown, Toast
│   │   ├── constants/              # Currencies, Categories, Initial Catalog Data
│   │   ├── hooks/                  # useCommerce (State, Polling Sync, Cart & Auth Logic)
│   │   ├── services/               # REST API Client & PDF/Excel/CSV Generators
│   │   └── App.jsx
│   └── vercel.json
└── server/                         # Node.js + Express + MongoDB Backend API
    ├── src/
    │   ├── config/                 # db.js (MongoDB Atlas connection pool + DNS resolver)
    │   ├── controllers/            # authController, productController, orderController
    │   ├── middleware/             # authMiddleware (RBAC + Suspension Check), security.js
    │   ├── models/                 # User.js, Product.js, Order.js
    │   ├── routes/                 # authRoutes, productRoutes, orderRoutes
    │   └── server.js
    └── vercel.json
```

---

## 🔌 REST API Endpoints Summary

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Cluster health & latency telemetry |
| `GET` | `/api/v1/products` | Public | Fetch all storefront products |
| `POST` | `/api/v1/products` | Admin (`JWT`) | Publish a new product SKU with 1–6 photos |
| `PUT` | `/api/v1/products/:sku` | Admin (`JWT`) | Update product price, stock, specs, or photos |
| `DELETE` | `/api/v1/products/:sku` | Admin (`JWT`) | Remove product SKU from storefront |
| `POST` | `/api/v1/auth/register` | Public | Register a verified Customer account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate Customer or Admin |
| `GET` | `/api/v1/auth/me` | Auth (`JWT`) | Verify active session & account status |
| `PUT` | `/api/v1/auth/profile` | Auth (`JWT`) | Update personal profile, address & currency |
| `PUT` | `/api/v1/auth/password` | Auth (`JWT`) | Rotate master passphrase |
| `GET` | `/api/v1/auth/users` | Admin (`JWT`) | List all registered customer accounts |
| `PUT` | `/api/v1/auth/users/:id` | Admin (`JWT`) | Edit customer details or Suspend/Activate account |
| `DELETE` | `/api/v1/auth/users/:id` | Admin (`JWT`) | Delete customer account |
| `GET` | `/api/v1/orders` | Auth (`JWT`) | Get customer orders (or all orders for Admin) |
| `POST` | `/api/v1/orders` | Customer (`JWT`) | Place a new order & deduct product stock |
| `PUT` | `/api/v1/orders/:orderId/status` | Admin (`JWT`) | Update order status or cancel with reason |
| `PUT` | `/api/v1/orders/:orderId/cancel` | Customer (`JWT`) | Cancel personal order with reason & restore stock |
| `DELETE` | `/api/v1/orders/clear` | Customer (`JWT`) | Clear personal order history view |

---