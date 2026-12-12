
import { useEffect, useState } from "react";
import { Bell, Search } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../services/api";

function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    let controller;

    const fetchUnreadCount = async () => {
      controller?.abort();
      controller = new AbortController();

      try {
        const response = await API.get("/notifications", {
          signal: controller.signal,
        });
        if (active) {
          setUnreadCount(response.data.unreadCount || 0);
        }
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Unable to fetch unread count:", error);
        }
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
      active = false;
      controller?.abort();
      window.removeEventListener(
        "expiryNotificationsUpdated",
        handleNotificationUpdate
      );
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/items?search=${encodeURIComponent(query)}` : "/items");
  };

  return (
    <header className="navbar">
      <div>
        <h2>Expiry Management</h2>
        <p>Track your items and stay ahead of expiry dates.</p>
      </div>

      <div className="navbar-actions">
        <form className="search-box" onSubmit={handleSearch}>
          <Search size={18} />
          <input
            type="search"
            placeholder="Search items..."
            aria-label="Search inventory items"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </form>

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
