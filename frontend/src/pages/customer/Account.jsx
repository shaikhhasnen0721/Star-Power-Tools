import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, MapPin, Plus, Trash2 } from "lucide-react";
import { api } from "../../api/client";
import { useAuth, useToast } from "../../context/contexts";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";

export default function Account() {
  const { user, setUser, logout } = useAuth();
  const { success, error } = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [newAddress, setNewAddress] = useState({
    label: "Workshop",
    address: "",
    city: "",
    pincode: "",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/api/orders/my")
      .then((res) => {
        if (active) setOrders(res.orders || []);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put("/api/auth/me", profile);
      setUser(res.user);
      success("Profile updated.");
    } catch (err) {
      error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      const updatedAddresses = [...(user?.addresses || []), newAddress];
      const res = await api.put("/api/auth/me", { addresses: updatedAddresses });
      setUser(res.user);
      setNewAddress({ label: "Workshop", address: "", city: "", pincode: "" });
      success("Address added.");
    } catch (err) {
      error(err.message);
    }
  };

  const removeAddress = async (index) => {
    try {
      const updatedAddresses = (user?.addresses || []).filter((_, i) => i !== index);
      const res = await api.put("/api/auth/me", { addresses: updatedAddresses });
      setUser(res.user);
      success("Address removed.");
    } catch (err) {
      error(err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put("/api/auth/change-password", passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      success("Password updated successfully.");
    } catch (err) {
      error(err.message);
    }
  };

  return (
    <section className="section-pad">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">Customer Dashboard</span>
            <h1>
              Welcome, {user?.name}<span>.</span>
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut size={15} /> Logout
          </Button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          <form className="surface-card" onSubmit={saveProfile} style={{ display: "grid", gap: 14 }}>
            <h2 style={{ fontSize: 22, textTransform: "uppercase" }}>Profile Details</h2>
            <Input
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input label="Email" value={user?.email || ""} disabled />
            <Input
              label="Phone Number"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
            />
            <Button type="submit" variant="dark" disabled={saving}>
              Save Profile
            </Button>
          </form>

          <form className="surface-card" onSubmit={handlePasswordChange} style={{ display: "grid", gap: 14 }}>
            <h2 style={{ fontSize: 22, textTransform: "uppercase" }}>Change Password</h2>
            <Input
              label="Current Password"
              type="password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
              required
            />
            <Input
              label="New Password (min 8 chars)"
              type="password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
              minLength={8}
              required
            />
            <Button type="submit" variant="outline">
              Update Password
            </Button>
          </form>
        </div>

        <div className="surface-card" style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 22, textTransform: "uppercase", marginBottom: 14 }}>
            Saved Delivery Addresses
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 18 }}>
            {(user?.addresses || []).map((addr, idx) => (
              <div
                key={addr._id || idx}
                style={{
                  padding: 14,
                  borderRadius: 8,
                  border: "1px solid var(--color-border)",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <MapPin size={14} /> {addr.label}
                  </strong>
                  <p style={{ color: "var(--color-steel-700)", marginTop: 4 }}>{addr.address}</p>
                  <p style={{ color: "var(--color-steel-500)" }}>
                    {addr.city} - {addr.pincode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeAddress(idx)}
                  aria-label="Remove address"
                  style={{ border: "none", background: "transparent", color: "var(--color-danger)", alignSelf: "start" }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={addAddress}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: 12,
              alignItems: "end",
            }}
          >
            <Input
              label="Label"
              value={newAddress.label}
              onChange={(e) => setNewAddress((a) => ({ ...a, label: e.target.value }))}
            />
            <Input
              label="Street Address *"
              value={newAddress.address}
              onChange={(e) => setNewAddress((a) => ({ ...a, address: e.target.value }))}
              required
            />
            <Input
              label="City *"
              value={newAddress.city}
              onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
              required
            />
            <Input
              label="Pincode *"
              value={newAddress.pincode}
              onChange={(e) => setNewAddress((a) => ({ ...a, pincode: e.target.value }))}
              required
            />
            <Button type="submit" variant="primary">
              <Plus size={16} /> Add Address
            </Button>
          </form>
        </div>

        <div className="surface-card" style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 22, textTransform: "uppercase", marginBottom: 14 }}>
            My Order History
          </h2>
          {ordersLoading ? (
            <Skeleton height={120} />
          ) : orders.length === 0 ? (
            <p style={{ fontSize: 14, color: "var(--color-steel-500)" }}>
              You have not placed any orders yet.{" "}
              <Link to="/shop" style={{ fontWeight: 700, color: "var(--color-black)" }}>
                Start shopping
              </Link>
              .
            </p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {orders.map((order) => (
                <div
                  key={order._id}
                  style={{
                    padding: 14,
                    borderRadius: 8,
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 14 }}>Order #{order._id.slice(-8).toUpperCase()}</strong>
                    <p style={{ fontSize: 12, color: "var(--color-steel-500)" }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")} · {order.items.length} item(s)
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                      {order.paymentStatus}
                    </Badge>
                    <Badge variant={order.orderStatus === "cancelled" ? "danger" : "yellow"}>
                      {order.orderStatus}
                    </Badge>
                    <strong>₹{Number(order.totalAmount).toLocaleString("en-IN")}</strong>
                    <Link
                      to={`/track-order?orderId=${encodeURIComponent(order._id)}`}
                      className="btn btn--outline btn--sm"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
