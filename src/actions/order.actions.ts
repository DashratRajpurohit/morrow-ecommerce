"use server";

import { auth } from "@/auth";
import { transitionOrder, placeOrder, OrderServiceError } from "@/lib/services/order.service";
import { canTransition, type OrderStatus } from "@/lib/order-status";
import { checkoutSchema } from "@/lib/validations/checkout";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type MutationResult = { success: boolean; message: string; fieldErrors?: Record<string, string[]> };

export async function placeOrderAction(input: unknown): Promise<MutationResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Please sign in before placing your order." };
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please check your delivery details.", fieldErrors: parsed.error.flatten().fieldErrors };

  let orderId: string;
  try {
    orderId = await placeOrder(session.user.id, parsed.data);
  } catch (error) {
    return { success: false, message: error instanceof OrderServiceError ? error.message : "We could not place your order. Please try again." };
  }
  revalidatePath("/orders");
  redirect(`/orders/${orderId}/success`);
}

export async function changeOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  reason: string,
): Promise<MutationResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Please sign in to continue." };
  if (session.user.role !== "ADMIN" && !canTransition("PENDING", nextStatus, "USER") && !["RETURN_REQUESTED", "CANCELLED"].includes(nextStatus)) {
    return { success: false, message: "You cannot set that order status." };
  }
  try {
    await transitionOrder(orderId, session.user.id, session.user.role, nextStatus, reason);
  } catch (error) {
    return { success: false, message: error instanceof OrderServiceError ? error.message : "Could not update this order." };
  }
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return { success: true, message: "Order status updated." };
}
