import mongoose, { Schema, model, models } from "mongoose";

const AddressSchema = new Schema(
  {
    label: { type: String, default: "Home" },
    fullName: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: "" },
    city: { type: String, required: true },
    region: { type: String, default: "" },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, default: "" },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String },
  phone: { type: String, default: "" },
  role: {
    type: String,
    enum: ["customer", "vendor", "admin"],
    default: "customer",
  },
  addresses: { type: [AddressSchema], default: [] },
  isPremium: { type: Boolean, default: false },
  usageCount: { type: Number, default: 0 },
  usageLimit: { type: Number, default: 2 },
  likedGifts: [{ type: String }],
  dislikedGifts: [{ type: String }],
  wishlist: [
    {
      title: String,
      description: String,
      priceRange: String,
      addedAt: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

const User = models.User || model("User", UserSchema);

export default User;
