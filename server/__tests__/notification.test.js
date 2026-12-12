
jest.mock("../models/Notification");
jest.mock("../models/Item");

const request = require("supertest");
const Notification = require("../models/Notification");
const Item = require("../models/Item");
const app = require("../app");

const daysFromToday = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

describe("ExpiryAlert Notifications API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /api/notifications should return notifications", async () => {
    const notifications = [
      { _id: "1", itemName: "Milk", isRead: false },
      { _id: "2", itemName: "Chocolate", isRead: true },
    ];

    Item.find.mockResolvedValue([]);

    Notification.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(notifications),
    });

    const response = await request(app).get("/api/notifications");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(2);
    expect(response.body.unreadCount).toBe(1);
    expect(response.body.data).toHaveLength(2);
  });

  test("GET /api/notifications removes notifications for deleted items", async () => {
    Item.find.mockResolvedValue([]);
    Notification.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const response = await request(app).get("/api/notifications");

    expect(response.statusCode).toBe(200);
    expect(Notification.deleteMany).toHaveBeenCalledWith({
      item: { $nin: [] },
    });
  });

  test("GET /api/notifications removes notifications outside the reminder period", async () => {
    const item = {
      _id: "507f1f77bcf86cd799439011",
      itemName: "Milk",
      expiryDate: daysFromToday(20),
      reminderDays: 7,
    };

    Item.find.mockResolvedValue([item]);
    Notification.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const response = await request(app).get("/api/notifications");

    expect(response.statusCode).toBe(200);
    expect(Notification.deleteMany).toHaveBeenCalledWith({ item: item._id });
    expect(Notification.findOneAndUpdate).not.toHaveBeenCalled();
  });

  test("GET /api/notifications removes old expiry notifications and upserts current notification without resetting read state", async () => {
    const item = {
      _id: "507f1f77bcf86cd799439011",
      itemName: "Milk",
      expiryDate: daysFromToday(3),
      reminderDays: 7,
    };

    Item.find.mockResolvedValue([item]);
    Notification.findOneAndUpdate.mockResolvedValue({
      item: item._id,
      isRead: true,
    });
    Notification.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const response = await request(app).get("/api/notifications");

    expect(response.statusCode).toBe(200);
    expect(Notification.deleteMany).toHaveBeenCalledWith({
      item: item._id,
      expiryDate: { $ne: item.expiryDate },
    });
    expect(Notification.findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
      { item: item._id, expiryDate: item.expiryDate },
      {
        $set: {
          itemName: item.itemName,
          type: "Expiring Soon",
          message: expect.stringContaining("Milk expires in"),
          daysLeft: 3,
        },
        $setOnInsert: { isRead: false },
      },
      expect.objectContaining({ upsert: true })
    );
    const update = Notification.findOneAndUpdate.mock.calls[0][1];
    expect(update.$set).not.toHaveProperty("isRead");
  });

  test("GET /api/notifications creates an expired notification", async () => {
    const item = {
      _id: "507f1f77bcf86cd799439012",
      itemName: "Expired Milk",
      expiryDate: daysFromToday(-1),
      reminderDays: 7,
    };

    Item.find.mockResolvedValue([item]);
    Notification.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const response = await request(app).get("/api/notifications");

    expect(response.statusCode).toBe(200);
    expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ item: item._id }),
      expect.objectContaining({
        $set: expect.objectContaining({
          type: "Expired",
          message: "Expired Milk has expired.",
          daysLeft: -1,
        }),
      }),
      expect.objectContaining({ upsert: true })
    );
  });

  test("GET /api/notifications returns a safe error when synchronization fails", async () => {
    Item.find.mockRejectedValue(new Error("private database details"));

    const response = await request(app).get("/api/notifications");

    expect(response.statusCode).toBe(500);
    expect(response.body).not.toHaveProperty("error");
    expect(JSON.stringify(response.body)).not.toContain(
      "private database details"
    );
  });

  test("PATCH /api/notifications/:id/read rejects malformed IDs", async () => {
    const response = await request(app)
      .patch("/api/notifications/not-an-object-id/read");

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid notification ID.");
    expect(Notification.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  test("PATCH /api/notifications/:id/read should mark one as read", async () => {
    const notification = {
      _id: "507f1f77bcf86cd799439011",
      itemName: "Milk",
      isRead: true,
    };

    Notification.findByIdAndUpdate.mockResolvedValue(notification);

    const response = await request(app)
      .patch("/api/notifications/507f1f77bcf86cd799439011/read");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "Notification marked as read."
    );
    expect(response.body.data.isRead).toBe(true);
  });

  test("PATCH /api/notifications/:id/read should return 404 when not found", async () => {
    Notification.findByIdAndUpdate.mockResolvedValue(null);

    const response = await request(app)
      .patch("/api/notifications/507f1f77bcf86cd799439011/read");

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Notification not found.");
  });

  test("PATCH /api/notifications/read-all should mark all as read", async () => {
    Notification.updateMany.mockResolvedValue({
      acknowledged: true,
      modifiedCount: 2,
    });

    const response = await request(app)
      .patch("/api/notifications/read-all");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "All notifications marked as read."
    );
    expect(Notification.updateMany).toHaveBeenCalledWith(
      { isRead: false },
      { $set: { isRead: true } }
    );
  });
});
