import mongoose, { Schema, type InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, trim: true, required: true },
    email: { type: String, trim: true, lowercase: true, unique: true, required: true },
    password: { type: String, select: false },
    image: { type: String },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER", required: true },
  },
  { timestamps: true },
);

export type UserDocument = InferSchemaType<typeof UserSchema>;
export const UserModel = (mongoose.models.User as mongoose.Model<UserDocument> | undefined)
  ?? mongoose.model<UserDocument>("User", UserSchema);
