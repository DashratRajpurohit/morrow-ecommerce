import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireUser(callbackUrl: string) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return session.user;
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=%2Fadmin");
  if (session.user.role !== "ADMIN") redirect("/access-denied");
  return session.user;
}
