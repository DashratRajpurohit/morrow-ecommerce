import mongoose, { Schema, type InferSchemaType } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, index: true },
    subCategory: { type: String, default: "" },
    categorySlug: { type: String, required: true, index: true },
    brand: { type: String, required: true },
    images: { type: [String], default: [] },
    imageAlt: { type: String, default: "" },
    tone: { type: String, default: "cream" },
    colors: { type: [String], default: [] },
    variants: { type: [String], default: ["Standard"] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    reviewCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export type ProductDocument = InferSchemaType<typeof ProductSchema>;
export const ProductModel = (mongoose.models.Product as mongoose.Model<ProductDocument> | undefined)
  ?? mongoose.model<ProductDocument>("Product", ProductSchema);
