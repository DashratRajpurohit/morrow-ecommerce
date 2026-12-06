"use client";

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-shell cart-empty" role="alert">
      <h1 className="page-title">A moment, please.</h1>
      <p className="page-description">Something interrupted the collection. Let’s give that another try.</p>
      <button className="button-dark" onClick={reset}>TRY AGAIN</button>
    </div>
  );
}
