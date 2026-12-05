import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & policies" };

export default function TermsPage() {
  return (
    <div className="page-shell">
      <div className="page-topline">THE IMPORTANT LITTLE DETAILS</div>
      <h1 className="page-title">Good to know.</h1>
      <p className="page-description">Clear, simple notes about shopping with Morrow.</p>
      <div className="plain-content">
        <h2>Shipping</h2><p>We offer complimentary standard shipping on orders over ₹5,000. Orders below that amount have a ₹350 delivery fee. Orders are prepared within 1–3 working days; delivery timing depends on your location.</p>
        <h2>Returns</h2><p>If something isn’t quite right, you can request a return within seven days of delivery. Items should be unused and in their original packaging. Return requests are reviewed by our team before approval.</p>
        <h2>Payment</h2><p>Cash on delivery is currently available. No payment details are collected or stored by Morrow.</p>
        <h2>Your account</h2><p>Keep your sign-in details private. You can view your orders and manage your saved items from your account. Contact us if you need help with your information.</p>
        <h2>Questions?</h2><p>Write to hello@morrowobjects.com and a person from our small team will get back to you.</p>
      </div>
    </div>
  );
}
