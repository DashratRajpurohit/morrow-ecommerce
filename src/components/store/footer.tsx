import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="wordmark footer-wordmark">
            morrow<span className="wordmark-dot">.</span>
          </Link>
          <p>Everyday, considered.<br />A little more meaning in the things we keep.</p>
        </div>
        <div className="footer-column">
          <span className="footer-heading">EXPLORE</span>
          <Link href="/products">Shop all</Link>
          <Link href="/categories">Collections</Link>
          <Link href="/about">Our story</Link>
        </div>
        <div className="footer-column">
          <span className="footer-heading">HERE TO HELP</span>
          <Link href="/contact">Contact us</Link>
          <Link href="/orders">Track an order</Link>
          <Link href="/terms">Shipping & returns</Link>
        </div>
        <div className="footer-note">
          <span className="footer-heading">A NOTE FROM US</span>
          <p>Good things take time. Get the occasional note on new finds, quiet rituals, and the art of living well.</p>
          <Link href="/about" className="footer-arrow">Get to know us <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 MORROW OBJECTS. MADE WITH INTENTION.</span>
        <div><Link href="/terms">Privacy</Link><Link href="/terms">Terms</Link><span>INR ₹ · INDIA</span></div>
      </div>
    </footer>
  );
}
