import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel } from "@/models/Product";
import { ReviewModel } from "@/models/Review";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await connectToDatabase();
    const product = await ProductModel.findOne(
      Types.ObjectId.isValid(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id },
    ).select("_id");
    if (!product) return NextResponse.json({ message: "Product not found." }, { status: 404 });
    const reviews = await ReviewModel.find({ product: product._id }).sort({ createdAt: -1 }).populate("user", "name image").lean();
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ message: "Could not load reviews." }, { status: 500 });
  }
}
