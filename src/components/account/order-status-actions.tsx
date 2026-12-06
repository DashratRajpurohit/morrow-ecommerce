"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/lib/order-status";
import { allowedTransitions, requiresTransitionReason } from "@/lib/order-status";

const labels: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Confirm order",
  SHIPPED: "Mark as shipped",
  DELIVERED: "Mark delivered",
  CANCELLED: "Cancel order",
  REJECTED: "Reject order",
  RETURN_REQUESTED: "Request a return",
  RETURNED: "Approve return",
  RETURN_REJECTED: "Decline return",
};

export function OrderStatusActions({ orderId, status, role, returnWindowOpen = true }: { orderId: string; status: OrderStatus; role: UserRole; returnWindowOpen?: boolean }) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const available = allowedTransitions[status]?.[role] ?? [];
  const canRequestReturn = status !== "DELIVERED" || role !== "USER" || returnWindowOpen;

  if (!available.length || !canRequestReturn) return null;
  return (
    <div style={{ marginTop: 24 }}>
      {available.some(requiresTransitionReason) && <div className="field"><label htmlFor="order-reason">REASON (REQUIRED FOR CANCELLATION / RETURN)</label><textarea id="order-reason" value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} placeholder="A short note helps us understand…" /></div>}
      {message && <p className="form-error" role="alert">{message}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {available.map((next) => (
          <button
            className="button-dark"
            key={next}
            disabled={pending || (requiresTransitionReason(next) && reason.trim().length < 5)}
            onClick={() => {
              if (!window.confirm(`${labels[next] ?? "Update order"}?`)) return;
              startTransition(async () => {
                const result = await changeOrderStatusAction(orderId, next, reason);
                setMessage(result.message);
                if (result.success) router.refresh();
              });
            }}
          >
            {pending ? "UPDATING…" : labels[next] ?? next}
          </button>
        ))}
      </div>
    </div>
  );
}
