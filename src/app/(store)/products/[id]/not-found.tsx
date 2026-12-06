import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="page-shell cart-empty">
      <span className="eyebrow"><i /> A LITTLE DETOUR</span>
      <h1 className="page-title">That one’s gone.</h1>
      <p className="page-description">We couldn’t find this piece. It may have found a new home already.</p>
      <Link href="/products" className="button-dark">BACK TO THE COLLECTION</Link>
    </div>
  );
}
