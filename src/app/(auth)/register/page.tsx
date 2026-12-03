import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Make an account" };

export default function RegisterPage() {
  return (
    <div className="page-shell">
      <div className="page-topline">A PLACE FOR YOUR GOOD THINGS</div>
      <div className="auth-panel">
        <h1>Let’s get to know you.</h1>
        <p>Create an account to save your favourite things and keep an eye on your orders.</p>
        {!process.env.MONGODB_URI && <p className="auth-setup-note" role="status">Account creation needs MongoDB. Add MONGODB_URI to .env.local and restart the app.</p>}
        <RegisterForm />
      </div>
    </div>
  );
}
