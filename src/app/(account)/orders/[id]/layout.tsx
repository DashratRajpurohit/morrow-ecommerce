import { requireUser } from "@/lib/auth-helpers";

export default async function OrderDetailsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser(`/orders/${id}`);
  return children;
}
