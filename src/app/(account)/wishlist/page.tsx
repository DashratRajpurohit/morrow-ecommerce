"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/store/product-grid";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { products } from "@/lib/products";

export default function WishlistPage() {
  const ids = useWishlistStore((state) => state.productIds);
  const saved = products.filter((product) => ids.includes(product.id));
  return (
    <div className="account-page">
      <div className="page-topline">THE THINGS YOU’VE SAVED</div>
      <h1 className="account-page-title">A someday list.</h1>
      {saved.length ? <ProductGrid items={saved} /> : <div className="account-empty"><h2>Nothing saved just yet.</h2><p>Keep an eye out for something that feels like you.</p><Link className="text-link" href="/products">Find your something ↗</Link></div>}
    </div>
  );
}
