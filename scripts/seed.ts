import mongoose from "mongoose";
import { hash } from "bcryptjs";
import { products } from "../src/lib/products";
import { ProductModel } from "../src/models/Product";
import { UserModel } from "../src/models/User";

async function seed() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!uri) throw new Error("Set MONGODB_URI before running the seed script.");
  if (!email || !password || password.length < 12) {
    throw new Error("Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 12 characters.");
  }

  await mongoose.connect(uri, { bufferCommands: false });
  for (const product of products) {
    await ProductModel.updateOne(
      { slug: product.id },
      {
        $set: {
          name: product.name,
          slug: product.id,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          stock: product.stock,
          category: product.category,
          categorySlug: product.categorySlug,
          subCategory: product.subCategory,
          brand: product.brand,
          images: [product.image],
          imageAlt: product.imageAlt,
          tone: product.tone,
          colors: product.colors,
          rating: product.rating,
          numReviews: product.reviewCount,
          reviewCount: product.reviewCount,
          isActive: true,
        },
      },
      { upsert: true, runValidators: true },
    );
  }
  const passwordHash = await hash(password, 12);
  await UserModel.findOneAndUpdate(
    { email },
    {
      $set: {
        name: process.env.SEED_ADMIN_NAME?.trim() || "Morrow Studio Admin",
        email,
        password: passwordHash,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );
  console.log(`Seeded ${products.length} products and admin account ${email}.`);
  await mongoose.disconnect();
}

seed().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : "Seed failed.");
  await mongoose.disconnect();
  process.exitCode = 1;
});
