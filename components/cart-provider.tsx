"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

export type CartLine = {
  productId: string;
  variantId: string;
  name: string;
  sizeLabel: string;
  unitPriceCents: number;
  quantity: number;
};

type CartContextValue = {
  items: CartLine[];
  addItem: (item: CartLine) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotalCents: number;
};

const STORAGE_KEY = "lush-flow-cart";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value: CartContextValue = {
    items,
    addItem: (nextItem) => {
      setItems((current) => {
        const existing = current.find((item) => item.variantId === nextItem.variantId);

        if (!existing) {
          return [...current, nextItem];
        }

        return current.map((item) =>
          item.variantId === nextItem.variantId
            ? { ...item, quantity: item.quantity + nextItem.quantity }
            : item
        );
      });
    },
    updateQuantity: (variantId, quantity) => {
      setItems((current) =>
        current
          .map((item) => (item.variantId === variantId ? { ...item, quantity } : item))
          .filter((item) => item.quantity > 0)
      );
    },
    removeItem: (variantId) => {
      setItems((current) => current.filter((item) => item.variantId !== variantId));
    },
    clearCart: () => setItems([]),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalCents: items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
