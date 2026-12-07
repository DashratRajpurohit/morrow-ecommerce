import { requireUser } from "@/lib/auth-helpers";

export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/checkout");
  return children;
}
