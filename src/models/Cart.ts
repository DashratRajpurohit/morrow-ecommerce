import mongoose, { Schema, type InferSchemaType } from "mongoose";

const CartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    items: [{
      product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      variant: { type: String, default: "Standard" },
      quantity: { type: Number, min: 1, required: true },
    }],
  },
  { timestamps: true },
);

export type CartDocument = InferSchemaType<typeof CartSchema>;
export const CartModel = (mongoose.models.Cart as mongoose.Model<CartDocument> | undefined)
  ?? mongoose.model<CartDocument>("Cart", CartSchema);
