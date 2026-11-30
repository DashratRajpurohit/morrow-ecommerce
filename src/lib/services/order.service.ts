import mongoose, { Types } from "mongoose";
import { randomBytes } from "node:crypto";
import type { OrderStatus, UserRole } from "@/lib/order-status";
import { canTransition, requiresTransitionReason } from "@/lib/order-status";
import { connectToDatabase } from "@/lib/mongodb";
import { CartModel } from "@/models/Cart";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { RevenueEntryModel } from "@/models/RevenueEntry";

type Address = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
};

export class OrderServiceError extends Error {}

export async function placeOrder(userId: string, address: Address) {
  await connectToDatabase();
  const session = await mongoose.startSession();
  let orderId = "";
  let unavailable: string | null = null;
  try {
    await session.withTransaction(async () => {
      const cart = await CartModel.findOne({ user: userId }).session(session);
      if (!cart?.items.length) throw new OrderServiceError("Your bag is empty.");
      const orderItems = [];
      let subtotal = 0;
      for (const item of cart.items) {
        const product = await ProductModel.findOneAndUpdate(
          { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true, session },
        );
        if (!product) {
          const current = await ProductModel.findById(item.product).session(session);
          unavailable = current?.name ?? "A product in your bag";
          throw new OrderServiceError("OUT_OF_STOCK");
        }
        subtotal += product.price * item.quantity;
        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images[0] ?? "",
          price: product.price,
          variant: item.variant,
          quantity: item.quantity,
        });
      }
      const shippingFee = subtotal >= 5000 ? 0 : 350;
      const [order] = await OrderModel.create([{
        orderNumber: `MRW-${Date.now().toString().slice(-8)}-${randomBytes(2).toString("hex").toUpperCase()}`,
        user: userId,
        items: orderItems,
        shippingAddress: address,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        paymentMethod: "COD",
        status: "PENDING",
        statusHistory: [{ status: "PENDING", changedBy: userId, role: "USER", note: "Order placed" }],
      }], { session });
      orderId = order.id;
      await CartModel.deleteOne({ user: userId }, { session });
    });
  } catch (error) {
    if (error instanceof OrderServiceError && error.message === "OUT_OF_STOCK") {
      throw new OrderServiceError(`${unavailable ?? "A product"} is no longer available in the requested quantity. Your bag was not checked out.`);
    }
    throw error;
  } finally {
    await session.endSession();
  }
  return orderId;
}

export async function transitionOrder(
  orderId: string,
  userId: string,
  role: UserRole,
  nextStatus: OrderStatus,
  reason: string,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(orderId)) throw new OrderServiceError("Order not found.");
  const session = await mongoose.startSession();
  try {
    let updatedId = "";
    await session.withTransaction(async () => {
      const filter: Record<string, unknown> = { _id: orderId };
      if (role === "USER") filter.user = userId;
      const order = await OrderModel.findOne(filter).session(session);
      if (!order) throw new OrderServiceError("Order not found.");
      const currentStatus = order.status as OrderStatus;
      if (!canTransition(currentStatus, nextStatus, role)) throw new OrderServiceError("This order status change is not allowed.");
      if (nextStatus === "RETURN_REQUESTED") {
        const deadline = order.deliveredAt ? new Date(order.deliveredAt.getTime() + 7 * 24 * 60 * 60 * 1000) : null;
        if (!deadline || deadline < new Date()) throw new OrderServiceError("The return window has closed.");
      }
      if (requiresTransitionReason(nextStatus) && reason.trim().length < 5) {
        throw new OrderServiceError("Please provide a reason of at least five characters.");
      }
      const changed = await OrderModel.findOneAndUpdate(
        { _id: order.id, status: currentStatus },
        {
          $set: {
            status: nextStatus,
            ...(nextStatus === "DELIVERED" ? { deliveredAt: new Date() } : {}),
          },
          $push: { statusHistory: { status: nextStatus, changedBy: userId, role, note: reason.trim() } },
        },
        { new: true, session },
      );
      if (!changed) throw new OrderServiceError("This order has changed. Refresh and try again.");
      if (["CANCELLED", "REJECTED", "RETURNED"].includes(nextStatus)) {
        for (const item of changed.items) {
          await ProductModel.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }, { session });
        }
      }
      if (nextStatus === "DELIVERED") {
        await RevenueEntryModel.create([{ order: changed._id, type: "SALE", amount: changed.total }], { session });
      }
      if (nextStatus === "RETURNED") {
        await RevenueEntryModel.create([{ order: changed._id, type: "REFUND", amount: -changed.total }], { session });
      }
      updatedId = changed.id;
    });
    return updatedId;
  } finally {
    await session.endSession();
  }
}
