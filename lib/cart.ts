const CART_KEY = "blazed_cart";

export interface CartItem {
  id: number;
  name: string;
  price: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  slug: string;
  variation_id?: number;
  source?: "supabase";
  giftCard?: {
    value: number;
  };
  bundle?: {
    type: "tee_duo" | "duo";
    category?: "tee" | "pullover" | "hoodie";
    items: Array<{ slug: string; size: string }>;
  };
  isSaleProduct?: boolean; // 3-fuer-2 Aktion gilt nur fuer Sale-Produkte
}

function itemKey(id: number, size: string, color: string): string {
  return `${id}::${size}::${color}`;
}

function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addToCart(item: CartItem): void {
  const items = getCart();
  const key = itemKey(item.id, item.size, item.color);
  const existing = items.find((i) => itemKey(i.id, i.size, i.color) === key);
  if (existing) {
    existing.quantity += item.quantity;
  } else {
    items.push(item);
  }
  saveCart(items);
}

export function removeFromCart(id: number, size: string, color: string): void {
  const key = itemKey(id, size, color);
  saveCart(getCart().filter((i) => itemKey(i.id, i.size, i.color) !== key));
}

export function updateQuantity(
  id: number,
  size: string,
  color: string,
  qty: number
): void {
  if (qty <= 0) {
    removeFromCart(id, size, color);
    return;
  }
  const items = getCart();
  const item = items.find(
    (i) => itemKey(i.id, i.size, i.color) === itemKey(id, size, color)
  );
  if (item) {
    item.quantity = qty;
    saveCart(items);
  }
}

export function clearCart(): void {
  localStorage.removeItem(CART_KEY);
}

export function getCartCount(): number {
  return getCart().reduce((sum, i) => sum + i.quantity, 0);
}

export function getCartTotal(): number {
  return getCart().reduce(
    (sum, i) => sum + parseFloat(i.price || "0") * i.quantity,
    0
  );
}
