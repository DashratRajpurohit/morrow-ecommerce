"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

export function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="newsletter">
      <div className="newsletter-orbit orbit-one" />
      <div className="newsletter-orbit orbit-two" />
      <div className="newsletter-copy">
        <span className="eyebrow eyebrow-light"><i /> A LETTER, NOW AND THEN</span>
        <h2>Make room for<br /><em>good things.</em></h2>
        <p>Notes on considered living, new discoveries, and the small things that make a day.</p>
      </div>
      <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
        <label htmlFor="newsletter-email">YOUR EMAIL ADDRESS</label>
        <div className="newsletter-input">
          <input id="newsletter-email" type="email" placeholder="you@somewhere.com" required />
          <button type="submit" aria-label="Subscribe"><ArrowUpRight size={18} /></button>
        </div>
        <span aria-live="polite">{submitted ? "You’re on the list. Talk soon." : "A good note. Never noise. Unsubscribe whenever."}</span>
      </form>
    </section>
  );
}
