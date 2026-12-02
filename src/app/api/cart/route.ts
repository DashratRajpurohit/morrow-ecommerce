import { auth } from "@/auth";
import { readCart, writeCart } from "@/lib/services/cart.service";
import { NextResponse } from "next/server";
import { z } from "zod";

const cartSchema = z.object({
  mode: z.enum(["merge", "replace"]),
  items: z.array(z.object({
    productId: z.string().min(1),
    variant: z.string().trim().min(1).max(80).default("Standard"),
    quantity: z.number().int().min(1).max(99),
  })).max(100),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in to view your bag." }, { status: 401 });
  try {
    return NextResponse.json({ items: await readCart(session.user.id) });
  } catch {
    return NextResponse.json({ message: "Could not load your bag." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in to update your bag." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = cartSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Bag details are invalid.", errors: parsed.error.flatten() }, { status: 400 });
  try {
    const items = await writeCart(session.user.id, parsed.data.items, parsed.data.mode);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ message: "Could not update your bag." }, { status: 500 });
  }
}
