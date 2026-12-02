import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel } from "@/models/Product";
import { productSchema } from "@/lib/validations/checkout";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { revalidatePath } from "next/cache";

type RouteParams = { params: Promise<{ id: string }> };

function productFilter(id: string) {
  return Types.ObjectId.isValid(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id };
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  try {
    await connectToDatabase();
    const product = await ProductModel.findOne({ ...productFilter(id), isActive: true }).lean();
    return product ? NextResponse.json({ product }) : NextResponse.json({ message: "Product not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ message: "Could not load product." }, { status: 500 });
  }
}

async function updateProduct(request: Request, id: string) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Product details are invalid.", errors: parsed.error.flatten() }, { status: 400 });
  try {
    await connectToDatabase();
    const product = await ProductModel.findOneAndUpdate(
      productFilter(id),
      { ...parsed.data, images: [parsed.data.image], imageAlt: parsed.data.name },
      { new: true, runValidators: true },
    );
    if (!product) return NextResponse.json({ message: "Product not found." }, { status: 404 });
    revalidatePath("/products");
    revalidatePath("/");
    revalidatePath(`/products/${product.slug}`);
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ message: "Could not update product." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return updateProduct(request, id);
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  return updateProduct(request, id);
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });
  const { id } = await params;
  try {
    await connectToDatabase();
    const product = await ProductModel.findOne(productFilter(id));
    if (!product) return NextResponse.json({ message: "Product not found." }, { status: 404 });
    product.isActive = false;
    await product.save();
    revalidatePath("/products");
    revalidatePath("/");
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ message: "Could not archive product." }, { status: 500 });
  }
}
