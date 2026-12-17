"use server"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { transactions } from "@/lib/db/schema"
import { desc } from "drizzle-orm"
import { revalidatePath, refresh } from "next/cache"
import { headers } from "next/headers"

export const getTransactionsFn = async () => {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return []

  return db.select().from(transactions).orderBy(desc(transactions.createdAt))
}

export const createTransactionFn = async (input: {
  type: "income" | "expense"
  amount: number
  description: string
}) => {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return {
      success: false,
      message: "You must be signed in to add a transaction.",
    }
  }

  if (
    (input.type !== "income" && input.type !== "expense") ||
    !Number.isFinite(input.amount) ||
    input.amount <= 0 ||
    input.amount > 999999999999.99 ||
    typeof input.description !== "string"
  ) {
    return {
      success: false,
      message: "Please provide valid transaction details.",
    }
  }

  try {
    await db.insert(transactions).values({
      type: input.type,
      amount: input.amount.toFixed(2),
      description: input.description.trim() || null,
    })
    revalidatePath("/transactions")
    refresh()
    return { success: true, message: "Transaction added." }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to add transaction." }
  }
}
