import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Star,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/contexts";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/settings", label: "Shop Settings", icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const segments = location.pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="admin-shell">
      <div
        className={`drawer-overlay ${sidebarOpen ? "drawer-overlay--open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? "admin-sidebar--open" : ""}`}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link to="/admin" className="brand-logo" onClick={() => setSidebarOpen(false)}>
            <span className="brand-logo__mark">
              <Star size={20} fill="currentColor" />
            </span>
            <span className="brand-logo__text">
              <span className="brand-logo__title">STAR</span>
              <span className="brand-logo__sub">OWNER PANEL</span>
            </span>
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-nav-group" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div
          style={{
            marginTop: "auto",
            paddingTop: 16,
            borderTop: "1px solid rgba(255,255,255,0.12)",
            display: "grid",
            gap: 8,
          }}
        >
          <a
            href={
              import.meta.env.VITE_APP_MODE === "admin"
                ? import.meta.env.VITE_CUSTOMER_URL || "http://localhost:5173/"
                : "/"
            }
            className="admin-nav-link"
          >
            <ExternalLink size={16} />
            <span>View Storefront</span>
          </a>
          <button
            type="button"
            className="admin-nav-link"
            style={{ background: "transparent", border: "none", color: "#fca5a5" }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{
                color: "var(--color-black)",
                borderColor: "var(--color-border)",
              }}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
            >
              <Menu size={18} />
            </button>
            <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              <Link to="/admin" style={{ fontWeight: 700 }}>
                Admin
              </Link>
              {segments.map((seg, i) => (
                <span key={seg + i} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <ChevronRight size={14} color="var(--color-steel-500)" />
                  <span style={{ textTransform: "capitalize", color: "var(--color-steel-700)" }}>
                    {seg.length === 24 ? "Details" : seg}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="hide-mobile" style={{ textAlign: "right", fontSize: 13, flexDirection: "column" }}>
              <div style={{ fontWeight: 700 }}>{user?.name || "Shop Owner"}</div>
              <div style={{ fontSize: 11, color: "var(--color-steel-500)" }}>{user?.email}</div>
            </div>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={handleLogout}
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
