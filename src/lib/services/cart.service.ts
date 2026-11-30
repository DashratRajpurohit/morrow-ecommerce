import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { CartModel } from "@/models/Cart";
import { ProductModel } from "@/models/Product";
import type { CartItem } from "@/types";

type CartInput = { productId: string; variant: string; quantity: number };

function serializeCart(items: Array<{ product: Record<string, unknown>; variant: string; quantity: number }>): CartItem[] {
  return items.map(({ product, variant, quantity }) => ({
    id: String(product.slug ?? product._id),
    name: String(product.name),
    brand: String(product.brand),
    price: Number(product.price),
    image: Array.isArray(product.images) ? String(product.images[0] ?? "") : "",
    imageAlt: String(product.imageAlt ?? product.name),
    tone: String(product.tone ?? "cream"),
    stock: Number(product.stock),
    variant,
    quantity,
  }));
}

export async function readCart(userId: string) {
  await connectToDatabase();
  const cart = await CartModel.findOne({ user: userId }).populate("items.product").lean().exec();
  const items = (cart?.items ?? []).filter((item) => item.product && (item.product as { isActive?: boolean }).isActive !== false);
  return serializeCart(items as unknown as Array<{ product: Record<string, unknown>; variant: string; quantity: number }>);
}

export async function writeCart(userId: string, incoming: CartInput[], mode: "merge" | "replace") {
  await connectToDatabase();
  const saved = mode === "merge"
    ? await CartModel.findOne({ user: userId }).lean().exec()
    : null;
  const savedIds = (saved?.items ?? []).map((item) => String(item.product));
  const productIds = [...new Set([...incoming.map((item) => item.productId), ...savedIds])];
  const identifiers = productIds
    .filter((id) => Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id));
  const products = await ProductModel.find({
    isActive: true,
    $or: [{ slug: { $in: productIds } }, { _id: { $in: identifiers.filter((id) => id instanceof Types.ObjectId) } }],
  }).lean().exec();
  const productByIdentifier = new Map<string, (typeof products)[number]>();
  for (const product of products) {
    productByIdentifier.set(String(product.slug), product);
    productByIdentifier.set(String(product._id), product);
  }
  const combined = new Map<string, { product: Types.ObjectId; variant: string; quantity: number }>();
  if (saved) {
    for (const item of saved.items) {
      const product = products.find((candidate) => String(candidate._id) === String(item.product));
      if (product && product.stock > 0) {
        combined.set(`${product.slug}:${item.variant}`, {
          product: product._id,
          variant: item.variant,
          quantity: Math.min(item.quantity, product.stock),
        });
      }
    }
  }
  for (const item of incoming) {
    const product = productByIdentifier.get(item.productId);
    if (!product || product.stock < 1) continue;
    const key = `${product.slug}:${item.variant}`;
    const existing = combined.get(key);
    combined.set(key, {
      product: product._id,
      variant: item.variant,
      quantity: Math.min(product.stock, Math.max(1, item.quantity) + (mode === "merge" ? existing?.quantity ?? 0 : 0)),
    });
  }
  const cart = await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: [...combined.values()] } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  const hydrated = await CartModel.findById(cart._id).populate("items.product").lean().exec();
  return serializeCart(
    (hydrated?.items ?? []) as unknown as Array<{ product: Record<string, unknown>; variant: string; quantity: number }>,
  );
}
