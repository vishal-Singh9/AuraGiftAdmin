import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
    shopName: { type: String, default: "" },
  },
  { _id: false },
);

const shippingSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: "" },
    city: { type: String, required: true },
    region: { type: String, default: "" },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, default: "" },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: { type: [orderItemSchema], required: true },
    shipping: { type: shippingSchema, required: true },
    status: {
      type: String,
      enum: [
        "pending_payment",
        "paid",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending_payment",
      index: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "inr" },
    stripeCheckoutSessionId: { type: String, index: true },
    stripePaymentIntentId: { type: String },
    trackingNumber: { type: String, default: "" },
    provider: {
      type: String,
      enum: ["stripe", "razorpay", "manual"],
      default: "stripe",
    },
    razorpayOrderId: { type: String },
  },
  { timestamps: true },
);

orderSchema.index({ createdAt: -1 });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
