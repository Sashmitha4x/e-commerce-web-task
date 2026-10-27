import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0.01 },
    originalPrice: { type: Number, default: null },
    stock: { type: Number, required: true, min: 0, default: 10 },
    lowStockThreshold: { type: Number, default: 3 },
    rating: { type: Number, default: 4.9 },
    reviewsCount: { type: Number, default: 120 },
    badge: { type: String, default: "" },
    shortDesc: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, required: true },
    images: {
      type: [String],
      default: [],
      validate: [
        (arr) => arr.length <= 6,
        "A product can have a maximum of 6 studio photos.",
      ],
    },
    featured: { type: Boolean, default: false },
    specs: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, stock: -1 });

export default mongoose.model("Product", productSchema);