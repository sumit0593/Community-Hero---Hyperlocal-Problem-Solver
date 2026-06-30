"use server"

import { signIn, signOut } from "@/auth"
import { AuthError } from "next-auth"

export async function signInWithGithub() {
  await signIn("github", { redirectTo: "/dashboard" })
}

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/dashboard" })
}

export async function signInWithCredentials(prevState: unknown, formData: FormData) {
  const email = formData.get("email") as string
  const role = formData.get("role") as string

  if (!email) {
    return { error: "Email is required" }
  }

  try {
    await signIn("credentials", {
      email,
      role,
      redirectTo: "/dashboard",
    })
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials." }
        default:
          return { error: "Something went wrong." }
      }
    }
    // Re-throw redirect errors so Next.js can handle the redirect
    throw error
  }
}

export async function logOut() {
  await signOut({ redirectTo: "/" })
}
