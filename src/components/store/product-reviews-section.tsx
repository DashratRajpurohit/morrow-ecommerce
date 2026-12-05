import { getProductReviews } from "@/lib/services/review.service";
import { ProductReviews } from "@/components/store/product-reviews";

export async function ProductReviewsSection({ productId }: { productId: string }) {
  const rawReviews = await getProductReviews(productId);
  const reviews = rawReviews.map((review) => ({
    id: review.id,
    userId: review.userId,
    name: review.name,
    rating: review.rating,
    comment: review.comment,
    date: new Date(review.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
  }));
  return <ProductReviews productId={productId} initialReviews={reviews} />;
}
