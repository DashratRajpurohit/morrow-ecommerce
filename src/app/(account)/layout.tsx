import Link from "next/link";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="account-layout">
      <aside className="account-sidebar">
        <span className="section-kicker">YOUR MORROW</span>
        <h2>Good to see you.</h2>
        <nav>
          <Link href="/orders">My orders</Link>
          <Link href="/wishlist">Saved things</Link>
          <Link href="/checkout">Checkout</Link>
        </nav>
      </aside>
      <div className="account-content">{children}</div>
    </div>
  );
}
