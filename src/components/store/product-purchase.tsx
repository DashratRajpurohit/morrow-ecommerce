"use client";

import { useState } from "react";
import { Check, Heart, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { Product } from "@/types";

export function ProductPurchase({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [selectedShade, setSelectedShade] = useState(0);
  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const isWishlisted = useWishlistStore((state) => state.isWishlisted(product.id));

  function addToBag() {
    addItem(product, quantity, `Shade ${selectedShade + 1}`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <>
      <div className="detail-option">COLOUR · {product.colors.length} QUIET SHADES</div>
      <div className="detail-colors">
        {product.colors.map((color, index) => (
          <button
            key={color}
            className={index === selectedShade ? "selected" : ""}
            style={{ backgroundColor: color }}
            aria-label={`Choose shade ${index + 1}`}
            aria-pressed={index === selectedShade}
            onClick={() => setSelectedShade(index)}
          />
        ))}
      </div>
      <div className="detail-option">QUANTITY</div>
      <div className="quantity-control">
        <button aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={13} /></button>
        <span>{quantity}</span>
        <button aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))} disabled={quantity >= product.stock}><Plus size={13} /></button>
      </div>
      <div className="detail-features" style={{ borderTop: 0, marginTop: 22, paddingTop: 0 }}>
        <span><Truck size={15} /> Free delivery over ₹5,000</span>
        <span>30-day easy returns</span>
      </div>
      <div className="hero-actions" style={{ gap: 10 }}>
        <button className={`button-dark detail-add ${added ? "is-added" : ""}`} onClick={addToBag} disabled={product.stock < 1}>
          {added ? <><Check size={16} /> ADDED TO YOUR BAG</> : <><ShoppingBag size={15} /> ADD TO BAG · ₹{product.price.toLocaleString("en-IN")}</>}
        </button>
        <button
          className={`wishlist-button ${isWishlisted ? "is-wishlisted" : ""}`}
          style={{ position: "static", flex: "0 0 49px", height: 49, border: "1px solid var(--line)", background: "transparent" }}
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={17} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>
    </>
  );
}
