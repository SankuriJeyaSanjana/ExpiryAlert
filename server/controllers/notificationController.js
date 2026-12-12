
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const Item = require("../models/Item");

// Calculate remaining days using calendar dates
const getDaysLeft = (expiryDate) => {
  const today = new Date();
  const expiry = new Date(expiryDate);

  const todayDate = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const expiryDay = Date.UTC(
    expiry.getUTCFullYear(),
    expiry.getUTCMonth(),
    expiry.getUTCDate()
  );

  return Math.ceil(
    (expiryDay - todayDate) / (1000 * 60 * 60 * 24)
  );
};

// Generate or update notifications from inventory items
const syncNotifications = async () => {
  const items = await Item.find();
  const itemIds = items.map((item) => item._id);

  await Notification.deleteMany({
    item: { $nin: itemIds },
  });

  for (const item of items) {
    const daysLeft = getDaysLeft(item.expiryDate);
    const reminderDays = Number(item.reminderDays ?? 7);

    let type;
    let message;

    if (daysLeft < 0) {
      type = "Expired";
      message = `${item.itemName} has expired.`;
    } else if (daysLeft <= reminderDays) {
      type = "Expiring Soon";
      message =
        daysLeft === 0
          ? `${item.itemName} expires today!`
          : `${item.itemName} expires in ${daysLeft} ${
              daysLeft === 1 ? "day" : "days"
            }.`;
    } else {
      await Notification.deleteMany({ item: item._id });
      continue;
    }

    await Notification.deleteMany({
      item: item._id,
      expiryDate: { $ne: item.expiryDate },
    });

    await Notification.findOneAndUpdate(
      {
        item: item._id,
        expiryDate: item.expiryDate,
      },
      {
        $set: {
          itemName: item.itemName,
          type,
          message,
          daysLeft,
        },
        $setOnInsert: {
          isRead: false,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );
  }
};

// GET all notifications
const getNotifications = async (req, res) => {
  try {
    await syncNotifications();

    const notifications = await Notification.find()
      .sort({ createdAt: -1 });

    const unreadCount = notifications.filter(
      (notification) => !notification.isRead
    ).length;

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    });
  } catch (error) {
    console.error("Failed to fetch notifications:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications.",
    });
  }
};

// MARK one notification as read
const markNotificationAsRead = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: notification,
    });
  } catch (error) {
    console.error("Failed to update notification:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update notification.",
    });
  }
};

// MARK all notifications as read
const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { isRead: false },
      { $set: { isRead: true } }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    console.error("Failed to update notifications:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update notifications.",
    });
  }
};

module.exports = {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
