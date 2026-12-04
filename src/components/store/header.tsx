"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Search, ShoppingBag, UserRound } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";

const links = [
  { href: "/products", label: "Shop all" },
  { href: "/categories/audio", label: "Audio" },
  { href: "/categories/living", label: "Living" },
  { href: "/about", label: "Our story" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const count = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <>
      <div className="announcement">
        <span>Thoughtful things, made to stay.</span>
        <Link href="/products" className="announcement-link">
          Complimentary shipping over ₹5,000 <ArrowUpRight size={12} />
        </Link>
      </div>
      <header className="site-header">
        <Link href="/" className="wordmark" aria-label="Morrow home">
          <Image src="/images/morrow-mark.svg" width={32} height={32} alt="" className="brand-mark" />
          morrow<span className="wordmark-dot">.</span>
          <span className="wordmark-caption">OBJECTS FOR EVERYDAY</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              className={`nav-link ${pathname === link.href ? "nav-link-active" : ""}`}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="icon-link search-link" href="/products" aria-label="Search">
            <Search size={19} strokeWidth={1.7} />
          </Link>
          {status === "authenticated" ? (
            <div className="account-actions">
              <Link className="icon-link account-link" href="/orders" aria-label="My account"><UserRound size={19} strokeWidth={1.7} /></Link>
              <button className="header-account-button" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>
              {session.user.role === "ADMIN" && <Link className="header-account-button" href="/admin">Admin</Link>}
            </div>
          ) : (
            <div className="account-actions">
              <Link className="header-account-button" href="/login">Sign in</Link>
              <Link className="header-account-button join-link" href="/register">Join</Link>
            </div>
          )}
          <Link className="bag-link" href="/cart" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}>
            <ShoppingBag size={19} strokeWidth={1.7} />
            <span>Bag</span>
            <span className="bag-count" key={hydrated ? count : "hydrating"}>{hydrated ? count : 0}</span>
          </Link>
        </div>
      </header>
    </>
  );
}
