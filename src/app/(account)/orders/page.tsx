import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/products";

export const dynamic = "force-dynamic";

const filters = [
  ["All", ""],
  ["Active", "active"],
  ["Delivered", "DELIVERED"],
  ["Cancelled", "CANCELLED"],
  ["Returns", "RETURN_REQUESTED"],
];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireUser("/orders");
  const { status } = await searchParams;
  await connectToDatabase();
  const query: Record<string, unknown> = { user: user.id };
  if (status === "active") query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  else if (status) query.status = status;
  const orders = await OrderModel.find(query).sort({ createdAt: -1 }).lean();

  return (
    <div className="account-page">
      <div className="page-topline">YOUR ORDERS</div>
      <h1 className="account-page-title">A little history.</h1>
      <div className="account-tabs">{filters.map(([label, value]) => <Link className={status === value ? "active" : ""} href={value ? `/orders?status=${value}` : "/orders"} key={label}>{label}</Link>)}</div>
      {!orders.length ? <div className="account-empty"><h2>No orders here, yet.</h2><p>Your next good find is waiting.</p><Link className="text-link" href="/products">Explore the collection ↗</Link></div> : (
        <div className="orders-list">
          {orders.map((order) => (
            <Link href={`/orders/${String(order._id)}`} className="order-list-item" key={String(order._id)}>
              <span><small>{order.orderNumber}</small><strong>{order.items.length} {order.items.length === 1 ? "piece" : "pieces"}</strong></span>
              <span><small>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</small><strong className="status-badge">{order.status.replaceAll("_", " ")}</strong></span>
              <strong>{formatPrice(order.total)}</strong>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
