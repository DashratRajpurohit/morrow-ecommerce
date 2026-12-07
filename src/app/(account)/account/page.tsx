import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfile() {
  const user = await requireUser("/account");
  return <div className="account-page"><div className="page-topline">A LITTLE ABOUT YOU</div><h1 className="account-page-title">Your profile.</h1><div className="profile-card"><span className="section-kicker">ACCOUNT DETAILS</span><p><strong>Name</strong><span>{user.name ?? "Morrow customer"}</span></p><p><strong>Email</strong><span>{user.email}</span></p><p><strong>Account type</strong><span>{user.role === "ADMIN" ? "Studio admin" : "Morrow customer"}</span></p></div></div>;
}
