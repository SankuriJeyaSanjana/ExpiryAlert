
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Clock,
  Leaf,
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Leaf size={28} />
        <h2>ExpiryAlert</h2>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        <NavLink to="/" end className="nav-link">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/items" className="nav-link">
          <Package size={20} />
          <span>My Items</span>
        </NavLink>

        <NavLink to="/add-item" className="nav-link">
          <PlusCircle size={20} />
          <span>Add New Item</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <Clock size={18} />
        <span>Never miss an expiry!</span>
      </div>
    </aside>
  );
}

export default Sidebar;
