"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Heart, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { formatPrice } from "@/lib/products";
import type { Product } from "@/types";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const card = useRef<HTMLElement>(null);
  const addedTimer = useRef<number | undefined>(undefined);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const isWishlisted = useWishlistStore((state) => state.isWishlisted(product.id));

  useEffect(() => {
    const node = card.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.remove("reveal-pending");
      node.classList.add("reveal-visible");
      observer.unobserve(node);
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });

    node.classList.add("reveal-pending");
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (addedTimer.current !== undefined) window.clearTimeout(addedTimer.current);
    };
  }, []);

  function quickAdd() {
    addItem(product);
    setAdded(true);
    if (addedTimer.current !== undefined) window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 1400);
  }

  return (
    <article ref={card} className="product-card" style={{ animationDelay: `${Math.min(index * 70, 280)}ms` }}>
      <div className={`product-image-wrap tone-${product.tone}`}>
        <Link href={`/products/${product.id}`} className="product-image-link" tabIndex={-1} aria-hidden="true">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
            className="product-image"
          />
        </Link>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          className={`wishlist-button ${isWishlisted ? "is-wishlisted" : ""}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <Heart size={17} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
        <button
          className={`quick-add ${added ? "is-added" : ""}`}
          onClick={quickAdd}
          disabled={product.stock < 1}
          aria-label={added ? `${product.name} added to bag` : `Add ${product.name} to bag`}
        >
          {added ? <Check size={16} /> : <Plus size={16} />}
          <span>{added ? "ADDED TO BAG" : "ADD TO BAG"}</span>
        </button>
        <Link href={`/products/${product.id}`} className="image-open" aria-label={`View ${product.name}`}>
          <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="product-meta">
        <div className="product-heading">
          <div>
            <span className="product-brand">{product.brand}</span>
            <Link className="product-name" href={`/products/${product.id}`}>{product.name}</Link>
          </div>
          <span className="product-price">{formatPrice(product.price)}</span>
        </div>
        <div className="product-submeta">
          <span>{product.category} · <span className="star">★</span> {product.rating.toFixed(1)}</span>
          <span className="color-dots" aria-label={`${product.colors.length} color options`}>
            {product.colors.slice(0, 3).map((color) => (
              <i key={color} style={{ backgroundColor: color }} />
            ))}
          </span>
        </div>
      </div>
    </article>
  );
}
