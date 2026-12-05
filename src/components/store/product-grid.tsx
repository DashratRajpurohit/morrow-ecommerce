import { ProductCard } from "@/components/store/product-card";
import type { Product } from "@/types";

export function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length) {
    return <p className="empty-products">Nothing in this collection just yet. Try another filter.</p>;
  }
  return (
    <div className="product-grid">
      {items.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
    </div>
  );
}
