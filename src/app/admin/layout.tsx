import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="admin-frame">
      <AdminSidebar />
      <div className="admin-main">
        <header className="admin-header"><span>Good day, {user.name?.split(" ")[0] ?? "Admin"}</span><div><span className="admin-live"><i /> SYSTEMS NOMINAL</span><Link href="/">View store ↗</Link></div></header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
