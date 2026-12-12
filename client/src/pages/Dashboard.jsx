
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  AlertTriangle,
  CalendarClock,
  CheckCircle,
  RefreshCw,
  BellRing,
  ArrowRight,
  Bell,
} from "lucide-react";
import API from "../services/api";

// Convert a date into a calendar-day timestamp.
const getDateTimestamp = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
};

// Calculate remaining days until expiry.
const getDaysLeft = (expiryDate) => {
  const today = new Date();

  const todayTimestamp = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const expiryTimestamp = getDateTimestamp(expiryDate);

  if (expiryTimestamp === null) {
    return null;
  }

  return Math.round(
    (expiryTimestamp - todayTimestamp) /
      (1000 * 60 * 60 * 24)
  );
};

// Determine expiry status using reminder settings.
const getExpiryStatus = (item) => {
  const daysLeft = getDaysLeft(item.expiryDate);

  if (daysLeft === null) {
    return {
      label: "Invalid Date",
      className: "status-expired",
    };
  }

  if (daysLeft < 0) {
    return {
      label: "Expired",
      className: "status-expired",
    };
  }

  const reminderDays = Math.max(
    0,
    Number(item.reminderDays ?? 7)
  );

  if (daysLeft <= reminderDays) {
    return {
      label: "Expiring Soon",
      className: "status-soon",
    };
  }

  return {
    label: "Safe",
    className: "status-safe",
  };
};

// Format dates safely.
const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid Date";
  }

  return date.toLocaleDateString();
};

function Dashboard() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Browser notification permission.
  const [notificationPermission, setNotificationPermission] =
    useState(() => {
      if (
        typeof window === "undefined" ||
        !("Notification" in window)
      ) {
        return "unsupported";
      }

      return Notification.permission;
    });

  // Request browser notification permission.
  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      alert("Your browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      setNotificationPermission(permission);

      if (permission === "granted") {
        new Notification("ExpiryAlert", {
          body: "Browser notifications are now enabled!",
        });
      } else if (permission === "denied") {
        alert(
          "Notifications are blocked. Please enable them in browser settings."
        );
      }
    } catch (notificationError) {
      console.error(
        "Notification permission error:",
        notificationError
      );

      alert("Unable to enable notifications.");
    }
  };

  // Fetch items from backend.
  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/items");

      setItems(response.data.data || []);
    } catch (fetchError) {
      console.error("Dashboard fetch error:", fetchError);

      setError(
        fetchError.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load items when dashboard opens.
  useEffect(() => {
    fetchItems();
  }, []);

  // Automatically show expiry notifications.
  useEffect(() => {
    if (
      notificationPermission !== "granted" ||
      loading ||
      items.length === 0
    ) {
      return;
    }

    items.forEach((item) => {
      const daysLeft = getDaysLeft(item.expiryDate);

      if (daysLeft === null || daysLeft < 0) {
        return;
      }

      const reminderDays = Math.max(
        0,
        Number(item.reminderDays ?? 7)
      );

      if (daysLeft > reminderDays) {
        return;
      }

      const notificationKey =
        `expiry-alert-${item._id}-${item.expiryDate}`;

      try {
        // Prevent duplicate notifications.
        if (localStorage.getItem(notificationKey)) {
          return;
        }

        const message =
          daysLeft === 0
            ? `${item.itemName} expires today!`
            : `${item.itemName} expires in ${daysLeft} ${
                daysLeft === 1 ? "day" : "days"
              }.`;

        new Notification("ExpiryAlert Reminder", {
          body: message,
          icon: "/favicon.ico",
        });

        localStorage.setItem(notificationKey, "shown");
      } catch (notificationError) {
        console.error(
          "Unable to display expiry notification:",
          notificationError
        );
      }
    });
  }, [items, notificationPermission, loading]);

  // Separate items with valid expiry dates.
  const validItems = items.filter(
    (item) => getDaysLeft(item.expiryDate) !== null
  );

  // Calculate expired items.
  const expiredItems = validItems.filter(
    (item) => getDaysLeft(item.expiryDate) < 0
  );

  // Calculate items expiring within their reminder period.
  const expiringSoon = validItems.filter((item) => {
    const daysLeft = getDaysLeft(item.expiryDate);

    const reminderDays = Math.max(
      0,
      Number(item.reminderDays ?? 7)
    );

    return (
      daysLeft >= 0 &&
      daysLeft <= reminderDays
    );
  });

  // Calculate safe items.
  const safeItems =
    validItems.length -
    expiredItems.length -
    expiringSoon.length;

  // Dashboard statistics.
  const stats = [
    {
      title: "Total Items",
      value: items.length,
      icon: Package,
      color: "blue",
    },
    {
      title: "Expiring Soon",
      value: expiringSoon.length,
      icon: CalendarClock,
      color: "orange",
    },
    {
      title: "Expired Items",
      value: expiredItems.length,
      icon: AlertTriangle,
      color: "red",
    },
    {
      title: "Safe Items",
      value: safeItems,
      icon: CheckCircle,
      color: "green",
    },
  ];

  // Items requiring attention.
  const alertItems = [...expiredItems, ...expiringSoon].sort(
    (a, b) =>
      getDateTimestamp(a.expiryDate) -
      getDateTimestamp(b.expiryDate)
  );

  // Get five most recently added items.
  const recentItems = [...items]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.purchaseDate) -
        new Date(a.createdAt || a.purchaseDate)
    )
    .slice(0, 5);

  return (
    <div className="dashboard">

      {/* Dashboard Header */}
      <div className="welcome-section">
        <div>
          <h1>Dashboard</h1>
          <p>
            Here's an overview of your expiry management.
          </p>
        </div>

        <div className="dashboard-actions">

          {/* Notification Permission Button */}
          <button
            className="notification-permission-btn"
            type="button"
            onClick={enableNotifications}
            disabled={
              notificationPermission === "granted" ||
              notificationPermission === "unsupported"
            }
          >
            <Bell size={18} />

            {notificationPermission === "granted"
              ? "Notifications Enabled"
              : notificationPermission === "denied"
              ? "Notifications Blocked"
              : notificationPermission === "unsupported"
              ? "Not Supported"
              : "Enable Notifications"}
          </button>

          {/* Refresh Button */}
          <button
            className="refresh-btn"
            type="button"
            onClick={fetchItems}
            disabled={loading}
          >
            <RefreshCw
              size={18}
              className={loading ? "retry-spinner" : ""}
            />
            {loading ? "Loading..." : "Refresh"}
          </button>

        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="dashboard-error" role="alert">
          <div className="dashboard-error-message">
            <AlertTriangle size={19} />
            <span>{error}</span>
          </div>

          <button
            type="button"
            onClick={fetchItems}
            className="retry-btn"
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "retry-spinner" : ""}
            />
            {loading ? "Retrying..." : "Retry"}
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={24} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{loading ? "..." : stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expiry Alerts */}
      <div className="recent-section">
        <div className="section-heading">
          <h2>
            <BellRing size={20} />
            Expiry Alerts
          </h2>

          <button
            className="view-all-btn"
            type="button"
            onClick={() => navigate("/items")}
          >
            View All Items
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <p>Loading alerts...</p>
        ) : alertItems.length === 0 ? (
          <p className="no-results">
            Great! No expired or soon-to-expire items.
          </p>
        ) : (
          <div className="items-table">
            <table>
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Expiry Date</th>
                  <th>Days Remaining</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {alertItems.map((item) => {
                  const status = getExpiryStatus(item);
                  const daysLeft = getDaysLeft(item.expiryDate);

                  return (
                    <tr key={item._id}>
                      <td>{item.itemName}</td>
                      <td>{item.category}</td>
                      <td>{formatDate(item.expiryDate)}</td>

                      <td>
                        {daysLeft < 0
                          ? `${Math.abs(daysLeft)} ${
                              Math.abs(daysLeft) === 1
                                ? "day"
                                : "days"
                            } overdue`
                          : daysLeft === 0
                          ? "Expires today"
                          : `${daysLeft} ${
                              daysLeft === 1 ? "day" : "days"
                            }`}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Items */}
      <div className="recent-section">
        <div className="section-heading">
          <h2>Recent Items</h2>

          <button
            className="view-all-btn"
            type="button"
            onClick={() => navigate("/items")}
          >
            View All
            <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <p>Loading items...</p>
        ) : items.length === 0 ? (
          <p className="no-results">
            No items found. Add your first item!
          </p>
        ) : (
          <div className="items-table">
            <table>
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentItems.map((item) => {
                  const status = getExpiryStatus(item);

                  return (
                    <tr key={item._id}>
                      <td>{item.itemName}</td>
                      <td>{item.category}</td>
                      <td>{item.quantity}</td>
                      <td>{formatDate(item.expiryDate)}</td>

                      <td>
                        <span
                          className={`status-badge ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;
