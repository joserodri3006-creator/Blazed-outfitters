'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

// 3-fuer-2: berechnet welche Sale-Items gratis sind (die guenstigsten)
function calcThreeForTwo(items: CartItem[]): { discount: number; freeItems: CartItem[] } {
  // Alle Sale-Items flach aufloesen (je quantity ein Eintrag)
  const saleFlat: { item: CartItem; price: number }[] = [];
  for (const item of items) {
    if (!item.isSaleProduct) continue;
    for (let q = 0; q < item.quantity; q++) {
      saleFlat.push({ item, price: parseFloat(item.price || "0") });
    }
  }

  const totalSale = saleFlat.length;
  const freeCount = Math.floor(totalSale / 3); // 3 kaufen -> 1 gratis, 6 -> 2, etc.

  if (freeCount === 0) return { discount: 0, freeItems: [] };

  // Guenstigste zuerst sortieren -> die bekommen "gratis"
  const sorted = [...saleFlat].sort((a, b) => a.price - b.price);
  const freeSlots = sorted.slice(0, freeCount);

  const discount = freeSlots.reduce((sum, s) => sum + s.price, 0);
  const freeItems = freeSlots.map((s) => s.item);

  return { discount: Math.round(discount * 100) / 100, freeItems };
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number, size: string, color: string) => void;
  updateQuantity: (id: number, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  count: number;
  total: number;
  saleItemCount: number;
  threeForTwoDiscount: number;
  threeForTwoFreeItems: CartItem[];
  totalAfterDiscount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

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

  const saleItemCount = items
    .filter((i) => i.isSaleProduct)
    .reduce((sum, i) => sum + i.quantity, 0);

  const { discount: threeForTwoDiscount, freeItems: threeForTwoFreeItems } =
    useMemo(() => calcThreeForTwo(items), [items]);

  const totalAfterDiscount = Math.max(0, total - threeForTwoDiscount);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        count,
        total,
        saleItemCount,
        threeForTwoDiscount,
        threeForTwoFreeItems,
        totalAfterDiscount,
      }}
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
