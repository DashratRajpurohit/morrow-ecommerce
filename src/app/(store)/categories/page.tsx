import Link from "next/link";
import { categories } from "@/lib/products";

export default function CategoriesPage() {
  return (
    <div className="page-shell">
      <div className="page-topline">FIND YOUR EVERYDAY</div>
      <h1 className="page-title">Browse by feeling.</h1>
      <p className="page-description">For your spaces, rituals, little adventures, and everything in between.</p>
      <div className="category-list" style={{ marginTop: 45 }}>
        {categories.map((category, index) => (
          <Link href={`/categories/${category.slug}`} className="category-item" key={category.slug}>
            <span className="category-symbol">{category.symbol}</span>
            <span className="category-name">{category.name}<span className="category-count">0{index + 1}</span></span>
            <span className="category-count">{category.count}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
