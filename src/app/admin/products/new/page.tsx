import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return <div className="admin-form-page"><div className="admin-page-heading"><div><span className="admin-eyebrow"><Link href="/admin/products">PRODUCTS</Link> / NEW PIECE</span><h1>Add something good.</h1></div></div><ProductForm /></div>;
}
