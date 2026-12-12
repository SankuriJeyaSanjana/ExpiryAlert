
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },

    itemName: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["Expired", "Expiring Soon"],
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    daysLeft: {
      type: Number,
      required: true,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Prevent duplicate notifications for the same item and expiry date.
notificationSchema.index(
  { item: 1, expiryDate: 1 },
  { unique: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
