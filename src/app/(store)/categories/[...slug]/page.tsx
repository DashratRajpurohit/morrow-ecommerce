import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductGrid } from "@/components/store/product-grid";
import { categories } from "@/lib/products";
import { getCatalogProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export function generateStaticParams() {
  return categories.map((category) => ({ slug: [category.slug] }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const selected = categories.find((category) => category.slug === slug[0]);
  if (!selected || slug.length > 2) notFound();
  const products = await getCatalogProducts();
  const filtered = products.filter((product) =>
    product.categorySlug === selected.slug && (!slug[1] || product.subCategory === slug[1]),
  );
  const subcategories = [...new Set(products.filter((product) => product.categorySlug === selected.slug).map((product) => product.subCategory).filter((item): item is string => Boolean(item)))];

  return (
    <div className="page-shell">
      <div className="page-topline">THE COLLECTION <span>/</span> {selected.name.toUpperCase()}</div>
      <h1 className="page-title">{selected.name}, considered.</h1>
      <p className="page-description">A small collection for the parts of everyday life that deserve a little more thought.</p>
      {subcategories.length > 0 && <nav className="products-sidebar" aria-label={`${selected.name} subcategories`}><Link href={`/categories/${selected.slug}`}>Everything</Link>{subcategories.map((subcategory) => <Link href={`/categories/${selected.slug}/${subcategory}`} key={subcategory}>{subcategory}</Link>)}</nav>}
      <div className="shop-toolbar"><span>{filtered.length} objects to explore</span><span>Thoughtful by design · Made to be kept</span></div>
      <ProductGrid items={filtered} />
    </div>
  );
}
