import { CURRENCIES, formatPrice, FALLBACK_PRODUCTS } from "../constants/commerceConstants.js";

const getApiRoots = () => {
  let raw = (import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1").trim();
  raw = raw.replace(/\/+$/, "");
  if (!raw.endsWith("/api/v1")) raw = `${raw}/api/v1`;
  return {
    PRODUCTS_URL: `${raw}/products`,
    ORDERS_URL: `${raw}/orders`,
    AUTH_URL: `${raw}/auth`,
    HEALTH_URL: `${raw}/health`,
  };
};

const { PRODUCTS_URL, ORDERS_URL, AUTH_URL, HEALTH_URL } = getApiRoots();

const getAuthHeaders = () => {
  const token = localStorage.getItem("aura_token");
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
};

// Intercepts 401/403 ACCOUNT_SUSPENDED or ACCOUNT_REMOVED and auto-logs out the user immediately
const parseJsonSafe = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      message: text || `Server responded with status ${res.status}`,
    };
  }
};

const checkSuspendedOrRemoved = (res, json) => {
  if (
    (res.status === 403 || res.status === 401) &&
    (json?.code === "ACCOUNT_SUSPENDED" || json?.code === "ACCOUNT_REMOVED")
  ) {
    window.dispatchEvent(
      new CustomEvent("aura:force-logout", {
        detail: {
          title:
            json.code === "ACCOUNT_SUSPENDED"
              ? "Account Suspended by Admin"
              : "Account Removed",
          message:
            json.message ||
            "Your session has been terminated by an administrator.",
        },
      })
    );
  }
};

export const pingHealth = async () => {
  const start = performance.now();
  try {
    const res = await fetch(HEALTH_URL);
    if (!res.ok) throw new Error("Offline");
    const json = await parseJsonSafe(res);
    const isAtlasConnected = json.status === "Connected";
    return {
      live: isAtlasConnected,
      latency: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch {
    return { live: false, latency: null };
  }
};

export const fetchSessionStatus = async () => {
  const res = await fetch(`${AUTH_URL}/me`, { headers: getAuthHeaders() });
  const json = await parseJsonSafe(res);
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Session invalid");
  return json.user;
};

export const fetchStoreProducts = async () => {
  const start = performance.now();
  try {
    const res = await fetch(PRODUCTS_URL);
    if (!res.ok) throw new Error("API Offline");
    const json = await parseJsonSafe(res);
    return {
      data: json.data || FALLBACK_PRODUCTS,
      live: json.dbConnected === true,
      latency: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch {
    return { data: FALLBACK_PRODUCTS, live: false, latency: null };
  }
};

export const apiCreateProduct = async (payload) => {
  const res = await fetch(PRODUCTS_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await parseJsonSafe(res);
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to publish product");
  return json.data;
};

export const apiUpdateProduct = async (sku, payload) => {
  const res = await fetch(`${PRODUCTS_URL}/${encodeURIComponent(sku)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await parseJsonSafe(res);
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to update product");
  return json.data;
};

export const apiDeleteProduct = async (sku) => {
  const res = await fetch(`${PRODUCTS_URL}/${encodeURIComponent(sku)}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json = await parseJsonSafe(res);
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to delete product");
  return json;
};

export const fetchCustomerOrders = async (all = false) => {
  const url = all ? `${ORDERS_URL}?all=true` : ORDERS_URL;
  const res = await fetch(url, { headers: getAuthHeaders() });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to load orders");
  return json.data;
};

export const apiPlaceOrder = async (payload) => {
  const res = await fetch(ORDERS_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to place order");
  return json.data;
};

export const apiUpdateOrderStatus = async (orderId, status, cancelReason = "") => {
  const res = await fetch(`${ORDERS_URL}/${encodeURIComponent(orderId)}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status, cancelReason }),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to update status");
  return json.data;
};

export const apiCancelCustomerOrder = async (orderId, cancelReason) => {
  const res = await fetch(`${ORDERS_URL}/${encodeURIComponent(orderId)}/cancel`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cancelReason }),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to cancel order");
  return json.data;
};

export const apiClearMyOrders = async () => {
  const res = await fetch(`${ORDERS_URL}/clear`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to clear orders");
  return json;
};

export const apiAuth = async (endpoint, payload) => {
  const method = endpoint === "profile" || endpoint === "password" ? "PUT" : "POST";
  const res = await fetch(`${AUTH_URL}/${endpoint}`, {
    method,
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Authentication request failed");
  return json;
};

export const fetchAllUsersAdmin = async () => {
  const res = await fetch(`${AUTH_URL}/users`, { headers: getAuthHeaders() });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to load user accounts");
  return json.data;
};

export const apiAdminUpdateUser = async (id, payload) => {
  const res = await fetch(`${AUTH_URL}/users/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to update user");
  return json.data;
};

export const apiAdminDeleteUser = async (id) => {
  const res = await fetch(`${AUTH_URL}/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  checkSuspendedOrRemoved(res, json);
  if (!res.ok) throw new Error(json.message || "Failed to delete user");
  return json;
};

// PDF Receipt / Report Generator
export const downloadOrdersPDF = (
  orders,
  currency = "USD",
  title = "Official Order Receipt Ledger"
) => {
  const win = window.open("", "_blank", "width=980,height=780");
  if (!win) return;

  const ordersHtml = orders
    .map(
      (ord) => `
      <div class="order-box">
        <div class="order-head">
          <div>
            <strong>#${ord.orderId}</strong> • <span class="badge">${ord.status}</span>
            <div class="sub">Placed: ${new Date(
              ord.createdAt || Date.now()
            ).toLocaleDateString()} • Waybill: ${ord.waybill || "DHL-8849-9201-LK"}</div>
          </div>
          <div class="total">${formatPrice(ord.totalAmount, currency)}</div>
        </div>
        <div class="addr"><strong>Consignee:</strong> ${ord.customerName} (${
        ord.customerEmail || ""
      }) — ${ord.shippingAddress}</div>
        <table>
          <thead>
            <tr><th>SKU</th><th>Product</th><th>Qty</th><th style="text-align:right">Unit Price</th><th style="text-align:right">Line Total</th></tr>
          </thead>
          <tbody>
            ${(ord.items || [])
              .map(
                (i) => `
              <tr>
                <td class="mono">#${i.sku}</td>
                <td>${i.title}</td>
                <td class="mono">${i.quantity}</td>
                <td class="mono" style="text-align:right">${formatPrice(i.price, currency)}</td>
                <td class="mono" style="text-align:right"><strong>${formatPrice(
                  i.price * i.quantity,
                  currency
                )}</strong></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
    )
    .join("");

  win.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Aura_Order_Receipt_${new Date().toISOString().slice(0, 10)}</title>
        <style>
          body { font-family: 'Segoe UI', Inter, sans-serif; color: #1a1c1a; margin: 32px; background: #fff; }
          .top { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 14px; margin-bottom: 24px; }
          .logo { font-size: 24px; font-weight: 800; letter-spacing: -0.03em; }
          .logo span { color: #fd651e; }
          .order-box { border: 1px solid #d1d5db; border-radius: 10px; padding: 16px; margin-bottom: 18px; }
          .order-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 10px; }
          .badge { background: #ffdbce; color: #7f2b00; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; }
          .total { font-family: monospace; font-size: 20px; font-weight: 700; }
          .sub, .addr { font-size: 12px; color: #45464c; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
          th { background: #f4f3f1; text-align: left; padding: 8px; font-size: 10px; text-transform: uppercase; }
          td { padding: 8px; border-bottom: 1px solid #efeeeb; }
          .mono { font-family: monospace; }
        </style>
      </head>
      <body>
        <div class="top">
          <div>
            <div class="logo">AURA<span>.</span> by Auspify</div>
            <div class="sub">${title}</div>
          </div>
          <div style="text-align:right;font-size:12px;">
            <div>Generated: <strong>${new Date().toISOString().slice(0, 10)}</strong></div>
            <div>Currency: <strong>${currency}</strong></div>
          </div>
        </div>
        ${ordersHtml || "<p>No orders recorded in this ledger.</p>"}
        <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
      </body>
    </html>
  `);
  win.document.close();
};

export const downloadOrdersCSV = (orders, currency = "USD") => {
  const rate = CURRENCIES[currency]?.rate || 1;
  const headers = [
    "Order ID",
    "Status",
    "Customer",
    "Shipping Address",
    "Items Count",
    `Total (${currency})`,
    "Waybill",
  ];
  const rows = orders.map((o) =>
    [
      `"${o.orderId}"`,
      `"${o.status}"`,
      `"${o.customerName}"`,
      `"${String(o.shippingAddress || "").replace(/"/g, '""')}"`,
      (o.items || []).reduce((s, i) => s + i.quantity, 0),
      (Number(o.totalAmount || 0) * rate).toFixed(2),
      `"${o.waybill || "DHL-8849-9201-LK"}"`,
    ].join(",")
  );
  const blob = new Blob(["\uFEFF" + [headers.join(","), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Aura_Orders_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export const downloadOrdersExcel = (orders, currency = "USD") => {
  const rows = orders
    .map(
      (o) => `
      <tr>
        <td style="border:1px solid #cbd5e1;padding:6px;font-family:monospace;">#${o.orderId}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;font-weight:bold;">${o.status}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${o.customerName}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${o.shippingAddress}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${(o.items || [])
          .map((i) => `${i.title} (x${i.quantity})`)
          .join(", ")}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;font-family:monospace;font-weight:bold;">${formatPrice(
          o.totalAmount,
          currency
        )}</td>
      </tr>`
    )
    .join("");

  const html = `
    <html><head><meta charset="UTF-8"></head><body>
      <h2>Auspify Aura — Order Fulfillment Ledger (${currency})</h2>
      <table style="border-collapse:collapse;width:100%;">
        <thead>
          <tr style="background:#141b2b;color:#fff;">
            <th style="padding:8px;">Order ID</th>
            <th style="padding:8px;">Status</th>
            <th style="padding:8px;">Customer</th>
            <th style="padding:8px;">Destination</th>
            <th style="padding:8px;">Hardware Items</th>
            <th style="padding:8px;">Paid Total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </body></html>`;

  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Aura_Orders_${new Date().toISOString().slice(0, 10)}.xls`;
  a.click();
  URL.revokeObjectURL(url);
};