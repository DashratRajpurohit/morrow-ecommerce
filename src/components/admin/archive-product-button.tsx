"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { archiveProductAction } from "@/actions/product.actions";

export function ArchiveProductButton({ id }: { id: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  return <div><button className="admin-text-button" disabled={pending} onClick={() => {
    if (!window.confirm("Remove this item from the storefront? Existing orders will remain unchanged.")) return;
    startTransition(async () => {
      const result = await archiveProductAction(id);
      setMessage(result.message);
      if (result.success) router.refresh();
    });
  }}>{pending ? "Removing…" : "Archive"}</button>{message && <small className="admin-inline-message">{message}</small>}</div>;
}
