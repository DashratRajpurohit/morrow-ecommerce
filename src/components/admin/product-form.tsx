"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { productSchema } from "@/lib/validations/checkout";
import { createProductAction, updateProductAction } from "@/actions/product.actions";

type ProductValues = z.input<typeof productSchema>;
type Props = { product?: ProductValues & { id: string } };

const fields: Array<{ name: keyof ProductValues; label: string; type?: string }> = [
  { name: "name", label: "PRODUCT NAME" },
  { name: "brand", label: "BRAND" },
  { name: "category", label: "CATEGORY" },
  { name: "categorySlug", label: "CATEGORY SLUG" },
  { name: "image", label: "IMAGE URL", type: "url" },
  { name: "price", label: "PRICE (INR)", type: "number" },
  { name: "stock", label: "STOCK", type: "number" },
];

export function ProductForm({ product }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const form = useForm<ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product ?? { name: "", brand: "", category: "", categorySlug: "", image: "", description: "", price: 0, stock: 0 },
  });

  function submit(values: ProductValues) {
    setMessage("");
    startTransition(async () => {
      const result = product
        ? await updateProductAction(product.id, values)
        : await createProductAction(values);
      setMessage(result.message);
      if (result.success) router.push("/admin/products");
      if ("fieldErrors" in result && result.fieldErrors) {
        Object.entries(result.fieldErrors).forEach(([field, errors]) => {
          if (errors?.[0]) form.setError(field as keyof ProductValues, { message: errors[0] });
        });
      }
    });
  }

  return (
    <form className="admin-form" onSubmit={form.handleSubmit(submit)} noValidate>
      {fields.map(({ name, label, type }) => {
        const error = form.formState.errors[name];
        return <div className="field" key={name}><label htmlFor={`product-${name}`}>{label}</label><input id={`product-${name}`} type={type ?? "text"} step={type === "number" ? "any" : undefined} aria-invalid={Boolean(error)} aria-describedby={error ? `product-${name}-error` : undefined} {...form.register(name)} />{error?.message && <span className="form-error" id={`product-${name}-error`} role="alert">{error.message}</span>}</div>;
      })}
      <div className="field"><label htmlFor="product-description">DESCRIPTION</label><textarea id="product-description" aria-describedby={form.formState.errors.description ? "product-description-error" : undefined} {...form.register("description")} />{form.formState.errors.description?.message && <span className="form-error" id="product-description-error" role="alert">{form.formState.errors.description.message}</span>}</div>
      {message && <p className="form-error" role="alert">{message}</p>}
      <button className="button-dark" type="submit" disabled={pending}>{pending ? "SAVING…" : product ? "SAVE CHANGES" : "ADD TO COLLECTION"}</button>
    </form>
  );
}
