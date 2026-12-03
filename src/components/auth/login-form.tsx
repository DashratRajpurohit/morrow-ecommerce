"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function LoginForm({ callbackUrl, googleEnabled, missingSetup }: { callbackUrl: string; googleEnabled: boolean; missingSetup: string[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (missingSetup.length > 0) {
      setMessage(`Configure ${missingSetup.join(" and ")} in .env.local, then restart the app.`);
      return;
    }
    setPending(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
      });
      if (!result?.ok || result.error) {
        setMessage(result.error === "CredentialsSignin"
          ? "Those details didn’t match an account. Try again."
          : "We couldn’t reach sign-in. Check the database connection and try again.");
        return;
      }
      router.push(callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/");
      router.refresh();
    } catch (error) {
      console.error("Sign-in request failed.", error instanceof Error ? error.name : "Unknown error");
      setMessage("We couldn’t reach sign-in. Check the database connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function submitGoogle() {
    setPending(true);
    setMessage("");
    try {
      await signIn("google", { callbackUrl });
    } catch (error) {
      console.error("Google sign-in request failed.", error instanceof Error ? error.name : "Unknown error");
      setMessage("We couldn’t reach Google sign-in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="email">EMAIL ADDRESS</label><input id="email" name="email" type="email" autoComplete="email" required aria-describedby={message ? "login-error" : undefined} /></div>
      <div className="field"><label htmlFor="password">PASSWORD</label><input id="password" name="password" type="password" autoComplete="current-password" minLength={8} required /></div>
      {message && <p className="form-error" id="login-error" role="alert">{message}</p>}
      <button className="button-dark auth-submit" type="submit" disabled={pending}>{pending ? "ONE MOMENT…" : "SIGN IN"}</button>
      {googleEnabled && <button className="button-dark auth-submit" style={{ marginTop: 10, color: "#252a25", border: "1px solid #d5d7ce", background: "transparent" }} type="button" onClick={submitGoogle} disabled={pending}>CONTINUE WITH GOOGLE</button>}
      <p className="auth-foot">New to Morrow? <Link href="/register">Make an account</Link></p>
    </form>
  );
}
