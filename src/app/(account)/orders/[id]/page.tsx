import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/products";
import { OrderStatusActions } from "@/components/account/order-status-actions";
import { isWithinReturnWindow, type OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("/orders");
  const { id } = await params;
  await connectToDatabase();
  const order = await OrderModel.findOne({ _id: id, user: user.id }).lean();
  if (!order) notFound();
  const address = order.shippingAddress;
  if (!address) notFound();

  return (
    <div className="account-page">
      <div className="page-topline">ORDER {order.orderNumber}</div>
      <h1 className="account-page-title">The details.</h1>
      <p className="page-description">Placed {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · {formatPrice(order.total)}</p>
      <div className="order-detail-grid">
        <section>
          <h2 className="account-section-title">On its way to you</h2>
          <div className="status-timeline">
            {order.statusHistory.map((item, index) => (
              <div className="timeline-item" key={`${item.status}-${index}`}>
                <i className={index === order.statusHistory.length - 1 ? "timeline-dot current" : "timeline-dot"} />
                <div><strong>{item.status.replaceAll("_", " ")}</strong><small>{new Date(item.changedAt).toLocaleString("en-IN")}</small>{item.note && <p>{item.note}</p>}</div>
              </div>
            ))}
          </div>
          <OrderStatusActions
            orderId={String(order._id)}
            status={order.status as OrderStatus}
            role="USER"
            returnWindowOpen={isWithinReturnWindow(order.deliveredAt)}
          />
        </section>
        <aside>
          <h2 className="account-section-title">Your pieces</h2>
          {order.items.map((item, index) => (
            <div className="order-product" key={`${item.product}-${index}`}>
              <div className="cart-thumb"><Image src={item.image} alt={item.name} fill sizes="68px" /></div>
              <div><strong>{item.name}</strong><small>{item.variant} · Qty {item.quantity}</small></div>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{order.shippingFee ? formatPrice(order.shippingFee) : "Complimentary"}</span></div>
          <div className="summary-row summary-total"><strong>Total</strong><strong>{formatPrice(order.total)}</strong></div>
          <h2 className="account-section-title" style={{ marginTop: 32 }}>Delivery address</h2>
          <p className="address-block">{address.fullName}<br />{address.addressLine}<br />{address.city}, {address.state} {address.pincode}<br />{address.phone}</p>
        </aside>
      </div>
    </div>
  );
}
