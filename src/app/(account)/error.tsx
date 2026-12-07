"use client";

export default function AccountError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="page-shell cart-empty" role="alert"><h1 className="page-title">A moment, please.</h1><p className="page-description">We couldn’t load this part of your account.</p><button className="button-dark" onClick={reset}>TRY AGAIN</button></div>;
}
