import Link from "next/link";
import { Boxes, ChartNoAxesCombined, House, PackageCheck, ShoppingBag } from "lucide-react";

const nav = [
  { href: "/admin", label: "Overview", Icon: ChartNoAxesCombined },
  { href: "/admin/orders", label: "Orders", Icon: PackageCheck },
  { href: "/admin/products", label: "Products", Icon: Boxes },
];

export function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <Link href="/" className="admin-mark">morrow<span>.</span></Link>
      <span className="admin-sidebar-label">WORKSPACE</span>
      <nav>{nav.map(({ href, label, Icon }) => <Link href={href} key={href}><Icon size={16} strokeWidth={1.7} />{label}</Link>)}</nav>
      <div className="admin-sidebar-bottom"><Link href="/"><House size={15} />View storefront</Link><span><ShoppingBag size={14} /> MORROW STUDIO</span></div>
    </aside>
  );
}
