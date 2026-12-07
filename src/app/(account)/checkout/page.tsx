import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { readCart } from "@/lib/services/cart.service";
import { formatPrice } from "@/lib/products";
import { CheckoutForm } from "@/components/account/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const items = await readCart(user.id);
  if (!items.length) redirect("/cart");
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 5000 ? 0 : 350;

  return (
    <div className="page-shell">
      <div className="page-topline">THE LAST LITTLE STEP</div>
      <h1 className="page-title">Let’s get it to you.</h1>
      <p className="page-description">A few details, then your good things are on their way.</p>
      <div className="cart-layout">
        <section className="checkout-panel">
          <h2 className="account-section-title">Delivery details</h2>
          <CheckoutForm />
        </section>
        <aside className="cart-summary">
          <h2>Your bag.</h2>
          {items.map((item) => <div className="summary-row" key={`${item.id}-${item.variant}`}><span>{item.name} × {item.quantity}</span><span>{formatPrice(item.price * item.quantity)}</span></div>)}
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{shipping ? formatPrice(shipping) : "Complimentary"}</span></div>
          <div className="summary-row summary-total"><strong>Total</strong><strong>{formatPrice(subtotal + shipping)}</strong></div>
        </aside>
      </div>
    </div>
  );
}
