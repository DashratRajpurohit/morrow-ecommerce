export type Product = {
  id: string;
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
  reviewCount: number;
  image: string;
  imageAlt: string;
  tone: string;
  badge?: string;
  colors: string[];
};

export type CartItem = Pick<
  Product,
  "id" | "name" | "brand" | "price" | "image" | "imageAlt" | "tone" | "stock"
> & {
  quantity: number;
  variant: string;
};
