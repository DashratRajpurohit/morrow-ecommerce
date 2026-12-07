import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCartOnSuccess } from "@/components/account/clear-cart-on-success";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("/orders");
  const { id } = await params;
  await connectToDatabase();
  const order = await OrderModel.findOne({ _id: id, user: user.id }).lean();
  if (!order) notFound();
  const orderId = String(order._id);
  return (
    <div className="page-shell">
      <ClearCartOnSuccess />
      <div className="success-order">
        <span className="eyebrow"><i /> THANK YOU, THAT’S LOVELY</span>
        <h1 className="page-title">Your good things<br />are on their way.</h1>
        <p>Order <strong>{order.orderNumber}</strong> is in. We’ll send you a note when it’s moving.</p>
        <div className="success-order-box">
          <span>ORDER TOTAL</span><strong>{formatPrice(order.total)}</strong><span>STATUS</span><strong className="status-badge">PENDING</strong>
        </div>
        <div className="hero-actions"><Link href={`/orders/${orderId}`} className="button-dark">VIEW YOUR ORDER ↗</Link><Link href="/products" className="text-link">Keep looking around <span>↗</span></Link></div>
      </div>
    </div>
  );
}
