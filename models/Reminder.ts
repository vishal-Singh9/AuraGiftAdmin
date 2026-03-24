import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["Birthday", "Anniversary", "Other"],
      default: "Birthday",
    },
    date: {
      type: Date,
      required: true,
    },
    notified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

reminderSchema.index({ userId: 1, date: 1 });

export default mongoose.models.Reminder || mongoose.model("Reminder", reminderSchema);
