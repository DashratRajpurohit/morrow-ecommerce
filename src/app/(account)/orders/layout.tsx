import { requireUser } from "@/lib/auth-helpers";

export default async function OrdersLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/orders");
  return children;
}
