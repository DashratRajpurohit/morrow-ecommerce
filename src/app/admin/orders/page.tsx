import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel, ORDER_STATUSES } from "@/models/Order";
import { UserModel } from "@/models/User";
import { formatPrice } from "@/lib/products";

export const dynamic = "force-dynamic";

const label = (status: string) => status.replaceAll("_", " ");

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; search?: string; page?: string }> }) {
  const params = await searchParams;
  await connectToDatabase();
  const status = params.status ?? "PENDING";
  const filter: Record<string, unknown> = {};
  if (status !== "ALL") filter.status = status;
  if (params.search) {
    const matchingUsers = await UserModel.find({ email: { $regex: params.search, $options: "i" } }).select("_id").lean();
    filter.$or = [
      { orderNumber: { $regex: params.search, $options: "i" } },
      { user: { $in: matchingUsers.map((user) => user._id) } },
    ];
  }
  const pageSize = 20;
  const total = await OrderModel.countDocuments(filter);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number(params.page) || 1));
  const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).populate("user", "name email").lean();
  return (
    <div>
      <div className="admin-page-heading"><div><span className="admin-eyebrow">THE FLOW OF THINGS</span><h1>Orders, in motion.</h1></div><span className="admin-timezone">{orders.length} shown · newest first</span></div>
      <div className="admin-tabs"><Link className={status === "ALL" ? "active" : ""} href="/admin/orders?status=ALL">All</Link>{ORDER_STATUSES.map((value) => <Link className={status === value ? "active" : ""} href={`/admin/orders?status=${value}`} key={value}>{label(value)}</Link>)}</div>
      <form className="admin-search-form"><input name="search" defaultValue={params.search} placeholder="Find an order number…" /><input type="hidden" name="status" value={status} /><button>Search</button></form>
      <section className="admin-panel"><div className="admin-table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>PIECES</th><th>STATUS</th><th>TOTAL</th></tr></thead><tbody>{orders.map((order) => { const customer = order.user as { name?: string; email?: string } | null; return <tr key={String(order._id)}><td><Link href={`/admin/orders/${String(order._id)}`}>{order.orderNumber}</Link></td><td><strong>{customer?.name ?? "Customer"}</strong><small className="admin-secondary">{customer?.email ?? ""}</small></td><td>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td><td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td><td><span className="admin-status">{label(order.status)}</span></td><td>{formatPrice(order.total)}</td></tr>; })}</tbody></table></div>{!orders.length && <p className="admin-empty-note">No orders found in this view.</p>}{pageCount > 1 && <nav className="admin-pagination" aria-label="Order pages">{Array.from({ length: pageCount }, (_, index) => <Link className={index + 1 === page ? "active" : ""} href={`/admin/orders?${new URLSearchParams({ ...(params.search ? { search: params.search } : {}), status, page: String(index + 1) })}`} key={index}>{index + 1}</Link>)}</nav>}</section>
    </div>
  );
}
