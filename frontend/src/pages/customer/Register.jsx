import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { success, error } = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      error("Password must be at least 8 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      error("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      success("Account created successfully!");
      navigate("/account");
    } catch (err) {
      error(err.message || "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-card">
        <span className="eyebrow">Join Star Power Tools</span>
        <h1 style={{ fontSize: 32, textTransform: "uppercase", marginBlock: "6px 18px" }}>
          Create Account
        </h1>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <Input
            label="Full Name *"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <Input
            label="Email Address *"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Input
            label="Phone Number"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="10-digit mobile number"
          />
          <Input
            label="Password (min 8 chars) *"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />
          <Input
            label="Confirm Password *"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            <UserPlus size={17} /> {submitting ? "Creating account..." : "Register"}
          </Button>
        </form>

        <p style={{ marginTop: 18, fontSize: 13, color: "var(--color-steel-500)", textAlign: "center" }}>
          Already registered?{" "}
          <Link to="/login" style={{ fontWeight: 700, color: "var(--color-black)" }}>
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
