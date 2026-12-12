
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Check,
  Clock,
  AlertTriangle,
  Package,
} from "lucide-react";
import API from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch notifications from MongoDB
  const fetchNotifications = async () => {
    try {
      setError("");

      const response = await API.get("/notifications");

      setNotifications(response.data.data || []);
    } catch (err) {
      console.error("Notification loading error:", err);
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark one notification as read
  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      window.dispatchEvent(new Event("expiryNotificationsUpdated"));
    } catch (err) {
      console.error("Unable to mark notification as read:", err);
      setError("Unable to update notification.");
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await API.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      window.dispatchEvent(new Event("expiryNotificationsUpdated"));
    } catch (err) {
      console.error("Unable to mark all notifications as read:", err);
      setError("Unable to update notifications.");
    }
  };

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "Unread") return !notification.isRead;
    if (filter === "Read") return notification.isRead;
    return true;
  });

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  if (loading) {
    return <div className="page-container">Loading notifications...</div>;
  }

  return (
    <div className="page-container notifications-page">
      <div className="page-heading">
        <div>
          <h2>Notification Centre</h2>
          <p>Stay updated about your item expiry reminders.</p>
        </div>

        <button
          className="mark-all-btn"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={18} />
          Mark All as Read
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="notification-summary">
        <div>
          <Bell size={22} />
          <span>Total Notifications</span>
          <strong>{notifications.length}</strong>
        </div>

        <div>
          <Clock size={22} />
          <span>Unread Notifications</span>
          <strong>{unreadCount}</strong>
        </div>
      </div>

      <div className="notification-filters">
        {["All", "Unread", "Read"].map((option) => (
          <button
            key={option}
            className={filter === option ? "active" : ""}
            onClick={() => setFilter(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="notification-list">
        {filteredNotifications.length === 0 ? (
          <div className="empty-notifications">
            <Package size={35} />
            <h3>No notifications found</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div
              className={`notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
              key={notification._id}
            >
              <div
                className={`notification-icon ${
                  notification.type === "Expired"
                    ? "expired"
                    : "warning"
                }`}
              >
                {notification.type === "Expired" ? (
                  <AlertTriangle size={22} />
                ) : (
                  <Clock size={22} />
                )}
              </div>

              <div className="notification-details">
                <div className="notification-title-row">
                  <h3>{notification.type}</h3>

                  {!notification.isRead && (
                    <span className="unread-dot">New</span>
                  )}
                </div>

                <p>{notification.message}</p>

                <small>
                  Expiry date:{" "}
                  {new Date(notification.expiryDate).toLocaleDateString()}
                </small>
              </div>

              {!notification.isRead && (
                <button
                  className="mark-read-btn"
                  onClick={() => markAsRead(notification._id)}
                  title="Mark as read"
                >
                  <Check size={18} />
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Notifications;
