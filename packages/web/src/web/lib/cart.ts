// Cart state management using localStorage + custom events

export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  pixPrice: number | null;
  size: string;
  quantity: number;
}

const CART_KEY = "ftl_cart";

export function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cartUpdated"));
}

export function addToCart(item: CartItem) {
  const cart = getCart();
  const existing = cart.findIndex(i => i.productId === item.productId && i.size === item.size);
  if (existing >= 0) {
    cart[existing].quantity += item.quantity;
  } else {
    cart.push(item);
  }
  saveCart(cart);
}

export function removeFromCart(productId: number, size: string) {
  const cart = getCart().filter(i => !(i.productId === productId && i.size === size));
  saveCart(cart);
}

export function updateQuantity(productId: number, size: string, quantity: number) {
  const cart = getCart().map(i =>
    i.productId === productId && i.size === size ? { ...i, quantity } : i
  );
  saveCart(cart.filter(i => i.quantity > 0));
}

export function clearCart() {
  saveCart([]);
}

export function getCartTotal(items: CartItem[], usePix = false): number {
  return items.reduce((sum, item) => {
    const price = usePix && item.pixPrice ? item.pixPrice : item.price;
    return sum + price * item.quantity;
  }, 0);
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
