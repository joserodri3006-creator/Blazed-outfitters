'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CartItem } from "@/lib/cart";
import {
  addToCart as _add,
  clearCart as _clear,
  getCart,
  removeFromCart as _remove,
  updateQuantity as _update,
} from "@/lib/cart";

interface CartContextValue {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number, size: string, color: string) => void;
  updateQuantity: (id: number, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  count: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  /* Hydrate from localStorage once on mount */
  useEffect(() => {
    setItems(getCart());
  }, []);

  const refresh = () => setItems(getCart());

  const addToCart = useCallback((item: CartItem) => {
    _add(item);
    refresh();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeFromCart = useCallback(
    (id: number, size: string, color: string) => {
      _remove(id, size, color);
      refresh();
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const updateQuantity = useCallback(
    (id: number, size: string, color: string, qty: number) => {
      _update(id, size, color, qty);
      refresh();
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const clearCart = useCallback(() => {
    _clear();
    refresh();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce(
    (sum, i) => sum + parseFloat(i.price || "0") * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, count, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
