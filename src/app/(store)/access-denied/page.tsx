import Link from "next/link";

export default function AccessDeniedPage() {
  return <div className="page-shell cart-empty"><span className="eyebrow"><i /> A PRIVATE PART OF THE STUDIO</span><h1 className="page-title">Not your corner.</h1><p className="page-description">The studio is for the Morrow team. You’re welcome to keep looking around the shop.</p><Link className="button-dark" href="/">BACK TO THE STOREFRONT</Link></div>;
}
