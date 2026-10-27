import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { isDbConnected } from "../config/db.js";
import { memoryProducts } from "./productController.js";

let memoryOrders = [];

const getNextOrderNumber = async () => {
  const allOrderIds = await Order.find({}, { orderId: 1 }).lean();
  let maxNum = 0;
  for (const doc of allOrderIds) {
    const match = String(doc.orderId || "").match(/ORD-\d{4}-(\d+)/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return maxNum + 1;
};

export const getMyOrders = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === "admin";

    if (isDbConnected()) {
      // Admin sees ALL orders; Customer only sees orders they haven't cleared from their personal view
      const filter = isAdmin
        ? {}
        : { user: req.user._id, hiddenForCustomer: { $ne: true } };
      const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
      return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders,
      });
    }

    const filtered = isAdmin
      ? memoryOrders
      : memoryOrders.filter(
          (o) => String(o.user) === String(req.user._id) && !o.hiddenForCustomer
        );
    res.status(200).json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (err) {
    next(err);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts manage store inventory and cannot place customer orders.",
      });
    }

    const { items, shippingAddress, paymentMethod } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your shopping bag is empty.",
      });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const shippingCost = subtotal >= 150 ? 0 : 18;
    const tax = Number((subtotal * 0.05).toFixed(2));
    const totalAmount = Number((subtotal + shippingCost + tax).toFixed(2));
    const waybill = `DHL-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(
      1000 + Math.random() * 9000
    )}-LK`;

    if (isDbConnected()) {
      const bulkOps = items.map((item) => ({
        updateOne: {
          filter: { sku: item.sku, stock: { $gte: item.quantity } },
          update: { $inc: { stock: -item.quantity } },
        },
      }));
      if (bulkOps.length > 0) {
        await Product.bulkWrite(bulkOps);
      }

      let nextNum = await getNextOrderNumber();
      let created = null;

      for (let attempt = 0; attempt < 5; attempt++) {
        const candidateId = `ORD-2026-${String(nextNum + attempt).padStart(3, "0")}`;
        try {
          created = await Order.create({
            user: req.user._id,
            orderId: candidateId,
            customerName: req.user.name,
            customerEmail: req.user.email,
            shippingAddress:
              shippingAddress ||
              req.user.streetAddress ||
              "42 Ward Place, Cinnamon Gardens, Colombo 07",
            paymentMethod: paymentMethod || "Credit Card (Stripe • 4242)",
            carrier: "DHL Express Worldwide",
            waybill,
            status: "Order Confirmed",
            hiddenForCustomer: false,
            items,
            subtotal,
            tax,
            shippingCost,
            totalAmount,
          });
          break;
        } catch (err) {
          if (err.code === 11000 && attempt < 4) {
            continue;
          }
          throw err;
        }
      }

      return res.status(201).json({ success: true, data: created });
    }

    const maxMemNum = memoryOrders.reduce((max, o) => {
      const m = String(o.orderId || "").match(/ORD-\d{4}-(\d+)/i);
      const n = m ? parseInt(m[1], 10) : 0;
      return n > max ? n : max;
    }, 0);
    const orderId = `ORD-2026-${String(maxMemNum + 1).padStart(3, "0")}`;

    items.forEach((item) => {
      const target = memoryProducts.find((p) => p.sku === item.sku);
      if (target && target.stock >= item.quantity) {
        target.stock -= item.quantity;
      }
    });

    const createdMem = {
      user: String(req.user._id),
      orderId,
      customerName: req.user.name,
      customerEmail: req.user.email,
      shippingAddress:
        shippingAddress ||
        req.user.streetAddress ||
        "42 Ward Place, Cinnamon Gardens, Colombo 07",
      paymentMethod: paymentMethod || "Credit Card (Stripe • 4242)",
      carrier: "DHL Express Worldwide",
      waybill,
      status: "Order Confirmed",
      cancelReason: "",
      cancelledBy: "",
      completedAt: null,
      hiddenForCustomer: false,
      items,
      subtotal,
      tax,
      shippingCost,
      totalAmount,
      createdAt: new Date().toISOString(),
    };
    memoryOrders = [createdMem, ...memoryOrders];
    res.status(201).json({ success: true, data: createdMem });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const orderId = req.params.orderId.toUpperCase();
    const { status, cancelReason } = req.body;

    if (status === "Cancelled" && (!cancelReason || !cancelReason.trim())) {
      return res.status(400).json({
        success: false,
        message: "A cancellation reason is required when cancelling an order.",
      });
    }

    if (isDbConnected()) {
      const existing = await Order.findOne({ orderId });
      if (!existing) {
        return res.status(404).json({ success: false, message: "Order not found." });
      }

      if (existing.status === "Completed" || existing.status === "Cancelled") {
        return res.status(400).json({
          success: false,
          message: `Order #${orderId} is already ${existing.status} and is permanently locked.`,
        });
      }

      if (status === "Cancelled") {
        const bulkRestore = (existing.items || []).map((item) => ({
          updateOne: {
            filter: { sku: item.sku },
            update: { $inc: { stock: item.quantity } },
          },
        }));
        if (bulkRestore.length > 0) await Product.bulkWrite(bulkRestore);

        existing.status = "Cancelled";
        existing.cancelReason = cancelReason.trim();
        existing.cancelledBy = "Admin";
      } else if (status === "Completed") {
        existing.status = "Completed";
        existing.completedAt = new Date();
      } else {
        existing.status = status;
      }

      await existing.save();
      return res.status(200).json({ success: true, data: existing });
    }

    const memTarget = memoryOrders.find((o) => o.orderId === orderId);
    if (!memTarget) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    if (memTarget.status === "Completed" || memTarget.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: `Order #${orderId} is already ${memTarget.status} and is permanently locked.`,
      });
    }

    if (status === "Cancelled") {
      (memTarget.items || []).forEach((item) => {
        const prod = memoryProducts.find((p) => p.sku === item.sku);
        if (prod) prod.stock += item.quantity;
      });
    }
    memTarget.status = status;
    memTarget.cancelReason = status === "Cancelled" ? cancelReason.trim() : "";
    memTarget.cancelledBy = status === "Cancelled" ? "Admin" : "";
    if (status === "Completed") memTarget.completedAt = new Date().toISOString();

    res.status(200).json({ success: true, data: memTarget });
  } catch (err) {
    next(err);
  }
};

export const cancelCustomerOrder = async (req, res, next) => {
  try {
    const orderId = req.params.orderId.toUpperCase();
    const { cancelReason } = req.body;

    if (!cancelReason || !cancelReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason for cancelling your order.",
      });
    }

    if (isDbConnected()) {
      const order = await Order.findOne({ orderId, user: req.user._id });
      if (!order) {
        return res.status(404).json({ success: false, message: "Order not found." });
      }
      if (order.status === "Completed" || order.status === "Cancelled") {
        return res.status(400).json({
          success: false,
          message: `Order cannot be cancelled because it is already ${order.status}.`,
        });
      }

      const bulkRestore = (order.items || []).map((item) => ({
        updateOne: {
          filter: { sku: item.sku },
          update: { $inc: { stock: item.quantity } },
        },
      }));
      if (bulkRestore.length > 0) await Product.bulkWrite(bulkRestore);

      order.status = "Cancelled";
      order.cancelReason = cancelReason.trim();
      order.cancelledBy = "Customer";
      await order.save();

      return res.status(200).json({ success: true, data: order });
    }

    const target = memoryOrders.find(
      (o) => o.orderId === orderId && String(o.user) === String(req.user._id)
    );
    if (!target) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    (target.items || []).forEach((item) => {
      const prod = memoryProducts.find((p) => p.sku === item.sku);
      if (prod) prod.stock += item.quantity;
    });
    target.status = "Cancelled";
    target.cancelReason = cancelReason.trim();
    target.cancelledBy = "Customer";

    res.status(200).json({ success: true, data: target });
  } catch (err) {
    next(err);
  }
};

// Soft-clears orders ONLY from the Customer's personal view — Admin Studio keeps all records!
export const clearMyOrders = async (req, res, next) => {
  try {
    if (isDbConnected()) {
      await Order.updateMany(
        { user: req.user._id },
        { $set: { hiddenForCustomer: true } }
      );
    } else {
      memoryOrders = memoryOrders.map((o) =>
        String(o.user) === String(req.user._id)
          ? { ...o, hiddenForCustomer: true }
          : o
      );
    }
    res.status(200).json({
      success: true,
      message: "Your personal order history view has been cleared.",
    });
  } catch (err) {
    next(err);
  }
};