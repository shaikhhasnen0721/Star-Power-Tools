import { MessageCircle } from "lucide-react";
import { useSettings } from "../../context/contexts";

export default function WhatsAppFloat() {
  const { openWhatsApp } = useSettings();

  return (
    <button
      type="button"
      className="whatsapp-float"
      onClick={() => openWhatsApp()}
      aria-label="Chat with us on WhatsApp"
    >
      <MessageCircle size={20} />
      <span className="whatsapp-float__label">WhatsApp Shop</span>
    </button>
  );
}
