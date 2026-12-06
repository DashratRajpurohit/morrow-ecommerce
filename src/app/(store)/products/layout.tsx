import Link from "next/link";
import { categories, products } from "@/lib/products";

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="products-layout">
      <aside className="product-filter-sidebar">
        <span className="section-kicker">THE SHORTLIST</span>
        <h2>Find your<br />everyday.</h2>
        <nav aria-label="Product categories">
          <Link href="/products">All objects <span>{String(products.length).padStart(2, "0")}</span></Link>
          {categories.map((category) => <Link href={`/categories/${category.slug}`} key={category.slug}>{category.name}<span>{category.count.slice(0, 2)}</span></Link>)}
        </nav>
        <p>Chosen with intention.<br />Made to be kept.</p>
      </aside>
      <div className="products-main">{children}</div>
    </div>
  );
}
