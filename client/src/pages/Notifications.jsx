
import { useEffect, useRef, useState } from "react";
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
  const [updating, setUpdating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const notificationsRequest = useRef({ controller: null, id: 0 });

  // Fetch notifications from MongoDB
  const fetchNotifications = async () => {
    notificationsRequest.current.controller?.abort();
    const controller = new AbortController();
    const requestId = notificationsRequest.current.id + 1;
    notificationsRequest.current = { controller, id: requestId };

    try {
      setLoading(true);
      setError("");
      const response = await API.get("/notifications", {
        signal: controller.signal,
      });

      if (notificationsRequest.current.id === requestId) {
        setNotifications(response.data.data || []);
      }
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        console.error("Notification loading error:", err);
        if (notificationsRequest.current.id === requestId) {
          setError(
            err.response?.data?.message ||
              "Unable to load notifications. Please try again."
          );
        }
      }
    } finally {
      if (notificationsRequest.current.id === requestId) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const requestId = notificationsRequest.current.id + 1;
    notificationsRequest.current = { controller, id: requestId };

    const loadNotifications = async () => {
      try {
        const response = await API.get("/notifications", {
          signal: controller.signal,
        });

        if (notificationsRequest.current.id === requestId) {
          setNotifications(response.data.data || []);
        }
      } catch (fetchError) {
        if (
          fetchError.code !== "ERR_CANCELED" &&
          notificationsRequest.current.id === requestId
        ) {
          console.error("Notification loading error:", fetchError);
          setError(
            fetchError.response?.data?.message ||
              "Unable to load notifications. Please try again."
          );
        }
      } finally {
        if (notificationsRequest.current.id === requestId) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      notificationsRequest.current.controller?.abort();
      if (notificationsRequest.current.id === requestId) {
        notificationsRequest.current.id += 1;
      }
    };
  }, []);

  // Mark one notification as read
  const markAsRead = async (id) => {
    setError("");
    setUpdatingId(id);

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
      setError(
        err.response?.data?.message || "Unable to update notification."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    setError("");
    setUpdating(true);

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
      setError(
        err.response?.data?.message || "Unable to update notifications."
      );
    } finally {
      setUpdating(false);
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
    return <div className="page-container" role="status">Loading notifications...</div>;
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
          type="button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0 || updating || updatingId !== null}
        >
          <CheckCheck size={18} />
          {updating ? "Updating..." : "Mark All as Read"}
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
          <button type="button" onClick={fetchNotifications} disabled={loading}>
            {loading ? "Retrying..." : "Retry"}
          </button>
        </div>
      )}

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
            type="button"
            aria-pressed={filter === option}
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
                  type="button"
                  onClick={() => markAsRead(notification._id)}
                  title="Mark as read"
                  aria-label={`Mark ${notification.itemName} as read`}
                  disabled={updating || updatingId === notification._id}
                >
                  <Check size={18} />
                  {updatingId === notification._id ? "Updating..." : "Mark Read"}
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
