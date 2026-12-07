import { requireUser } from "@/lib/auth-helpers";

export default async function WishlistLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/wishlist");
  return children;
}
