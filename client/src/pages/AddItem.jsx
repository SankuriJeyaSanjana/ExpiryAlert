
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle } from "lucide-react";
import API from "../services/api";

function AddItem() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    itemName: "",
    category: "Food",
    quantity: 1,
    purchaseDate: "",
    expiryDate: "",
    reminderDays: 7,
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.itemName.trim()) {
      setError("Please enter an item name.");
      return;
    }

    if (!Number.isInteger(Number(formData.quantity)) ||
        Number(formData.quantity) < 1) {
      setError("Quantity must be a whole number greater than zero.");
      return;
    }

    if (!formData.purchaseDate || !formData.expiryDate) {
      setError("Please select both dates.");
      return;
    }

    if (formData.expiryDate <= formData.purchaseDate) {
      setError("Expiry date must be after purchase date.");
      return;
    }

    try {
      setLoading(true);

      await API.post("/items", {
        ...formData,
        itemName: formData.itemName.trim(),
        quantity: Number(formData.quantity),
        reminderDays: Number(formData.reminderDays),
        notes: formData.notes.trim(),
      });

      window.dispatchEvent(new Event("expiryNotificationsUpdated"));
      navigate("/items", {
        state: { successMessage: "Item added successfully." },
      });
    } catch (error) {
      console.error("Add item error:", error);
      setError(
        error.response?.data?.errors?.join(" ") ||
        error.response?.data?.message ||
        "Unable to add item. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <div>
          <h1>Add New Item</h1>
          <p>Enter your item details and track its expiry.</p>
        </div>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="itemName">Item Name</label>
            <input
              id="itemName"
              type="text"
              name="itemName"
              placeholder="Example: Milk"
              value={formData.itemName}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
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
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              type="number"
              name="quantity"
              min="1"
              step="1"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="purchaseDate">Purchase Date</label>
            <input
              id="purchaseDate"
              type="date"
              name="purchaseDate"
              value={formData.purchaseDate}
              onChange={handleChange}
              max={formData.expiryDate || undefined}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="expiryDate">Expiry Date</label>
            <input
              id="expiryDate"
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              min={formData.purchaseDate || undefined}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reminderDays">
              Reminder Before Expiry
            </label>
            <select
              id="reminderDays"
              name="reminderDays"
              value={formData.reminderDays}
              onChange={handleChange}
            >
              <option value="1">1 day before</option>
              <option value="3">3 days before</option>
              <option value="7">7 days before</option>
              <option value="15">15 days before</option>
              <option value="30">30 days before</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes (Optional)</label>
            <textarea
              id="notes"
              name="notes"
              placeholder="Add any additional details..."
              value={formData.notes}
              onChange={handleChange}
              maxLength={500}
              rows="4"
            />
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            <PlusCircle size={18} />
            {loading ? "Adding..." : "Add Item"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddItem;
