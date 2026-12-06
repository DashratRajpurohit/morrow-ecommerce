"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema } from "@/lib/validations/checkout";
import { placeOrderAction } from "@/actions/order.actions";
import { z } from "zod";

type CheckoutValues = z.infer<typeof checkoutSchema>;

const fields: Array<{ name: keyof CheckoutValues; label: string; autocomplete: string }> = [
  { name: "fullName", label: "FULL NAME", autocomplete: "name" },
  { name: "phone", label: "PHONE NUMBER", autocomplete: "tel" },
  { name: "addressLine", label: "ADDRESS", autocomplete: "street-address" },
  { name: "city", label: "CITY", autocomplete: "address-level2" },
  { name: "state", label: "STATE", autocomplete: "address-level1" },
  { name: "pincode", label: "PINCODE", autocomplete: "postal-code" },
];

export function CheckoutForm() {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const form = useForm<CheckoutValues>({ resolver: zodResolver(checkoutSchema), defaultValues: { fullName: "", phone: "", addressLine: "", city: "", state: "", pincode: "" } });

  function submit(values: CheckoutValues) {
    setMessage("");
    startTransition(async () => {
      const result = await placeOrderAction(values);
      if (!result.success) {
        setMessage(result.message);
        for (const [field, errors] of Object.entries(result.fieldErrors ?? {})) {
          form.setError(field as keyof CheckoutValues, { message: errors[0] });
        }
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate>
      {fields.map(({ name, label, autocomplete }) => {
        const error = form.formState.errors[name];
        return (
          <div className="field" key={name}>
            <label htmlFor={name}>{label}</label>
            <input id={name} autoComplete={autocomplete} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} {...form.register(name)} />
            {error?.message && <span className="form-error" id={`${name}-error`} role="alert">{error.message}</span>}
          </div>
        );
      })}
      <div className="success-note" style={{ background: "#efeee8", color: "#686b62" }}>Payment method · Cash on delivery</div>
      {message && <p className="form-error" role="alert">{message}</p>}
      <button className="button-dark auth-submit" type="submit" disabled={pending}>{pending ? "PLACING YOUR ORDER…" : "PLACE ORDER"}</button>
    </form>
  );
}
