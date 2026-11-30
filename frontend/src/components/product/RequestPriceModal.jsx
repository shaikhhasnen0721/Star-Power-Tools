import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { api } from "../../api/client";
import { useAuth, useSettings, useToast } from "../../context/contexts";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";

export default function RequestPriceModal({ product, open, onClose }) {
  const { user } = useAuth();
  const { openWhatsApp } = useSettings();
  const { success, error } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState(
    product ? `Please share the latest price and availability for ${product.name}.` : ""
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post("/api/enquiries", {
        name,
        phone,
        email,
        message,
        product: product?._id || product?.id || null,
        source: "request-price",
      });
      success("Price request sent! We will contact you shortly.");
      onClose();
    } catch (err) {
      error(err.message || "Unable to submit enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Request Best Price">
      {product && (
        <div
          style={{
            padding: 12,
            borderRadius: 6,
            background: "var(--color-surface-muted)",
            marginBottom: 16,
            fontSize: 13,
          }}
        >
          <strong>{product.name}</strong>
          <div style={{ color: "var(--color-steel-500)", marginTop: 2 }}>
            {product.brand} · {product.category}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
        <Input
          label="Your Name *"
          name="enquiryName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter full name"
          required
        />
        <Input
          label="Phone / WhatsApp Number *"
          name="enquiryPhone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98765 43210"
          required
        />
        <Input
          label="Email (Optional)"
          name="enquiryEmail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <Input
          label="Requirement / Quantity *"
          name="enquiryMessage"
          as="textarea"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
          <Button type="submit" variant="primary" disabled={submitting} style={{ flex: 1 }}>
            <Send size={15} /> {submitting ? "Sending..." : "Submit Request"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => openWhatsApp(product?.name)}
          >
            <MessageCircle size={15} /> WhatsApp
          </Button>
        </div>
      </form>
    </Modal>
  );
}
