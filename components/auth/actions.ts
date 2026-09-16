"use server";

import { AuthError } from "next-auth";

import { signIn } from "@/lib/auth";

export interface LoginState {
  error: string | null;
}

export async function authenticate(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: String(formData.get("redirectTo") ?? "/"),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password" };
        default:
          return { error: "Sign in failed. Please try again." };
      }
    }
    throw error;
  }

  return { error: null };
}

export async function oauthSignIn(formData: FormData) {
  const provider = String(formData.get("provider") ?? "");
  if (provider !== "google" && provider !== "github") return;

  await signIn(provider, {
    redirectTo: String(formData.get("redirectTo") ?? "/"),
  });
}