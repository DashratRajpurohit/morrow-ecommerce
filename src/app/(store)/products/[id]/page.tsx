import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Star } from "lucide-react";
import { ProductGrid } from "@/components/store/product-grid";
import { ProductPurchase } from "@/components/store/product-purchase";
import { formatPrice, products as demoProducts } from "@/lib/products";
import { getCatalogProduct, getCatalogProducts } from "@/lib/services/product.service";
import { Suspense } from "react";
import { ProductReviewsSection } from "@/components/store/product-reviews-section";

export const revalidate = 60;

export function generateStaticParams() {
  return demoProducts.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getCatalogProduct(id);
  return { title: product?.name ?? "Product" };
}

export default async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getCatalogProduct(id);
  if (!product) notFound();

  const products = await getCatalogProducts();
  const related = products.filter((item) => item.categorySlug === product.categorySlug && item.id !== product.id).slice(0, 3);

  return (
    <div className="page-shell">
      <div className="page-topline"><Link href="/products"><ArrowLeft size={12} /> BACK TO THE COLLECTION</Link><span>/</span>{product.category.toUpperCase()}</div>
      <div className="detail-layout">
        <div className={`detail-photo tone-${product.tone}`}>
          <Image src={product.image} alt={product.imageAlt} fill priority sizes="(max-width: 650px) 90vw, 52vw" />
          {product.badge && <span className="product-badge">{product.badge}</span>}
        </div>
        <div className="detail-copy">
          <span className="product-brand">{product.brand}</span>
          <h1>{product.name}</h1>
          <div className="detail-price">{formatPrice(product.price)} {product.compareAtPrice && <del style={{ color: "#999", marginLeft: 8, fontSize: 11 }}>{formatPrice(product.compareAtPrice)}</del>}</div>
          <p className="rating-line"><Star size={12} fill="currentColor" /> {product.rating.toFixed(1)} <span style={{ marginLeft: 5 }}>· {product.reviewCount} notes from customers</span></p>
          <p className="detail-description">{product.description}</p>
          <ProductPurchase product={product} />
          <p className="detail-stock">{product.stock > 5 ? "In stock, ready when you are." : `Only ${product.stock} left. Thoughtfully made in small batches.`}</p>
        </div>
      </div>
      <section className="section-wrap" style={{ padding: "90px 0 0" }}>
        <div className="section-heading">
          <div><span className="section-kicker">GOOD COMPANY</span><h2>More from {product.category}.</h2></div>
          <Link className="text-link" href={`/categories/${product.categorySlug}`}>Explore the edit <ArrowUpRight size={14} /></Link>
        </div>
        <ProductGrid items={related.length ? related : demoProducts.filter((item) => item.id !== product.id).slice(0, 3)} />
      </section>
      <Suspense fallback={<section className="reviews-section" aria-busy="true"><p className="page-description">Gathering a few notes…</p></section>}>
        <ProductReviewsSection productId={product.id} />
      </Suspense>
    </div>
  );
}
