import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/products";
import { OrderStatusActions } from "@/components/account/order-status-actions";
import type { OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const order = await OrderModel.findById(id).populate("user", "name email").lean();
  if (!order) notFound();
  const address = order.shippingAddress;
  if (!address) notFound();
  const customer = order.user as { name?: string; email?: string } | null;
  return (
    <div>
      <div className="admin-page-heading"><div><span className="admin-eyebrow"><Link href="/admin/orders">ORDERS</Link> / {order.orderNumber}</span><h1>{customer?.name ?? "Customer"}</h1><p>{customer?.email}</p></div><span className="admin-status">{order.status.replaceAll("_", " ")}</span></div>
      <div className="admin-two-column">
        <section className="admin-panel"><div className="admin-panel-heading"><h2>Order timeline</h2><span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span></div>{order.statusHistory.map((event, index) => <div className="admin-timeline-item" key={`${event.status}-${index}`}><i /><div><strong>{event.status.replaceAll("_", " ")}</strong><small>{new Date(event.changedAt).toLocaleString("en-IN")} · {event.role}</small>{event.note && <p>{event.note}</p>}</div></div>)}<OrderStatusActions orderId={String(order._id)} status={order.status as OrderStatus} role="ADMIN" /></section>
        <section className="admin-panel"><div className="admin-panel-heading"><h2>Pieces & delivery</h2><span>COD</span></div>{order.items.map((item, index) => <div className="order-product" key={`${item.product}-${index}`}><div className="cart-thumb"><Image src={item.image} alt={item.name} fill sizes="68px" /></div><div><strong>{item.name}</strong><small>{item.variant} · Qty {item.quantity}</small></div><span>{formatPrice(item.price * item.quantity)}</span></div>)}<div className="summary-row"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div><div className="summary-row"><span>Delivery</span><span>{order.shippingFee ? formatPrice(order.shippingFee) : "Complimentary"}</span></div><div className="summary-row summary-total"><strong>Total</strong><strong>{formatPrice(order.total)}</strong></div><h3 className="account-section-title">DELIVERY ADDRESS</h3><p className="address-block">{address.fullName}<br />{address.addressLine}<br />{address.city}, {address.state} {address.pincode}<br />{address.phone}</p></section>
      </div>
    </div>
  );
}
