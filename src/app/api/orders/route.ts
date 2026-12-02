import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  try {
    await connectToDatabase();
    const filter = session.user.role === "ADMIN" ? {} : { user: session.user.id };
    const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ message: "Could not load orders." }, { status: 500 });
  }
}
