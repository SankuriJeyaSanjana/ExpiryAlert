
jest.mock("../models/Item");
jest.mock("../models/Notification");

const request = require("supertest");
const Item = require("../models/Item");
const Notification = require("../models/Notification");
const app = require("../app");

describe("ExpiryAlert Items API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validItem = {
    itemName: "Test Paracetamol",
    category: "Medicine",
    quantity: 2,
    purchaseDate: "2026-12-01",
    expiryDate: "2027-12-01",
    reminderDays: 7,
    notes: "Test item",
  };

  // Test 1: Create an item
  test("POST /api/items should create an item", async () => {
    Item.create.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      ...validItem,
    });

    const response = await request(app)
      .post("/api/items")
      .send(validItem);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Item added successfully.");
    expect(Item.create).toHaveBeenCalled();
  });

  // Test 2: Reject invalid quantity
  test("POST /api/items should reject invalid quantity", async () => {
    const response = await request(app)
      .post("/api/items")
      .send({ ...validItem, quantity: -5 });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toContain(
      "Quantity must be a positive integer."
    );
    expect(Item.create).not.toHaveBeenCalled();
  });

  // Test 3: Fetch all items
  test("GET /api/items should return all items", async () => {
    const items = [
      { _id: "1", itemName: "Milk", quantity: 1 },
      { _id: "2", itemName: "Chocolate", quantity: 2 },
    ];

    Item.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(items),
    });

    const response = await request(app).get("/api/items");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(2);
    expect(response.body.data).toHaveLength(2);
  });

  // Test 4: Reject invalid ID during update
  test("PUT /api/items/:id should reject an invalid ID", async () => {
    const response = await request(app)
      .put("/api/items/invalid123")
      .send({ quantity: 3 });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid item ID.");
    expect(Item.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  // Test 5: Reject invalid ID during deletion
  test("DELETE /api/items/:id should reject an invalid ID", async () => {
    const response = await request(app)
      .delete("/api/items/invalid123");

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid item ID.");
    expect(Item.findByIdAndDelete).not.toHaveBeenCalled();
  });

  // Test 6: Update an item successfully
  test("PUT /api/items/:id should update an item successfully", async () => {
    Item.findById.mockResolvedValue(validItem);

    const updatedItem = {
      _id: "507f1f77bcf86cd799439011",
      ...validItem,
      quantity: 5,
    };

    Item.findByIdAndUpdate.mockResolvedValue(updatedItem);

    const response = await request(app)
      .put("/api/items/507f1f77bcf86cd799439011")
      .send({ quantity: 5 });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Item updated successfully.");
    expect(response.body.data.quantity).toBe(5);
  });

  test("PUT /api/items/:id should validate the complete updated item", async () => {
    Item.findById.mockResolvedValue(validItem);

    const response = await request(app)
      .put("/api/items/507f1f77bcf86cd799439011")
      .send({ purchaseDate: "2028-01-01" });

    expect(response.statusCode).toBe(400);
    expect(response.body.errors).toContain(
      "Expiry date must be after purchase date."
    );
    expect(Item.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  test("PUT /api/items/:id should return 404 when the item does not exist", async () => {
    Item.findById.mockResolvedValue(null);

    const response = await request(app)
      .put("/api/items/507f1f77bcf86cd799439011")
      .send({ quantity: 3 });

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Item not found.");
  });

  test("GET /api/items should not expose database errors", async () => {
    Item.find.mockImplementation(() => {
      throw new Error("private database details");
    });

    const response = await request(app).get("/api/items");

    expect(response.statusCode).toBe(500);
    expect(response.body).not.toHaveProperty("error");
    expect(JSON.stringify(response.body)).not.toContain(
      "private database details"
    );
  });

  // Test 7: Delete an item successfully
  test("DELETE /api/items/:id should delete an item successfully", async () => {
    const itemId = "507f1f77bcf86cd799439011";

    Item.findByIdAndDelete.mockResolvedValue({
      _id: itemId,
      itemName: "Test Paracetamol",
    });
    Notification.deleteMany.mockResolvedValue({ deletedCount: 1 });

    const response = await request(app)
      .delete(`/api/items/${itemId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Item deleted successfully.");
    expect(Item.findByIdAndDelete).toHaveBeenCalled();
    expect(Notification.deleteMany).toHaveBeenCalledWith({ item: itemId });
  });
});
