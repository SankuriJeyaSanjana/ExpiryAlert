
const mongoose = require("mongoose");
const Item = require("../models/Item");
const Notification = require("../models/Notification");

// Validate item input
const validateItem = (data) => {
  const errors = [];

  if (
    data.itemName !== undefined &&
    (typeof data.itemName !== "string" || !data.itemName.trim())
  ) {
    errors.push("Item name is required.");
  }

  if (
    data.category !== undefined &&
    !["Food", "Medicine", "Cosmetics", "Other"].includes(data.category)
  ) {
    errors.push("Invalid item category.");
  }

  if (data.quantity !== undefined) {
    const quantity = Number(data.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      errors.push("Quantity must be a positive integer.");
    }
  }

  if (data.reminderDays !== undefined) {
    const reminderDays = Number(data.reminderDays);

    if (!Number.isInteger(reminderDays) || reminderDays < 0) {
      errors.push("Reminder days must be a non-negative integer.");
    }
  }

  if (data.expiryDate !== undefined) {
    const expiryDate = new Date(data.expiryDate);

    if (Number.isNaN(expiryDate.getTime())) {
      errors.push("Please provide a valid expiry date.");
    }
  }

  if (data.purchaseDate !== undefined) {
    const purchaseDate = new Date(data.purchaseDate);

    if (Number.isNaN(purchaseDate.getTime())) {
      errors.push("Please provide a valid purchase date.");
    }
  }

  const purchase = data.purchaseDate
    ? new Date(data.purchaseDate)
    : null;

  const expiry = data.expiryDate
    ? new Date(data.expiryDate)
    : null;

  if (purchase && expiry && expiry <= purchase) {
    errors.push("Expiry date must be after purchase date.");
  }

  return errors;
};

// Add a new item
exports.addItem = async (req, res) => {
  try {
    const errors = validateItem(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors,
      });
    }

    const item = await Item.create(req.body);

    res.status(201).json({
      success: true,
      message: "Item added successfully.",
      data: item,
    });
  } catch (error) {
    console.error("Unable to add item:", error);

    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: error.name === "ValidationError"
        ? "Unable to add item."
        : "Internal server error.",
    });
  }
};

// Get all items
exports.getItems = async (req, res) => {
  try {
    const items = await Item.find().sort({ expiryDate: 1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Unable to fetch items:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch items.",
    });
  }
};

// Update an item
exports.updateItem = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const existingItem = await Item.findById(req.params.id);

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    const currentItem =
      typeof existingItem.toObject === "function"
        ? existingItem.toObject()
        : existingItem;
    const updatedData = { ...currentItem, ...req.body };
    const errors = validateItem(updatedData);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors,
      });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Item updated successfully.",
      data: item,
    });
  } catch (error) {
    console.error("Unable to update item:", error);

    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: error.name === "ValidationError"
        ? "Unable to update item."
        : "Internal server error.",
    });
  }
};

// Delete an item
exports.deleteItem = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const item = await Item.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    await Notification.deleteMany({ item: item._id });

    res.status(200).json({
      success: true,
      message: "Item deleted successfully.",
    });
  } catch (error) {
    console.error("Unable to delete item:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete item.",
    });
  }
};
