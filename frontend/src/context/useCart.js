import { useState, useCallback } from "react";

export function useCart() {
  const [cart, setCart] = useState([]);

  const addToCart = useCallback((book) => {
    if (!book || book.stock <= 0) return;
    setCart((c) => {
      const existing = c.find((i) => i.id === book.id);
      if (existing) return c.map((i) => (i.id === book.id ? { ...i, qty: Math.min(i.qty + 1, book.stock) } : i));
      return [...c, { ...book, qty: 1 }];
    });
  }, []);

  const changeQty = useCallback((id, delta) => {
    setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i)));
  }, []);

  const removeFromCart = useCallback((id) => setCart((c) => c.filter((i) => i.id !== id)), []);
  const clearCart = useCallback(() => setCart([]), []);
  const total = cart.reduce((a, i) => a + i.price * i.qty, 0);

  return { cart, addToCart, changeQty, removeFromCart, clearCart, total };
}
