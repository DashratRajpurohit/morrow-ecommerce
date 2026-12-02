"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { registerSchema } from "@/lib/validations/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/User";

export type FormActionResult = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

export async function registerAction(
  _previous: FormActionResult,
  formData: FormData,
): Promise<FormActionResult> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, message: "Please check the details below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  if (!process.env.MONGODB_URI) {
    return { success: false, message: "Account creation needs MongoDB. Add MONGODB_URI to .env.local and restart the app." };
  }

  const email = parsed.data.email.toLowerCase();
  try {
    await connectToDatabase();
    if (await UserModel.exists({ email })) {
      return { success: false, message: "An account with this email already exists.", fieldErrors: { email: ["Try signing in instead."] } };
    }
    const password = await hash(parsed.data.password, 12);
    await UserModel.create({ name: parsed.data.name, email, password, role: "USER" });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return { success: false, message: "An account with this email already exists.", fieldErrors: { email: ["Try signing in instead."] } };
    }
    console.error("Registration failed.", error instanceof Error ? error.name : "Unknown error");
    return { success: false, message: "We couldn’t reach the account database. Check MONGODB_URI and try again." };
  }
  revalidatePath("/login");
  return { success: true, message: "Your account is ready. Sign in to continue." };
}
