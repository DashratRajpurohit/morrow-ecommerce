export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export type UserRole = "USER" | "ADMIN";

export const allowedTransitions: Record<OrderStatus, Partial<Record<UserRole, OrderStatus[]>>> = {
  PENDING: { USER: ["CANCELLED"], ADMIN: ["CONFIRMED", "REJECTED", "CANCELLED"] },
  CONFIRMED: { USER: ["CANCELLED"], ADMIN: ["SHIPPED", "REJECTED", "CANCELLED"] },
  SHIPPED: { ADMIN: ["DELIVERED"] },
  DELIVERED: { USER: ["RETURN_REQUESTED"] },
  CANCELLED: {},
  REJECTED: {},
  RETURN_REQUESTED: { ADMIN: ["RETURNED", "RETURN_REJECTED"] },
  RETURNED: {},
  RETURN_REJECTED: {},
};

export function canTransition(from: OrderStatus, to: OrderStatus, role: UserRole) {
  return allowedTransitions[from]?.[role]?.includes(to) ?? false;
}

export function requiresTransitionReason(status: OrderStatus) {
  return ["CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"].includes(status);
}

export function isWithinReturnWindow(deliveredAt?: Date | null) {
  return Boolean(deliveredAt && Date.now() <= deliveredAt.getTime() + 7 * 24 * 60 * 60 * 1000);
}
