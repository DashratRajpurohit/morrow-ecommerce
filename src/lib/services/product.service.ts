import { Types } from "mongoose";
import { products as demoProducts } from "@/lib/products";
import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel } from "@/models/Product";
import type { Product } from "@/types";

type ProductRecord = {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  subCategory?: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  rating: number;
  numReviews?: number;
  reviewCount?: number;
  images: string[];
  imageAlt?: string;
  tone?: string;
  colors: string[];
  isActive: boolean;
};

export class ProductServiceError extends Error {}

function toProduct(product: ProductRecord): Product {
  return {
    id: product.slug || product._id.toString(),
    name: product.name,
    brand: product.brand,
    category: product.category,
    categorySlug: product.categorySlug,
    subCategory: product.subCategory,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    stock: product.stock,
    rating: product.rating,
    reviewCount: product.numReviews ?? product.reviewCount ?? 0,
    image: product.images[0] ?? "",
    imageAlt: product.imageAlt ?? product.name,
    tone: product.tone ?? "cream",
    colors: product.colors ?? [],
  };
}

export async function getCatalogProducts() {
  if (!process.env.MONGODB_URI) return demoProducts;
  await connectToDatabase();
  const records = await ProductModel.find({ isActive: true }).sort({ createdAt: -1 }).lean().exec();
  return (records as unknown as ProductRecord[]).map(toProduct);
}

export async function getCatalogProduct(id: string) {
  if (!process.env.MONGODB_URI) return demoProducts.find((product) => product.id === id);
  await connectToDatabase();
  const query = Types.ObjectId.isValid(id)
    ? { $or: [{ slug: id }, { _id: id }], isActive: true }
    : { slug: id, isActive: true };
  const record = await ProductModel.findOne(query).lean().exec();
  return record ? toProduct(record as unknown as ProductRecord) : undefined;
}

export async function createProduct(input: {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  categorySlug: string;
  brand: string;
  image: string;
}) {
  await connectToDatabase();
  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const exists = await ProductModel.exists({ slug });
  if (exists) throw new ProductServiceError("A product with this name already exists.");
  const product = await ProductModel.create({
    ...input,
    slug,
    images: [input.image],
    imageAlt: input.name,
    rating: 0,
    numReviews: 0,
    isActive: true,
  });
  return product;
}
