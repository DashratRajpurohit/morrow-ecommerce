import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { ReviewModel } from "@/models/Review";
import { Types } from "mongoose";

export class ReviewServiceError extends Error {}

export async function getProductReviews(productId: string) {
  if (!process.env.MONGODB_URI) return [];
  await connectToDatabase();
  const product = await ProductModel.findOne(
    Types.ObjectId.isValid(productId) ? { $or: [{ slug: productId }, { _id: productId }] } : { slug: productId },
  ).select("_id");
  if (!product) return [];
  const reviews = await ReviewModel.find({ product: product._id })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate<{ user: { _id: Types.ObjectId; name: string } | null }>("user", "name image")
    .lean()
    .exec();
  return reviews.map((review) => ({
    id: String(review._id),
    userId: String(review.user?._id ?? ""),
    name: review.user?.name ?? "Morrow customer",
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  }));
}

export async function createVerifiedReview(userId: string, productId: string, rating: number, comment: string) {
  await connectToDatabase();
  const verified = await OrderModel.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  if (!verified) throw new ReviewServiceError("A delivered purchase is required before reviewing this product.");
  await ReviewModel.create({ user: userId, product: productId, rating, comment });
  const product = await ProductModel.findById(productId).select("_id");
  if (!product) throw new ReviewServiceError("Product not found.");
  const [summary] = await ReviewModel.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, rating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  if (summary) {
    await ProductModel.updateOne(
      { _id: productId },
      { $set: { rating: summary.rating, numReviews: summary.count, reviewCount: summary.count } },
    );
  }
}
