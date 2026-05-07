import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true, maxlength: 8000 },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: null },
    stock: { type: Number, default: 100, min: 0 },
    highlights: { type: [String], default: [] },
    deliveryNote: { type: String, default: "", maxlength: 500 },
    images: { type: [String], default: [] },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },
  },
  { timestamps: true },
);

productSchema.index({ shopId: 1, category: 1 });

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema);
