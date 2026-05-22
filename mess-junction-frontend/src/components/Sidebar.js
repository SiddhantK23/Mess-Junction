import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const studentNav = [
  { label: "Dashboard", icon: "⬡", path: "/dashboard" },
  { label: "Browse Messes", icon: "🏠", path: "/messes" },
  { label: "My Subscription", icon: "📋", path: "/my-subscription" },
  { label: "Today's Menu", icon: "🍽", path: "/menu" },
  { label: "Meal Leave", icon: "📅", path: "/leaves" },
  { label: "Feedback", icon: "⭐", path: "/feedback" },
];

const adminNav = [
  { label: "Dashboard", icon: "⬡", path: "/dashboard" },
  { label: "My Mess", icon: "🏠", path: "/my-mess" },
  { label: "Meal Plans", icon: "📋", path: "/meal-plans" },
  { label: "Menu Manager", icon: "🍽", path: "/menu-manager" },
  { label: "Subscriptions", icon: "👥", path: "/subscriptions" },
  { label: "Leave Requests", icon: "📅", path: "/leave-requests" },
  { label: "Notices", icon: "📢", path: "/notices" },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const navItems = isAdmin ? adminNav : studentNav;
  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "MJ";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-text">Mess<span className="logo-dot">·</span>Junction</div>
        <div className="logo-sub">{isAdmin ? "Admin Panel" : "Student Portal"}</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Menu</div>
        {navItems.map(item => (
          <div
            key={item.path}
            className={`nav-item ${pathname === item.path ? "active" : ""}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}

        <div className="nav-section-label" style={{ marginTop: 16 }}>Account</div>
        <div
          className={`nav-item ${pathname === "/profile" ? "active" : ""}`}
          onClick={() => navigate("/profile")}
        >
          <span className="nav-icon">👤</span>
          Profile
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="user-pill">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button className="btn-logout" onClick={logout} title="Logout">✕</button>
        </div>
      </div>
    </aside>
  );
}
