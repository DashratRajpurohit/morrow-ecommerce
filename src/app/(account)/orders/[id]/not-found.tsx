import Link from "next/link";

export default function OrderNotFound() {
  return <div className="page-shell cart-empty"><h1 className="page-title">We can’t find that order.</h1><p className="page-description">It may not belong to this account, or the link may be incorrect.</p><Link href="/orders" className="button-dark">BACK TO YOUR ORDERS</Link></div>;
}
