import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const ORDER_STATUSES = [
  "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED",
  "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED",
] as const;

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [{
      product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      name: { type: String, required: true },
      image: { type: String, default: "" },
      price: { type: Number, required: true },
      variant: { type: String, default: "Standard" },
      quantity: { type: Number, required: true, min: 1 },
    }],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["COD"], default: "COD" },
    status: { type: String, enum: ORDER_STATUSES, default: "PENDING", index: true },
    statusHistory: [{
      status: { type: String, enum: ORDER_STATUSES, required: true },
      changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
      role: { type: String, enum: ["USER", "ADMIN"], required: true },
      note: { type: String, trim: true },
      changedAt: { type: Date, default: Date.now },
    }],
    deliveredAt: { type: Date },
  },
  { timestamps: true },
);

export type OrderDocument = InferSchemaType<typeof OrderSchema>;
export const OrderModel = (mongoose.models.Order as mongoose.Model<OrderDocument> | undefined)
  ?? mongoose.model<OrderDocument>("Order", OrderSchema);
