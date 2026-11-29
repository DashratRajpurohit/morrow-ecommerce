import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+()\-\s]{8,20}$/, "Enter a valid phone number."),
  addressLine: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^[0-9]{5,8}$/, "Enter a valid postal code."),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  category: z.string().trim().min(2).max(80),
  categorySlug: z.string().trim().min(2).max(80),
  brand: z.string().trim().min(2).max(80),
  image: z.string().url(),
});
