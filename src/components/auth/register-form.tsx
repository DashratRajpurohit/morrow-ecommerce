"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type FormActionResult } from "@/actions/auth.actions";

const initialState: FormActionResult = { success: false, message: "" };

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <form action={action}>
      <div className="field"><label htmlFor="name">YOUR NAME</label><input id="name" name="name" autoComplete="name" required minLength={2} aria-describedby={state.fieldErrors?.name ? "name-error" : undefined} />{state.fieldErrors?.name && <span className="form-error" id="name-error" role="alert">{state.fieldErrors.name[0]}</span>}</div>
      <div className="field"><label htmlFor="email">EMAIL ADDRESS</label><input id="email" name="email" type="email" autoComplete="email" required aria-describedby={state.fieldErrors?.email ? "register-email-error" : undefined} />{state.fieldErrors?.email && <span className="form-error" id="register-email-error" role="alert">{state.fieldErrors.email[0]}</span>}</div>
      <div className="field"><label htmlFor="password">PASSWORD</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby={state.fieldErrors?.password ? "password-error" : undefined} />{state.fieldErrors?.password && <span className="form-error" id="password-error" role="alert">{state.fieldErrors.password[0]}</span>}</div>
      {state.message && <p className={state.success ? "success-note" : "form-error"} role={state.success ? "status" : "alert"}>{state.message}</p>}
      <button className="button-dark auth-submit" type="submit" disabled={pending}>{pending ? "MAKING YOUR ACCOUNT…" : "CREATE ACCOUNT"}</button>
      <p className="auth-foot">Already have an account? <Link href="/login">Sign in</Link></p>
    </form>
  );
}
