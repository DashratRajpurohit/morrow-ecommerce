import { auth } from "@/auth";
import { createProduct, getCatalogProducts, ProductServiceError } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/checkout";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase();
    const category = url.searchParams.get("category");
    const subCategory = url.searchParams.get("subCategory");
    const brand = url.searchParams.get("brand");
    const minPrice = Number(url.searchParams.get("minPrice") ?? 0);
    const maxPrice = Number(url.searchParams.get("maxPrice") ?? Number.MAX_SAFE_INTEGER);
    const page = Math.max(1, Math.floor(Number(url.searchParams.get("page") ?? 1)) || 1);
    const limit = Math.min(40, Math.max(1, Math.floor(Number(url.searchParams.get("limit") ?? 12)) || 12));
    let products = (await getCatalogProducts()).filter((product) =>
      (!search || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(search)) &&
      (!category || product.categorySlug === category) &&
      (!subCategory || product.subCategory === subCategory) &&
      (!brand || product.brand === brand) &&
      product.price >= minPrice && product.price <= maxPrice,
    );
    const sort = url.searchParams.get("sort");
    if (sort === "price-low") products.sort((a, b) => a.price - b.price);
    if (sort === "price-high") products.sort((a, b) => b.price - a.price);
    if (sort === "rating") products.sort((a, b) => b.rating - a.rating);
    if (sort === "newest" && !process.env.MONGODB_URI) products = products.reverse();
    return NextResponse.json({ products: products.slice((page - 1) * limit, page * limit), total: products.length, page, pages: Math.ceil(products.length / limit) });
  } catch {
    return NextResponse.json({ message: "Could not load products." }, { status: 500 });
  }
}

export async function POST(request: Request) {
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
    const product = await createProduct(parsed.data);
    return NextResponse.json({ product: { id: product.slug, name: product.name } }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof ProductServiceError ? error.message : "Could not create product." },
      { status: error instanceof ProductServiceError ? 409 : 500 },
    );
  }
}
