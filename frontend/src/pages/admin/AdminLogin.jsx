import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Shield, Star } from "lucide-react";
import { useAuth, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { user, isAdmin, login, logout } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const loggedIn = await login(email, password);
      if (loggedIn.role !== "admin") {
        logout();
        error("This account does not have Shop Owner (admin) permissions.");
        return;
      }
      success("Signed in to Owner Panel.");
      navigate("/admin", { replace: true });
    } catch (err) {
      error(err.message || "Invalid owner credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-black)",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
    >
      <div className="auth-card" style={{ margin: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <span className="brand-logo__mark">
            <Star size={20} fill="currentColor" />
          </span>
          <div>
            <strong style={{ fontFamily: "var(--font-display)", fontSize: 22 }}>
              STAR POWER TOOLS
            </strong>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--color-yellow-ink)" }}>
              OWNER ADMIN PORTAL
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: 30, textTransform: "uppercase", marginBottom: 16 }}>
          Owner Sign In
        </h1>

        {user && !isAdmin && (
          <div
            style={{
              padding: 10,
              borderRadius: 6,
              background: "var(--color-warning-bg)",
              color: "var(--color-warning)",
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            Currently signed in as customer ({user.email}). Please enter owner credentials.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <Input
            label="Owner Email *"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter owner email"
            required
          />
          <Input
            label="Password *"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            <Shield size={17} /> {submitting ? "Verifying..." : "Enter Admin Panel"}
          </Button>
        </form>

        <div style={{ marginTop: 18, textAlign: "center" }}>
          <a
            href={import.meta.env.VITE_CUSTOMER_URL || "http://localhost:5173/"}
            style={{ fontSize: 13, color: "var(--color-steel-500)" }}
          >
            ← Open Customer Storefront
          </a>
        </div>
      </div>
    </div>
  );
}
