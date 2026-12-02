"use server";

import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { createVerifiedReview, ReviewServiceError } from "@/lib/services/review.service";
import { ReviewModel } from "@/models/Review";
import { ProductModel } from "@/models/Product";
import { revalidatePath } from "next/cache";
import { reviewSchema } from "@/lib/validations/review";
import { OrderModel } from "@/models/Order";
import { Types } from "mongoose";

async function recalculateProductRating(productId: string) {
  const [summary] = await ReviewModel.aggregate([
    { $match: { product: new Types.ObjectId(productId) } },
    { $group: { _id: null, rating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await ProductModel.updateOne(
    { _id: productId },
    { $set: { rating: summary?.rating ?? 0, numReviews: summary?.count ?? 0, reviewCount: summary?.count ?? 0 } },
  );
}

export async function addReviewAction(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Sign in to leave a review." };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please check your review details.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await connectToDatabase();
    const product = await ProductModel.findOne(
      { $or: [{ slug: parsed.data.productId }, { _id: parsed.data.productId }] },
    ).select("_id slug");
    if (!product) return { success: false, message: "Product not found." };
    await createVerifiedReview(session.user.id, product.id, parsed.data.rating, parsed.data.comment);
    revalidatePath(`/products/${product.slug}`);
    return { success: true, message: "Thank you for sharing your experience." };
  } catch (error) {
    if (error instanceof ReviewServiceError) return { success: false, message: error.message };
    if (error && typeof error === "object" && "code" in error && error.code === 11000) return { success: false, message: "You have already reviewed this product." };
    return { success: false, message: "Could not submit your review." };
  }
}

export async function deleteReviewAction(reviewId: string) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Sign in to continue." };
  try {
    await connectToDatabase();
    const review = await ReviewModel.findOneAndDelete({ _id: reviewId, user: session.user.id });
    if (!review) return { success: false, message: "Review not found." };
    await recalculateProductRating(String(review.product));
    const product = await ProductModel.findById(review.product).select("slug");
    if (product) revalidatePath(`/products/${product.slug}`);
    return { success: true, message: "Review removed." };
  } catch {
    return { success: false, message: "Could not remove review." };
  }
}

export async function updateReviewAction(reviewId: string, input: unknown) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Sign in to continue." };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please check your review details.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await connectToDatabase();
    const product = await ProductModel.findOne({ $or: [{ slug: parsed.data.productId }, { _id: parsed.data.productId }] }).select("_id slug");
    if (!product) return { success: false, message: "Product not found." };
    const verified = await OrderModel.exists({ user: session.user.id, status: "DELIVERED", "items.product": product._id });
    if (!verified) return { success: false, message: "A delivered purchase is required to review this product." };
    const review = await ReviewModel.findOneAndUpdate(
      { _id: reviewId, user: session.user.id, product: product._id },
      { rating: parsed.data.rating, comment: parsed.data.comment },
      { new: true, runValidators: true },
    );
    if (!review) return { success: false, message: "Review not found." };
    await recalculateProductRating(product.id);
    revalidatePath(`/products/${product.slug}`);
    return { success: true, message: "Your review has been updated." };
  } catch {
    return { success: false, message: "Could not update your review." };
  }
}
