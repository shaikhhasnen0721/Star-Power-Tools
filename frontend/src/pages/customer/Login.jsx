import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const loggedInUser = await login(email, password);
      success(`Welcome back, ${loggedInUser.name}!`);
      const target = location.state?.from?.pathname || "/account";
      navigate(target, { replace: true });
    } catch (err) {
      error(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-card">
        <span className="eyebrow">Customer Account</span>
        <h1 style={{ fontSize: 32, textTransform: "uppercase", marginBlock: "6px 18px" }}>
          Sign In
        </h1>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <Input
            label="Email Address"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            <LogIn size={17} /> {submitting ? "Signing in..." : "Login"}
          </Button>
        </form>

        <p style={{ marginTop: 18, fontSize: 13, color: "var(--color-steel-500)", textAlign: "center" }}>
          New customer?{" "}
          <Link to="/register" style={{ fontWeight: 700, color: "var(--color-black)" }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
