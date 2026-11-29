import mongoose, { Schema, type InferSchemaType } from "mongoose";

const RevenueEntrySchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true },
);
RevenueEntrySchema.index({ createdAt: 1 });

export type RevenueEntryDocument = InferSchemaType<typeof RevenueEntrySchema>;
export const RevenueEntryModel = (mongoose.models.RevenueEntry as mongoose.Model<RevenueEntryDocument> | undefined)
  ?? mongoose.model<RevenueEntryDocument>("RevenueEntry", RevenueEntrySchema);
