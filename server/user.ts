"use server"
import { auth } from "@/lib/auth"

export const signInUserFn = async (email: string, password: string) => {
  try {
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
      asResponse: true,
    })

    return { success: true, message: "Signed in" }
  } catch (error) {
    const e = error as Error
    return { success: false, message: e.message || "Failed to sign in" }
  }
}

export const signUpUserFn = async (
  name: string,
  email: string,
  password: string
) => {
  try {
    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
    })

    return { success: true, message: "Signed up" }
  } catch (error) {
    const e = error as Error
    return { success: false, message: e.message || "Failed to sign you up!" }
  }
}
