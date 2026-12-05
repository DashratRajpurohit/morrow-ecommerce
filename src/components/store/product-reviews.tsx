"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { addReviewAction, deleteReviewAction, updateReviewAction } from "@/actions/review.actions";

type ReviewItem = {
  id: string;
  userId: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

export function ProductReviews({ productId, initialReviews }: { productId: string; initialReviews: ReviewItem[] }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [rating, setRating] = useState("5");
  const [editing, setEditing] = useState(false);
  const ownReview = initialReviews.find((review) => review.userId === session?.user?.id);

  function submit(formData: FormData) {
    startTransition(async () => {
      const input = { productId, rating, comment: String(formData.get("comment") ?? "") };
      const result = ownReview && editing
        ? await updateReviewAction(ownReview.id, input)
        : await addReviewAction(input);
      setMessage(result.message);
      if (result.success) {
        const form = document.getElementById("review-form") as HTMLFormElement | null;
        form?.reset();
        setEditing(false);
        router.refresh();
      }
    });
  }

  return (
    <section className="reviews-section">
      <div className="reviews-heading">
        <div><span className="section-kicker">KIND WORDS, KEPT</span><h2>Notes from the people who live with it.</h2></div>
        <span>{initialReviews.length} {initialReviews.length === 1 ? "review" : "reviews"}</span>
      </div>
      <div className="reviews-layout">
        <div className="reviews-list">
          {initialReviews.length ? initialReviews.map((review) => (
            <article className="review-item" key={review.id}>
              <div><span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><span className="verified-purchase">VERIFIED PURCHASE</span></div>
              <p>{review.comment}</p>
              <div className="review-author"><strong>{review.name}</strong><span>{review.date}</span></div>
              {session?.user?.id === review.userId && <button className="remove-item" onClick={() => startTransition(async () => { const result = await deleteReviewAction(review.id); setMessage(result.message); router.refresh(); })}>Remove my review</button>}
            </article>
          )) : <p className="review-empty">No notes yet. Be the first to share how this piece found its place.</p>}
        </div>
        <div className="review-form-panel">
          <h3>A note of your own.</h3>
          {status === "unauthenticated" ? (
            <p><Link href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}>Sign in</Link> to leave a review after a delivered purchase.</p>
          ) : status === "loading" ? <p>One moment…</p> : (
            <>
            {ownReview && !editing ? <div><p>You’ve left a note for this piece.</p><button className="text-link" type="button" onClick={() => { setEditing(true); setRating(String(ownReview.rating)); }}>Edit your review ↗</button></div> : <form id="review-form" action={submit}>
              <label htmlFor="review-rating">YOUR RATING</label>
              <select id="review-rating" value={rating} onChange={(event) => setRating(event.target.value)}>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5 stars</option>)}</select>
              <label htmlFor="review-comment">YOUR NOTE</label>
              <textarea id="review-comment" name="comment" defaultValue={editing ? ownReview?.comment : ""} minLength={10} maxLength={1200} required placeholder="What made this piece feel right?" />
              {message && <p className="review-message" role="status">{message}</p>}
              <button className="button-dark" type="submit" disabled={pending}>{pending ? "SENDING…" : editing ? "SAVE YOUR NOTE" : "SHARE YOUR NOTE"}</button>
              {editing && <button className="text-link" type="button" onClick={() => setEditing(false)}>Cancel edit</button>}
            </form>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
