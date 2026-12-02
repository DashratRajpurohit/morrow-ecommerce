import { auth } from "@/auth";
import { transitionOrder, OrderServiceError } from "@/lib/services/order.service";
import { ORDER_STATUSES } from "@/models/Order";
import { NextResponse } from "next/server";
import { z } from "zod";
import { Types } from "mongoose";

const updateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(500).default(""),
});

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const { id } = await params;
  try {
    if (!Types.ObjectId.isValid(id)) return NextResponse.json({ message: "Order not found." }, { status: 404 });
    const { connectToDatabase } = await import("@/lib/mongodb");
    const { OrderModel } = await import("@/models/Order");
    await connectToDatabase();
    const filter = session.user.role === "ADMIN" ? { _id: id } : { _id: id, user: session.user.id };
    const order = await OrderModel.findOne(filter).populate("user", "name email").lean();
    return order ? NextResponse.json({ order }) : NextResponse.json({ message: "Order not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ message: "Could not load order." }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Status change is invalid.", errors: parsed.error.flatten() }, { status: 400 });
  if (session.user.role !== "ADMIN" && ["CONFIRMED", "SHIPPED", "DELIVERED", "REJECTED", "RETURNED", "RETURN_REJECTED"].includes(parsed.data.status)) {
    return NextResponse.json({ message: "You cannot set that order status." }, { status: 403 });
  }
  const { id } = await params;
  try {
    await transitionOrder(id, session.user.id, session.user.role, parsed.data.status, parsed.data.reason);
    return NextResponse.json({ message: "Order updated." });
  } catch (error) {
    const message = error instanceof OrderServiceError ? error.message : "Could not update order.";
    return NextResponse.json({ message }, { status: message === "Order not found." ? 404 : 409 });
  }
}
