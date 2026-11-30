import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { X, Search, ChevronRight, LogOut, User } from "lucide-react";
import { useAuth } from "../../context/contexts";

export default function MobileMenu({ open, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    onClose();
    navigate(query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : "/shop");
  };

  return (
    <>
      <div
        className={`drawer-overlay ${open ? "drawer-overlay--open" : ""}`}
        onClick={onClose}
      />
      <aside
        className={`drawer-panel drawer-panel--left ${open ? "drawer-panel--open" : ""}`}
        aria-label="Mobile menu"
      >
        <div
          className="drawer-header"
          style={{ borderBottomColor: "rgba(255,255,255,0.12)" }}
        >
          <h2>Menu</h2>
          <button
            type="button"
            className="modal-close"
            style={{ background: "#27272a", borderColor: "#3f3f46", color: "#fff" }}
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSearch} style={{ padding: "16px 16px 4px" }}>
          <div style={{ position: "relative" }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#a1a1aa",
              }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools & blades..."
              style={{
                width: "100%",
                height: 40,
                padding: "0 12px 0 36px",
                borderRadius: 6,
                border: "1px solid #3f3f46",
                background: "#27272a",
                color: "#fff",
                fontSize: 14,
              }}
            />
          </div>
        </form>

        <nav className="mobile-nav-list">
          <NavLink to="/" end className="mobile-nav-link" onClick={onClose}>
            <span>Home</span>
            <ChevronRight size={16} />
          </NavLink>
          <NavLink to="/shop" className="mobile-nav-link" onClick={onClose}>
            <span>Shop Catalogue</span>
            <ChevronRight size={16} />
          </NavLink>
          <NavLink to="/cart" className="mobile-nav-link" onClick={onClose}>
            <span>Shopping Cart</span>
            <ChevronRight size={16} />
          </NavLink>
          <NavLink to="/track-order" className="mobile-nav-link" onClick={onClose}>
            <span>Track Order</span>
            <ChevronRight size={16} />
          </NavLink>
          <NavLink to="/about" className="mobile-nav-link" onClick={onClose}>
            <span>About Us</span>
            <ChevronRight size={16} />
          </NavLink>
          <NavLink to="/contact" className="mobile-nav-link" onClick={onClose}>
            <span>Contact &amp; Enquiry</span>
            <ChevronRight size={16} />
          </NavLink>

          <div
            style={{
              height: 1,
              background: "rgba(255,255,255,0.1)",
              margin: "10px 0",
            }}
          />

          {user ? (
            <>
              <NavLink to="/account" className="mobile-nav-link" onClick={onClose}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <User size={16} /> My Account ({user.name.split(" ")[0]})
                </span>
                <ChevronRight size={16} />
              </NavLink>
              <button
                type="button"
                className="mobile-nav-link"
                style={{ background: "transparent", border: "none", textAlign: "left" }}
                onClick={() => {
                  logout();
                  onClose();
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#f87171" }}>
                  <LogOut size={16} /> Logout
                </span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="mobile-nav-link" onClick={onClose}>
                <span>Customer Login</span>
                <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/register" className="mobile-nav-link" onClick={onClose}>
                <span>Create Account</span>
                <ChevronRight size={16} />
              </NavLink>
            </>
          )}
        </nav>
      </aside>
    </>
  );
}
