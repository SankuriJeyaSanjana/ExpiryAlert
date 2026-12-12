
const express = require("express");
const router = express.Router();

const {
  addItem,
  getItems,
  updateItem,
  deleteItem,
} = require("../controllers/itemController");

// Create an item
router.post("/", addItem);

// Get all items
router.get("/", getItems);

// Update an item
router.put("/:id", updateItem);

// Delete an item
router.delete("/:id", deleteItem);

module.exports = router;
