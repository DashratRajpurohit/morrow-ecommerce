"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatPrice } from "@/lib/products";

const shippingFee = 350;

export function CartView() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const removeItem = useCartStore((state) => state.removeItem);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  if (!hydrated) return <div className="page-shell" aria-busy="true"><p>Getting your bag ready…</p></div>;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal >= 5000 || subtotal === 0 ? 0 : shippingFee;

  if (!items.length) {
    return (
      <div className="page-shell">
        <div className="page-topline">YOUR BAG <span>/</span> 00 ITEMS</div>
        <div className="cart-empty">
          <ShoppingBag size={30} strokeWidth={1.2} />
          <h2>A little room for good things.</h2>
          <p>Your bag is taking a quiet moment. Find something worth keeping.</p>
          <Link className="button-dark" href="/products">EXPLORE THE COLLECTION <ArrowUpRight size={14} /></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-topline">YOUR BAG <span>/</span> {String(items.reduce((sum, item) => sum + item.quantity, 0)).padStart(2, "0")} ITEMS</div>
      <h1 className="page-title">The good things.</h1>
      <div className="cart-layout">
        <div className="cart-list">
          {items.map((item) => (
            <article className="cart-item" key={`${item.id}-${item.variant}`}>
              <div className={`cart-thumb tone-${item.tone}`}>
                <Image src={item.image} alt={item.imageAlt} fill sizes="110px" />
              </div>
              <div className="cart-item-copy">
                <small>{item.brand}</small>
                <h3>{item.name}</h3>
                <p>{item.variant} · {formatPrice(item.price)}</p>
                <div className="quantity-control">
                  <button aria-label={`Decrease ${item.name} quantity`} onClick={() => decreaseQuantity(item.id, item.variant)}><Minus size={12} /></button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Increase ${item.name} quantity`} onClick={() => increaseQuantity(item.id, item.variant)} disabled={item.quantity >= item.stock}><Plus size={12} /></button>
                </div>
              </div>
              <div className="cart-item-end">
                <span>{formatPrice(item.price * item.quantity)}</span>
                <button className="remove-item" onClick={() => removeItem(item.id, item.variant)}><Trash2 size={12} /> Remove</button>
              </div>
            </article>
          ))}
          <button className="remove-item" style={{ marginTop: 17 }} onClick={clearCart}>Clear your bag</button>
        </div>
        <aside className="cart-summary">
          <h2>A little recap.</h2>
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{delivery ? formatPrice(delivery) : "Complimentary"}</span></div>
          {subtotal < 5000 && <div className="summary-row"><span>Add {formatPrice(5000 - subtotal)} for free delivery</span><span>↗</span></div>}
          <div className="summary-row summary-total"><strong>Total</strong><strong>{formatPrice(subtotal + delivery)}</strong></div>
          <Link href="/checkout" className="button-dark summary-cta">CONTINUE TO CHECKOUT <ArrowUpRight size={15} /></Link>
          <p style={{ color: "#85877e", fontSize: 9, lineHeight: 1.6, marginTop: 15 }}>Shipping and taxes calculated at checkout. We accept cash on delivery.</p>
        </aside>
      </div>
    </div>
  );
}
