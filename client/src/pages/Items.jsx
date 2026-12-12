
import { useEffect, useRef, useState } from "react";
import {
  Trash2,
  RefreshCw,
  Pencil,
  X,
  Search,
  Filter,
} from "lucide-react";
import { useLocation, useSearchParams } from "react-router-dom";
import API from "../services/api";
import { getExpiryStatus } from "../utils/expiry";

function Items() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(
    location.state?.successMessage || ""
  );
  const itemsRequest = useRef({ controller: null, id: 0 });

  const [selectedCategory, setSelectedCategory] = useState("All");
  const searchTerm = searchParams.get("search") || "";

  const updateSearchTerm = (value) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }

    setSearchParams(nextParams, { replace: true });
  };

  // Fetch items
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
    } catch (error) {
      if (error.code !== "ERR_CANCELED") {
        console.error("Error fetching items:", error);
        if (itemsRequest.current.id === requestId) {
          setError(
            error.response?.data?.message || "Unable to fetch items."
          );
        }
      }
    } finally {
      if (itemsRequest.current.id === requestId) {
        setLoading(false);
      }
    }
  };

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
          console.error("Error fetching items:", fetchError);
          setError(
            fetchError.response?.data?.message || "Unable to fetch items."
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

  // Search and category filtering
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.itemName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Clear filters
  const clearFilters = () => {
    updateSearchTerm("");
    setSelectedCategory("All");
  };

  // Start editing
  const startEditing = (item) => {
    setEditingItem(item);

    setEditForm({
      itemName: item.itemName,
      category: item.category,
      quantity: item.quantity,
      purchaseDate: item.purchaseDate.slice(0, 10),
      expiryDate: item.expiryDate.slice(0, 10),
      reminderDays: item.reminderDays ?? 7,
      notes: item.notes || "",
    });
  };

  // Handle edit form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update item
  const updateItem = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!editForm.itemName.trim()) {
      setError("Please enter an item name.");
      return;
    }

    if (
      !Number.isInteger(Number(editForm.quantity)) ||
      Number(editForm.quantity) < 1
    ) {
      setError("Quantity must be a whole number greater than zero.");
      return;
    }

    if (
      !editForm.purchaseDate ||
      !editForm.expiryDate ||
      editForm.expiryDate <= editForm.purchaseDate
    ) {
      setError("Expiry date must be after purchase date.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.put(
        `/items/${editingItem._id}`,
        {
          ...editForm,
          itemName: editForm.itemName.trim(),
          quantity: Number(editForm.quantity),
          reminderDays: Number(editForm.reminderDays),
          notes: editForm.notes.trim(),
        }
      );

      const updatedItem = response.data.data;

      setItems((prevItems) =>
        prevItems.map((item) =>
          item._id === updatedItem._id
            ? updatedItem
            : item
        )
      );

      setEditingItem(null);
      window.dispatchEvent(new Event("expiryNotificationsUpdated"));
      setFeedback("Item updated successfully.");
    } catch (error) {
      console.error("Update error:", error);
      setError(
        error.response?.data?.errors?.join(" ") ||
        error.response?.data?.message ||
        "Unable to update item."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete item
  const deleteItem = async (id) => {
    setError("");
    setFeedback("");
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      await API.delete(`/items/${id}`);

      setItems((prevItems) =>
        prevItems.filter((item) => item._id !== id)
      );

      if (editingItem?._id === id) {
        setEditingItem(null);
      }
      window.dispatchEvent(new Event("expiryNotificationsUpdated"));
      setFeedback("Item deleted successfully.");
    } catch (error) {
      console.error("Delete error:", error);
      setError(
        error.response?.data?.errors?.join(" ") ||
        error.response?.data?.message || "Unable to delete item."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard">
      {/* Page Heading */}
      <div className="welcome-section">
        <div>
          <h1>My Items</h1>
          <p>Manage all your stored items in one place.</p>
        </div>

        <button
          type="button"
          className="refresh-btn"
          onClick={fetchItems}
          disabled={loading}
        >
          <RefreshCw size={18} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {feedback && (
        <p className="success-message" role="status">
          {feedback}
        </p>
      )}

      {/* Edit Item Form */}
      {editingItem && (
        <div className="recent-section">
          <div className="welcome-section">
            <h2>Edit Item</h2>

            <button
              type="button"
              className="delete-btn"
              onClick={() => setEditingItem(null)}
              title="Close"
              aria-label="Close edit form"
            >
              <X size={18} />
            </button>
          </div>

          <form
            onSubmit={updateItem}
            className="edit-form"
          >
            <div className="form-group">
              <label htmlFor="edit-itemName">
                Item Name
              </label>
              <input
                id="edit-itemName"
                name="itemName"
                value={editForm.itemName}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-category">
                Category
              </label>
              <select
                id="edit-category"
                name="category"
                value={editForm.category}
                onChange={handleChange}
                required
              >
                <option value="Food">Food</option>
                <option value="Medicine">Medicine</option>
                <option value="Cosmetics">Cosmetics</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="edit-quantity">
                Quantity
              </label>
              <input
                id="edit-quantity"
                type="number"
                name="quantity"
                min="1"
                step="1"
                value={editForm.quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-purchaseDate">
                Purchase Date
              </label>
              <input
                id="edit-purchaseDate"
                type="date"
                name="purchaseDate"
                value={editForm.purchaseDate}
                onChange={handleChange}
                max={editForm.expiryDate || undefined}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-expiryDate">
                Expiry Date
              </label>
              <input
                id="edit-expiryDate"
                type="date"
                name="expiryDate"
                value={editForm.expiryDate}
                onChange={handleChange}
                min={editForm.purchaseDate || undefined}
                required
              />
            </div>

            {/* Reminder Settings */}
            <div className="form-group">
              <label htmlFor="edit-reminderDays">
                Reminder Before Expiry
              </label>

              <select
                id="edit-reminderDays"
                name="reminderDays"
                value={editForm.reminderDays}
                onChange={handleChange}
              >
                <option value="1">1 day before</option>
                <option value="3">3 days before</option>
                <option value="7">7 days before</option>
                <option value="15">15 days before</option>
                <option value="30">30 days before</option>
              </select>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label htmlFor="edit-notes">
                Notes (Optional)
              </label>

              <textarea
                id="edit-notes"
                name="notes"
                placeholder="Add additional details..."
                value={editForm.notes}
                onChange={handleChange}
                maxLength={500}
                rows="4"
              />
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* Items List */}
      <div className="recent-section">
        <h2>
          All Items ({filteredItems.length} of {items.length})
        </h2>

        {/* Search and Filters */}
        <div className="items-filters">
          <div className="items-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by item name..."
              aria-label="Search items by name"
              value={searchTerm}
              onChange={(e) => updateSearchTerm(e.target.value)}
            />
          </div>

          <div className="category-filter">
            <Filter size={19} />

            <select
              value={selectedCategory}
              aria-label="Filter inventory by category"
              onChange={(e) =>
                setSelectedCategory(e.target.value)
              }
            >
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Medicine">Medicine</option>
              <option value="Cosmetics">Cosmetics</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button
            type="button"
            className="clear-filter-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {loading ? (
          <p>Loading items...</p>
        ) : items.length === 0 ? (
          <p>No items available. Add your first item!</p>
        ) : filteredItems.length === 0 ? (
          <p className="no-results">
            No matching items found. Try another search or category.
          </p>
        ) : (
          <div className="items-table">
            <table>
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Purchase Date</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const status = getExpiryStatus(item);

                  return (
                    <tr key={item._id}>
                      <td>{item.itemName}</td>
                      <td>{item.category}</td>
                      <td>{item.quantity}</td>

                      <td>
                        {new Date(
                          item.purchaseDate
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        {new Date(
                          item.expiryDate
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-btn"
                            onClick={() => startEditing(item)}
                            title="Edit item"
                            aria-label={`Edit ${item.itemName}`}
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteItem(item._id)}
                            title="Delete item"
                            aria-label={`Delete ${item.itemName}`}
                            disabled={deletingId !== null}
                          >
                            {deletingId === item._id
                              ? "Deleting..."
                              : <Trash2 size={18} />}
                          </button>
                        </div>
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

export default Items;
