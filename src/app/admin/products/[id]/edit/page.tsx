import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { getCatalogProduct } from "@/lib/services/product.service";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getCatalogProduct(id);
  if (!product) notFound();
  return <div className="admin-form-page"><div className="admin-page-heading"><div><span className="admin-eyebrow"><Link href="/admin/products">PRODUCTS</Link> / EDIT PIECE</span><h1>A little fine-tuning.</h1></div></div><ProductForm product={{ ...product, image: product.image }} /></div>;
}
