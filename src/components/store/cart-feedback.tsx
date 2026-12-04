"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { useEffect } from "react";
import { formatPrice } from "@/lib/products";
import { useCartStore } from "@/lib/stores/cart.store";

export function CartFeedback() {
  const lastAdded = useCartStore((state) => state.lastAdded);
  const dismissLastAdded = useCartStore((state) => state.dismissLastAdded);

  useEffect(() => {
    if (!lastAdded) return;
    const timeout = window.setTimeout(() => dismissLastAdded(lastAdded.sequence), 3600);
    return () => window.clearTimeout(timeout);
  }, [lastAdded, dismissLastAdded]);

  if (!lastAdded) return null;

  return (
    <aside className="cart-feedback" key={lastAdded.sequence} role="status" aria-live="polite">
      <div className="cart-feedback-check"><Check size={15} /></div>
      <Image src={lastAdded.image} alt="" width={54} height={62} className="cart-feedback-image" />
      <div className="cart-feedback-copy">
        <span>Added to your bag</span>
        <strong>{lastAdded.name}</strong>
        <small>{formatPrice(lastAdded.price)}</small>
        <Link href="/cart" onClick={() => dismissLastAdded(lastAdded.sequence)}>
          View bag <ArrowRight size={13} />
        </Link>
      </div>
      <button
        className="cart-feedback-close"
        type="button"
        aria-label="Dismiss added to bag message"
        onClick={() => dismissLastAdded(lastAdded.sequence)}
      >
        <X size={15} />
      </button>
    </aside>
  );
}
