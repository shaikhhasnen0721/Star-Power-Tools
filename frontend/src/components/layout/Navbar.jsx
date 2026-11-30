import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  ShoppingCart,
  Star,
  User,
  UserPlus,
  LogOut,
  PackageSearch,
} from "lucide-react";
import { useAuth, useCart, useSettings, useToast } from "../../context/contexts";

export default function Navbar({ onOpenMobileMenu }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount, setDrawerOpen } = useCart();
  const { settings } = useSettings();
  const { success } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand-logo" aria-label={`${settings.shopName} Home`}>
          <span className="brand-logo__mark">
            <Star size={20} fill="currentColor" strokeWidth={2} />
          </span>
          <span className="brand-logo__text">
            <span className="brand-logo__title">STAR</span>
            <span className="brand-logo__sub">POWER TOOLS</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Primary navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/track-order">Track Order</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>

        <form className="header-search" onSubmit={handleSearchSubmit} role="search">
          <Search size={16} className="header-search__icon" />
          <input
            type="search"
            placeholder="Search drills, grinders, blades..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search products"
          />
        </form>

        <div className="header-actions">
          <Link
            to="/track-order"
            className="icon-btn hide-mobile"
            title="Track Order"
            aria-label="Track Order"
          >
            <PackageSearch size={17} />
          </Link>

          {user ? (
            <>
              <Link
                to="/account"
                className="icon-btn"
                aria-label="My Account"
                title="My Account"
              >
                <User size={16} />
                <span className="hide-mobile">{user.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                className="icon-btn hide-mobile"
                onClick={() => {
                  logout();
                  success("Logged out successfully.");
                  navigate("/");
                }}
                aria-label="Logout"
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="icon-btn"
                aria-label="Customer Login"
              >
                <User size={16} />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                className="icon-btn hide-mobile"
                style={{
                  background: "var(--color-yellow)",
                  borderColor: "var(--color-yellow)",
                  color: "#ffffff",
                }}
                aria-label="Create Customer Account"
              >
                <UserPlus size={15} />
                <span>Register</span>
              </Link>
            </>
          )}

          <button
            type="button"
            className="icon-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open shopping cart with ${cartCount} items`}
          >
            <ShoppingCart size={17} />
            <span className="cart-badge">{cartCount}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
