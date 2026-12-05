"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ProductGrid } from "@/components/store/product-grid";
import { categories } from "@/lib/products";
import type { Product } from "@/types";

type CatalogResponse = { products: Product[]; total: number; pages: number };

export function ProductCatalog({ initialProducts }: { initialProducts: Product[] }) {
  const paramsString = useSearchParams().toString();
  return <CatalogResults key={paramsString} initialProducts={initialProducts} paramsString={paramsString} />;
}

function CatalogResults({ initialProducts, paramsString }: { initialProducts: Product[]; paramsString: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [products, setProducts] = useState(initialProducts);
  const [total, setTotal] = useState(initialProducts.length);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const query = useMemo(() => new URLSearchParams(paramsString), [paramsString]);
  const brands = [...new Set(initialProducts.map((product) => product.brand))];

  useEffect(() => {
    if (!paramsString) return;
    let active = true;
    fetch(`/api/products?${paramsString}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("We couldn’t find those pieces. Try again.");
        return response.json() as Promise<CatalogResponse>;
      })
      .then((result) => {
        if (!active) return;
        setProducts(result.products);
        setTotal(result.total);
        setPages(result.pages);
        setError("");
      })
      .catch(() => {
        if (active) setError("The collection didn’t load. Please try again.");
      });
    return () => { active = false; };
  }, [initialProducts, paramsString]);

  function updateQuery(values: Record<string, string>, resetPage = true) {
    const next = new URLSearchParams(query);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage && !("page" in values)) next.delete("page");
    const target = next.size ? `${pathname}?${next.toString()}` : pathname;
    startTransition(() => router.push(target, { scroll: false }));
  }

  function submitFilters(formData: FormData) {
    updateQuery({
      search: String(formData.get("search") ?? "").trim(),
      sort: String(formData.get("sort") ?? ""),
      brand: String(formData.get("brand") ?? ""),
      minPrice: String(formData.get("minPrice") ?? ""),
      maxPrice: String(formData.get("maxPrice") ?? ""),
    });
  }

  return (
    <>
      <nav className="products-sidebar" aria-label="Shop categories">
        <Link href="/products">All objects</Link>
        {categories.map((category) => <Link href={`/categories/${category.slug}`} key={category.slug}>{category.name}</Link>)}
      </nav>
      <div className="shop-toolbar">
        <span>{total} considered finds</span>
        <form className="shop-controls" action={submitFilters} key={`search-${paramsString}`}>
          <input className="shop-search" type="search" name="search" placeholder="Find something…" defaultValue={query.get("search") ?? ""} aria-label="Search products" />
          <input type="hidden" name="brand" value={query.get("brand") ?? ""} />
          <input type="hidden" name="minPrice" value={query.get("minPrice") ?? ""} />
          <input type="hidden" name="maxPrice" value={query.get("maxPrice") ?? ""} />
          <label htmlFor="sort-products">Sort</label>
          <select id="sort-products" name="sort" defaultValue={query.get("sort") ?? "featured"}>
            <option value="featured">Featured</option>
            <option value="newest">Just arrived</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
          <button className="shop-sort-submit" type="submit">Apply</button>
        </form>
      </div>
      <form className="shop-filter-form" action={submitFilters} key={`filters-${paramsString}`}>
        <input type="hidden" name="search" value={query.get("search") ?? ""} />
        <input type="hidden" name="sort" value={query.get("sort") ?? ""} />
        <label>Brand <select name="brand" defaultValue={query.get("brand") ?? ""}><option value="">All brands</option>{brands.map((brand) => <option key={brand}>{brand}</option>)}</select></label>
        <label>From ₹ <input name="minPrice" type="number" min="0" defaultValue={query.get("minPrice") ?? ""} /></label>
        <label>To ₹ <input name="maxPrice" type="number" min="0" defaultValue={query.get("maxPrice") ?? ""} /></label>
        <button type="submit">Apply filters</button>
      </form>
      {pending && <p className="catalog-status" aria-live="polite">Finding your shortlist…</p>}
      {error ? <p className="catalog-error" role="alert">{error}</p> : <ProductGrid items={products} />}
      {pages > 1 && <nav className="pagination" aria-label="Product pages">{Array.from({ length: pages }, (_, index) => {
        const page = String(index + 1);
        return <button type="button" className={query.get("page") === page || (!query.get("page") && index === 0) ? "active" : ""} onClick={() => updateQuery({ page }, false)} key={page}>{page.padStart(2, "0")}</button>;
      })}</nav>}
    </>
  );
}
