import { Suspense } from "react";
import { ProductCatalog } from "@/components/store/product-catalog";
import { ProductGrid } from "@/components/store/product-grid";
import { getCatalogProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function ProductsPage() {
  const catalog = await getCatalogProducts();
  return (
    <div className="page-shell">
      <div className="page-topline">THE MORROW COLLECTION <span>/</span> 01—{String(catalog.length).padStart(2, "0")}</div>
      <h1 className="page-title">Good things, all here.</h1>
      <p className="page-description">A thoughtful edit of useful, beautiful things. Find the piece that feels like it was already yours.</p>
      <Suspense fallback={<ProductGrid items={catalog} />}>
        <ProductCatalog initialProducts={catalog} />
      </Suspense>
    </div>
  );
}
