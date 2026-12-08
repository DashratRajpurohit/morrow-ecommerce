import Image from "next/image";
import Link from "next/link";
import { getCatalogProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/products";
import { categories } from "@/lib/products";
import { ArchiveProductButton } from "@/components/admin/archive-product-button";

export const dynamic = "force-dynamic";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ search?: string; category?: string; page?: string }> }) {
  const params = await searchParams;
  const allProducts = await getCatalogProducts();
  const search = params.search?.trim().toLowerCase();
  const filtered = allProducts.filter((product) =>
    (!search || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(search)) &&
    (!params.category || product.categorySlug === params.category),
  );
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number(params.page) || 1));
  const products = filtered.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">YOUR COLLECTION / {filtered.length} ACTIVE</span><h1>Every piece, in its place.</h1></div><Link href="/admin/products/new" className="admin-primary-button">+ Add a piece</Link></div>
      <form className="admin-search-form"><input name="search" defaultValue={params.search} placeholder="Find a product…" /><select name="category" defaultValue={params.category ?? ""}><option value="">All categories</option>{categories.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}</select><button>Apply</button></form>
      <section className="admin-panel"><div className="admin-panel-heading"><h2>Products</h2><span className="admin-timezone">Changes show on the storefront</span></div><div className="admin-table-wrap"><table><thead><tr><th>ITEM</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>RATING</th><th>ACTIONS</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><div><Image src={product.image} alt="" fill sizes="45px" /></div><span><strong>{product.name}</strong><small>{product.brand}</small></span></div></td><td>{product.category}</td><td>{formatPrice(product.price)}</td><td>{product.stock}</td><td>★ {product.rating.toFixed(1)}</td><td><div className="admin-actions"><Link href={`/admin/products/${product.id}/edit`}>Edit</Link><ArchiveProductButton id={product.id} /></div></td></tr>)}</tbody></table></div>{!products.length && <p className="admin-empty-note">No products match these filters.</p>}{pageCount > 1 && <nav className="admin-pagination" aria-label="Product pages">{Array.from({ length: pageCount }, (_, index) => <Link className={index + 1 === page ? "active" : ""} href={`/admin/products?${new URLSearchParams({ ...(params.search ? { search: params.search } : {}), ...(params.category ? { category: params.category } : {}), page: String(index + 1) })}`} key={index}>{index + 1}</Link>)}</nav>}</section>
    </div>
  );
}
