import mongoose, { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String },
  isPremium: { type: Boolean, default: false },
  usageCount: { type: Number, default: 0 },
  usageLimit: { type: Number, default: 3 },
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
