
import { useEffect, useState } from "react";
import { Bell, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Navbar() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await API.get("/notifications");
        setUnreadCount(response.data.unreadCount || 0);
      } catch (error) {
        console.error("Unable to fetch unread count:", error);
      }
    };

    fetchUnreadCount();

    const handleNotificationUpdate = () => {
      fetchUnreadCount();
    };

    window.addEventListener(
      "expiryNotificationsUpdated",
      handleNotificationUpdate
    );

    return () => {
      window.removeEventListener(
        "expiryNotificationsUpdated",
        handleNotificationUpdate
      );
    };
  }, []);

  return (
    <header className="navbar">
      <div>
        <h2>Expiry Management</h2>
        <p>Track your items and stay ahead of expiry dates.</p>
      </div>

      <div className="navbar-actions">
        <div className="search-box">
          <Search size={18} />
          <input type="text" placeholder="Search items..." />
        </div>

        <button
          className="notification-btn"
          onClick={() => navigate("/notifications")}
          title="View Notifications"
          aria-label={`View Notifications. ${unreadCount} unread`}
        >
          <Bell size={20} />

          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="profile">S</div>
      </div>
    </header>
  );
}

export default Navbar;
