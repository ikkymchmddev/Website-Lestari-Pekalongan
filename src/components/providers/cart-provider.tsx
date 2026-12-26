"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { CartItem, Product } from "@/types/database";

const CART_STORAGE_KEY = "wlp-cart-v1";
const EMPTY_CART: CartItem[] = [];
const cartListeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return EMPTY_CART;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function writeCartSnapshot(next: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedItems = next;
  } catch {
    cachedItems = next;
  }
  cartListeners.forEach((cb) => cb());
}

function subscribeCart(callback: () => void) {
  cartListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      cachedRaw = null;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    cartListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addItem: (product: Product, qty?: number) => void;
  updateQuantity: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearVillageItems: (villageId: string) => void;
  clearCart: () => void;
  lastAdded: string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    readCartSnapshot,
    () => EMPTY_CART,
  );
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const addItem = useCallback((product: Product, qty = 1) => {
    const safeQty = Math.max(1, qty);
    const current = readCartSnapshot();
    const existing = current.find((i) => i.product_id === product.id);
    const next = existing
      ? current.map((i) =>
          i.product_id === product.id
            ? { ...i, quantity: Math.min(product.stock || 999, i.quantity + safeQty) }
            : i,
        )
      : [
          ...current,
          {
            product_id: product.id,
            slug: product.slug,
            name: product.name,
            price_idr: product.price_idr,
            unit: product.unit,
            stock: product.stock,
            quantity: Math.min(product.stock || safeQty, safeQty),
            image_url: product.image_url,
            village_id: product.village_id,
            village_name: product.village?.name ?? "Desa Pekalongan",
            waste_bank_id: product.waste_bank_id,
            waste_bank_name: product.waste_bank?.name ?? "Bank Sampah Desa",
            waste_bank_wa: product.waste_bank?.whatsapp_number ?? "",
            batch_code: product.production_batch?.batch_code ?? null,
            waste_category: product.waste_category,
          },
        ];

    writeCartSnapshot(next);
    setLastAdded(product.name);
    window.setTimeout(() => {
      setLastAdded((c) => (c === product.name ? null : c));
    }, 2400);
  }, []);

  const updateQuantity = useCallback((productId: string, qty: number) => {
    const current = readCartSnapshot();
    const next =
      qty <= 0
        ? current.filter((i) => i.product_id !== productId)
        : current.map((i) =>
            i.product_id === productId
              ? { ...i, quantity: Math.min(i.stock || 999, qty) }
              : i,
          );
    writeCartSnapshot(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    writeCartSnapshot(readCartSnapshot().filter((i) => i.product_id !== productId));
  }, []);

  const clearVillageItems = useCallback((villageId: string) => {
    writeCartSnapshot(readCartSnapshot().filter((i) => i.village_id !== villageId));
  }, []);

  const clearCart = useCallback(() => writeCartSnapshot([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: items.reduce((sum, i) => sum + i.price_idr * i.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      clearVillageItems,
      clearCart,
      lastAdded,
    }),
    [items, addItem, updateQuantity, removeItem, clearVillageItems, clearCart, lastAdded],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart harus dipakai di dalam CartProvider");
  }
  return ctx;
}
