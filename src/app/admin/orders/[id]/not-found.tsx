import Link from "next/link";

export default function AdminOrderNotFound() {
  return <div className="admin-content"><h1>Order not found.</h1><p>This order may have been removed or the identifier is invalid.</p><Link className="admin-primary-button" href="/admin/orders">BACK TO ORDERS</Link></div>;
}
