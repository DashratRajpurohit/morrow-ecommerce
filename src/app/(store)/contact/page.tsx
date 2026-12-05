import type { Metadata } from "next";

export const metadata: Metadata = { title: "Get in touch" };

export default function ContactPage() {
  return (
    <div className="page-shell">
      <div className="page-topline">A HUMAN ON THE OTHER SIDE</div>
      <h1 className="page-title">We’re all ears.</h1>
      <p className="page-description">A question about a piece, an order, or just want to say hello? We’d love to hear from you.</p>
      <div className="contact-grid">
        <section><span className="section-kicker">THE INBOX</span><h2>Write us a note.</h2><p>We reply Monday to Friday, usually within one working day.</p><a className="text-link" href="mailto:hello@morrowobjects.com">hello@morrowobjects.com ↗</a></section>
        <section><span className="section-kicker">THE POSTBOX</span><h2>Find our studio.</h2><p>Morrow Objects<br />Bengaluru, Karnataka<br />India</p><span className="contact-small">A small studio, no walk-ins just yet.</span></section>
      </div>
    </div>
  );
}
