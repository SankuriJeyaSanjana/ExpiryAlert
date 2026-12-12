
import { useEffect, useRef, useState } from "react";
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
import {
  formatDate,
  getDateTimestamp,
  getDaysLeft,
  getExpiryStatus,
} from "../utils/expiry";

function Dashboard() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [permissionMessage, setPermissionMessage] = useState("");
  const itemsRequest = useRef({ controller: null, id: 0 });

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
      setPermissionMessage("Your browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      setNotificationPermission(permission);
      setPermissionMessage(
        permission === "denied"
          ? "Notifications are blocked. Enable them in your browser settings."
          : ""
      );

      if (permission === "granted") {
        new Notification("ExpiryAlert", {
          body: "Browser notifications are now enabled!",
        });
      }
    } catch (notificationError) {
      console.error(
        "Notification permission error:",
        notificationError
      );

      setPermissionMessage("Unable to enable browser notifications.");
    }
  };

  // Fetch items from backend.
  const fetchItems = async () => {
    itemsRequest.current.controller?.abort();
    const controller = new AbortController();
    const requestId = itemsRequest.current.id + 1;
    itemsRequest.current = { controller, id: requestId };

    try {
      setLoading(true);
      setError("");

      const response = await API.get("/items", {
        signal: controller.signal,
      });

      if (itemsRequest.current.id === requestId) {
        setItems(response.data.data || []);
      }
    } catch (fetchError) {
      if (fetchError.code !== "ERR_CANCELED") {
        console.error("Dashboard fetch error:", fetchError);

        if (itemsRequest.current.id === requestId) {
          setError(
            fetchError.response?.data?.message ||
              "Unable to load dashboard data. Please try again."
          );
        }
      }
    } finally {
      if (itemsRequest.current.id === requestId) {
        setLoading(false);
      }
    }
  };

  // Load items when dashboard opens.
  useEffect(() => {
    const controller = new AbortController();
    const requestId = itemsRequest.current.id + 1;
    itemsRequest.current = { controller, id: requestId };

    const loadItems = async () => {
      try {
        const response = await API.get("/items", {
          signal: controller.signal,
        });

        if (itemsRequest.current.id === requestId) {
          setItems(response.data.data || []);
        }
      } catch (fetchError) {
        if (
          fetchError.code !== "ERR_CANCELED" &&
          itemsRequest.current.id === requestId
        ) {
          console.error("Dashboard fetch error:", fetchError);
          setError(
            fetchError.response?.data?.message ||
              "Unable to load dashboard data. Please try again."
          );
        }
      } finally {
        if (itemsRequest.current.id === requestId) {
          setLoading(false);
        }
      }
    };

    loadItems();

    return () => {
      itemsRequest.current.controller?.abort();
      if (itemsRequest.current.id === requestId) {
        itemsRequest.current.id += 1;
      }
    };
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

      if (daysLeft === null) {
        return;
      }

      const reminderDays = Math.max(
        0,
        Number(item.reminderDays ?? 7)
      );

      const isExpired = daysLeft < 0;
      const isExpiringSoon = daysLeft >= 0 && daysLeft <= reminderDays;

      if (!isExpired && !isExpiringSoon) {
        return;
      }

      const notificationKey =
        `expiry-alert-${item._id}-${item.expiryDate}-${
          isExpired ? "expired" : "expiring-soon"
        }`;

      try {
        // Prevent duplicate notifications.
        if (localStorage.getItem(notificationKey)) {
          return;
        }

        const message = isExpired
          ? `${item.itemName} has expired.`
          : daysLeft === 0
          ? `${item.itemName} expires today!`
          : `${item.itemName} expires in ${daysLeft} ${
              daysLeft === 1 ? "day" : "days"
            }.`;

        new Notification(
          isExpired ? "ExpiryAlert: Item Expired" : "ExpiryAlert Reminder",
          {
          body: message,
            icon: "/favicon.svg",
          }
        );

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

      {permissionMessage && (
        <p className="form-error" role="status">
          {permissionMessage}
        </p>
      )}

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
