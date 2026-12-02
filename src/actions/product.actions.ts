"use server";

import { auth } from "@/auth";
import { createProduct, ProductServiceError } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/checkout";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel } from "@/models/Product";
import { Types } from "mongoose";

export async function createProductAction(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Sign in required." };
  if (session.user.role !== "ADMIN") return { success: false, message: "Admin access required." };
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Check the product details.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await createProduct(parsed.data);
  } catch (error) {
    return { success: false, message: error instanceof ProductServiceError ? error.message : "Could not create product." };
  }
  revalidatePath("/");
  revalidatePath("/products");
  return { success: true, message: "Product added to the collection." };
}

export async function updateProductAction(id: string, input: unknown) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Sign in required." };
  if (session.user.role !== "ADMIN") return { success: false, message: "Admin access required." };
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Check the product details.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await connectToDatabase();
    const filter = Types.ObjectId.isValid(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id };
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const product = await ProductModel.findOne(filter);
    if (!product) return { success: false, message: "Product not found." };
    const slugTaken = await ProductModel.exists({ slug, _id: { $ne: product._id } });
    if (slugTaken) return { success: false, message: "A product with this name already exists." };
    Object.assign(product, parsed.data, { slug, images: [parsed.data.image], imageAlt: parsed.data.name });
    await product.save();
  } catch {
    return { success: false, message: "Could not update product." };
  }
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  return { success: true, message: "Product updated." };
}

export async function archiveProductAction(id: string) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Sign in required." };
  if (session.user.role !== "ADMIN") return { success: false, message: "Admin access required." };
  try {
    await connectToDatabase();
    const filter = Types.ObjectId.isValid(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id };
    const product = await ProductModel.findOneAndUpdate(filter, { isActive: false }, { new: true });
    if (!product) return { success: false, message: "Product not found." };
  } catch {
    return { success: false, message: "Could not archive product." };
  }
  revalidatePath("/");
  revalidatePath("/products");
  return { success: true, message: "Product removed from the storefront." };
}
