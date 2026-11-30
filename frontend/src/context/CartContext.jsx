import { useCallback, useEffect, useMemo, useState } from "react";
import { CartContext, useToast } from "./contexts";

const CART_STORAGE_KEY = "starPowerToolsCart";

export function CartProvider({ children }) {
  const { success, warning, error } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      const id = product._id || product.id;
      if (!product.price || product.price <= 0) {
        warning("Online purchase price is not listed for this tool. Please request a quote.");
        return false;
      }
      if (!product.stock || product.stock <= 0) {
        error("This product is currently out of stock.");
        return false;
      }

      let addedMessage = "";
      let limitHit = false;

      setCart((prev) => {
        const existing = prev.find((item) => item.id === id);
        if (existing) {
          const nextQty = existing.quantity + quantity;
          if (nextQty > product.stock) {
            limitHit = true;
            return prev;
          }
          addedMessage = `Updated ${product.name} quantity in cart.`;
          return prev.map((item) =>
            item.id === id ? { ...item, quantity: nextQty, stock: product.stock } : item
          );
        }

        const safeQty = Math.min(quantity, product.stock);
        addedMessage = `${product.name} added to cart.`;
        return [
          ...prev,
          {
            id,
            _id: id,
            name: product.name,
            brand: product.brand,
            category: product.category,
            price: product.price,
            image: product.image || product.images?.[0] || "",
            stock: product.stock,
            quantity: safeQty,
          },
        ];
      });

      if (limitHit) {
        warning(`Only ${product.stock} unit(s) available in stock.`);
        return false;
      }
      if (addedMessage) {
        success(addedMessage);
      }
      return true;
    },
    [error, success, warning]
  );

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, nextQty) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const clamped = Math.max(1, Math.min(Number(nextQty) || 1, item.stock || 99));
        return { ...item, quantity: clamped };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartTotal,
      cartCount,
      drawerOpen,
      setDrawerOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      cart,
      cartTotal,
      cartCount,
      drawerOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
