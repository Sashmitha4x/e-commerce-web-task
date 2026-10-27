import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, default: "Hardware" },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, required: true },
    variant: { type: String, default: "Matte Obsidian" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    paymentMethod: { type: String, default: "Credit Card (Stripe • 4242)" },
    carrier: { type: String, default: "DHL Express Worldwide" },
    waybill: { type: String, default: "DHL-8849-9201-LK" },
    status: {
      type: String,
      enum: [
        "Order Confirmed",
        "Processing",
        "Out for Delivery",
        "Completed",
        "Cancelled",
      ],
      default: "Order Confirmed",
    },
    cancelReason: { type: String, default: "", trim: true },
    cancelledBy: { type: String, default: "", trim: true },
    completedAt: { type: Date, default: null },
    // When true, hidden from the Customer's personal history but still visible in Admin Studio
    hiddenForCustomer: { type: Boolean, default: false },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    shippingCost: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);