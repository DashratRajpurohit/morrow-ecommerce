"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="admin-content" role="alert"><h1>Something needs a second look.</h1><p>The studio couldn’t load this view.</p><button className="button-dark" onClick={reset}>TRY AGAIN</button></div>;
}
