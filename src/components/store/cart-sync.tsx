"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

export function CartSync() {
  const { data: session, status } = useSession();
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const setItems = useCartStore((state) => state.setItems);
  const clearCart = useCartStore((state) => state.clearCart);
  const previousUser = useRef<string | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!hydrated || status !== "authenticated" || !session.user?.id) {
      if (status === "unauthenticated" && previousUser.current) {
        clearCart();
        window.localStorage.removeItem(`morrow-cart-synced:${previousUser.current}`);
        previousUser.current = null;
      }
      initialized.current = false;
      return;
    }

    const userId = session.user.id;
    if (previousUser.current === userId) return;
    previousUser.current = userId;
    initialized.current = false;

    const sync = async () => {
      const marker = `morrow-cart-synced:${userId}`;
      const isFirstSync = window.localStorage.getItem(marker) !== "true";
      const response = await fetch("/api/cart", {
        method: isFirstSync ? "PUT" : "GET",
        headers: isFirstSync ? { "Content-Type": "application/json" } : undefined,
        body: isFirstSync
          ? JSON.stringify({ mode: "merge", items: items.map(({ id, variant, quantity }) => ({ productId: id, variant, quantity })) })
          : undefined,
      });
      if (!response.ok) throw new Error("Could not sync your bag.");
      const data = (await response.json()) as { items: typeof items };
      setItems(data.items);
      window.localStorage.setItem(marker, "true");
      initialized.current = true;
    };

    void sync().catch((error: unknown) => {
      console.error("Cart sync failed", error);
    });
  }, [clearCart, hydrated, items, session, setItems, status]);

  useEffect(() => {
    if (!hydrated || status !== "authenticated" || !session?.user?.id || !previousUser.current || !initialized.current) return;
    const timeout = window.setTimeout(async () => {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "replace", items: items.map(({ id, variant, quantity }) => ({ productId: id, variant, quantity })) }),
      });
      if (!response.ok) console.error("Could not save your bag.");
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [hydrated, items, session?.user?.id, status]);

  return null;
}
