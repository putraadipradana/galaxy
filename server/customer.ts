"use server"

import { db } from "@/lib/db"
import {
  Customer,
  customer as customers,
  InsertCustomer,
} from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { revalidatePath, refresh } from "next/cache"

export const getCustomersFn = async () => {
  const response = await db.select().from(customers)
  return response
}

export const createCustomerFn = async (customerData: InsertCustomer) => {
  try {
    await db.insert(customers).values(customerData)
    revalidatePath("/customers")
    refresh()
    return { success: true, message: "created." }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to create customer" }
  }
}

export const getCustomerByIdFn = async (customerId: string) => {
  try {
    const customerData = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId))
    if (customerData.length === 0) {
      return { success: false, message: "Customer not found" }
    }
    return { success: true, data: customerData[0] }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to fetch customer" }
  }
}

export const editCustomerFn = async (
  customer: Omit<Customer, "createdAt" | "updatedAt">
) => {
  try {
    await db
      .update(customers)
      .set(customer)
      .where(eq(customers.id, customer.id))
    revalidatePath("/customers")
    revalidatePath(`/customers/${customer.id}`)
    refresh()
    return { success: true, message: "has been updated" }
  } catch (error) {
    const e = error as Error
    return { success: false, message: e.message || "Failed to update customer" }
  }
}

export const deleteCustomerFn = async (id: string) => {
  try {
    await db.delete(customers).where(eq(customers.id, id))
    revalidatePath("/customers")
    refresh()
    return { success: true, message: "deleted." }
  } catch (error) {
    console.log(error)
    return { success: false, message: "Failed to delete customer" }
  }
}
