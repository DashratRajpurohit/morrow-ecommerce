import { auth } from "@/auth";
import { getAdminStats } from "@/lib/services/stats.service";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });
  try {
    return NextResponse.json(await getAdminStats());
  } catch {
    return NextResponse.json({ message: "Could not load dashboard statistics." }, { status: 500 });
  }
}
