"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, Product } from "@/types";

type CartState = {
  items: CartItem[];
  hydrated: boolean;
  addSequence: number;
  lastAdded: { productId: string; name: string; image: string; price: number; sequence: number } | null;
  addItem: (product: Product, quantity?: number, variant?: string) => void;
  dismissLastAdded: (sequence: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
  setHydrated: (hydrated: boolean) => void;
};

function sanitizeItem(item: CartItem): CartItem | null {
  if (
    !item ||
    typeof item.id !== "string" ||
    typeof item.name !== "string" ||
    typeof item.image !== "string" ||
    typeof item.variant !== "string" ||
    !Number.isFinite(item.price) ||
    !Number.isInteger(item.stock) ||
    !Number.isInteger(item.quantity) ||
    item.stock < 1
  ) return null;
  return { ...item, quantity: Math.min(item.stock, Math.max(1, item.quantity)) };
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hydrated: false,
      addSequence: 0,
      lastAdded: null,
      addItem: (product, quantity = 1, variant = "Standard") =>
        set((state) => {
          if (product.stock < 1) return state;
          const requested = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
          const current = state.items.find(
            (item) => item.id === product.id && item.variant === variant,
          );
          if (current && current.quantity >= current.stock) return state;
          const sequence = state.addSequence + 1;
          return {
            items: current
              ? state.items.map((item) =>
                item.id === product.id && item.variant === variant
                  ? { ...item, quantity: Math.min(item.stock, item.quantity + requested) }
                  : item,
              )
              : [
              ...state.items,
              {
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image: product.image,
                imageAlt: product.imageAlt,
                tone: product.tone,
                stock: product.stock,
                quantity: Math.min(product.stock, requested),
                variant,
              },
              ],
            addSequence: sequence,
            lastAdded: { productId: product.id, name: product.name, image: product.image, price: product.price, sequence },
          };
        }),
      dismissLastAdded: (sequence) =>
        set((state) => state.lastAdded?.sequence === sequence ? { lastAdded: null } : state),
      removeItem: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.filter(
            (item) => item.id !== productId || item.variant !== variant,
          ),
        })),
      increaseQuantity: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId && item.variant === variant
              ? { ...item, quantity: Math.min(item.stock, item.quantity + 1) }
              : item,
          ),
        })),
      decreaseQuantity: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId && item.variant === variant
              ? { ...item, quantity: Math.min(item.stock, Math.max(1, item.quantity - 1)) }
              : item,
          ),
        })),
      clearCart: () => set({ items: [] }),
      setItems: (items) => set({ items: items.map(sanitizeItem).filter((item): item is CartItem => item !== null) }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "morrow-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      skipHydration: true,
      onRehydrateStorage: () => (state, error) => {
        if (error) console.error("Could not restore the saved bag.", error);
        state?.setItems(state.items);
        state?.setHydrated(true);
      },
    },
  ),
);
