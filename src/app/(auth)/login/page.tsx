import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl = "/" } = await searchParams;
  const missingSetup = [
    !process.env.MONGODB_URI && "MONGODB_URI",
    !process.env.AUTH_SECRET && "AUTH_SECRET",
  ].filter((value): value is string => typeof value === "string");
  return (
    <div className="page-shell">
      <div className="page-topline">GOOD TO HAVE YOU BACK</div>
      <div className="auth-panel">
        <h1>Come on in.</h1>
        <p>Sign in to pick up where you left off. Your saved finds will be right here.</p>
        {missingSetup.length > 0 && <p className="auth-setup-note" role="status">Sign-in needs {missingSetup.join(" and ")} configured in .env.local. Restart the app after adding them.</p>}
        <LoginForm
          callbackUrl={callbackUrl}
          googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.MONGODB_URI && process.env.AUTH_SECRET)}
          missingSetup={missingSetup}
        />
      </div>
    </div>
  );
}
