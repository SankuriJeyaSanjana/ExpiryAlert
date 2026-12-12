
jest.mock("../models/Notification");
jest.mock("../models/Item");

const request = require("supertest");
const Notification = require("../models/Notification");
const Item = require("../models/Item");
const app = require("../app");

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
