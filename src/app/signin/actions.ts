"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export async function signInAction(
  _prevState: string | undefined,
  formData: FormData
) {
  try {
    const callbackUrl = formData.get("callbackUrl");
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: typeof callbackUrl === "string" && callbackUrl ? callbackUrl : "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return "Invalid email or password.";
      }
      return "Something went wrong. Please try again.";
    }
    throw error;
  }
}
