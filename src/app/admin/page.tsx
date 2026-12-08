import Link from "next/link";
import { getAdminStats } from "@/lib/services/stats.service";
import { formatPrice } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const stats = await getAdminStats();
  const orderCards = [
    ["All orders", stats.orders.totalOrders],
    ["Awaiting confirmation", stats.orders.pendingOrders],
    ["In progress", stats.orders.inProgressOrders],
    ["Delivered", stats.orders.deliveredOrders],
    ["Cancelled / rejected", stats.orders.cancelledOrders],
    ["Returns to review", stats.orders.returnRequests],
  ];
  const revenueCards = [
    ["Today", stats.revenue.today],
    ["Yesterday", stats.revenue.yesterday],
    ["This week", stats.revenue.thisWeek],
    ["Last week", stats.revenue.lastWeek],
  ];
  return (
    <div>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">OVERVIEW / YOUR STORE, AT A GLANCE</span><h1>A good day to do good work.</h1></div><Link href="/admin/products/new" className="admin-primary-button">+ Add a piece</Link></div>
      <section className="admin-stats-grid">{orderCards.map(([label, value]) => <article className="admin-stat-card" key={label}><span>{label}</span><strong>{value}</strong><small>ORDER STATUS</small></article>)}</section>
      <section className="admin-section"><div className="admin-section-heading"><div><span className="admin-eyebrow">THE REVENUE LEDGER</span><h2>Money, made honestly.</h2></div><span className="admin-timezone">LOCAL TIME · INDIA</span></div><div className="admin-revenue-grid">{revenueCards.map(([label, value]) => <article key={label}><span>{label}</span><strong>{formatPrice(Number(value))}</strong><small>DELIVERED ORDERS MINUS RETURNS</small></article>)}</div></section>
      <div className="admin-two-column">
        <section className="admin-panel"><div className="admin-panel-heading"><h2>Recently placed</h2><Link href="/admin/orders">All orders ↗</Link></div><div className="admin-table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>STATUS</th><th>TOTAL</th></tr></thead><tbody>{stats.recentOrders.map((order) => <tr key={String(order._id)}><td><Link href={`/admin/orders/${String(order._id)}`}>{order.orderNumber}</Link></td><td>{(order.user as { name?: string; email?: string } | null)?.name ?? "Customer"}</td><td><span className="admin-status">{order.status.replaceAll("_", " ")}</span></td><td>{formatPrice(order.total)}</td></tr>)}</tbody></table></div></section>
        <section className="admin-panel"><div className="admin-panel-heading"><h2>Running low</h2><Link href="/admin/products">All products ↗</Link></div>{stats.lowStock.length ? <div className="low-stock-list">{stats.lowStock.map((product) => <div key={String(product._id)}><span>{product.name}</span><b>{product.stock} left</b></div>)}</div> : <p className="admin-empty-note">Everything has room to breathe.</p>}<div className="admin-summary"><span>Active products <strong>{stats.totalProducts}</strong></span><span>Your customers <strong>{stats.totalCustomers}</strong></span></div></section>
      </div>
    </div>
  );
}
