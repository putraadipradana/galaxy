"use server"

import { db } from "@/lib/db"
import {
  InsertOrder,
  InsertOrderItem,
  order,
  orderItem,
  paymentAttempt,
} from "@/lib/db/schema"
import { and, eq, inArray, like, sql } from "drizzle-orm"
import { revalidatePath, refresh } from "next/cache"
import {
  getOrderPaymentState,
  reconcileOrderPayments,
  revokeActivePaymentLinks,
} from "@/lib/payments"

export const generateNextOrderNumber = async () => {
  const now = new Date()
  const year = String(now.getFullYear()).slice(-2)
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const prefix = `${year}${month}`

  const orders = await db
    .select({ orderNumber: order.orderNumber })
    .from(order)
    .where(like(order.orderNumber, `${prefix}%`))

  const nextIndex =
    orders.reduce((highest, item) => {
      const index = Number(item.orderNumber.slice(prefix.length))
      return Number.isInteger(index) ? Math.max(highest, index) : highest
    }, 0) + 1

  return `${prefix}${String(nextIndex).padStart(3, "0")}`
}

export const createOrderFn = async (orderData: InsertOrder) => {
  try {
    if (
      !orderData.orderNumber?.trim() ||
      !orderData.customerId ||
      !orderData.vehicleId ||
      !orderData.plateNumber?.trim()
    ) {
      return { success: false, message: "Required order fields are missing." }
    }

    const orderNumber = await generateNextOrderNumber()

    await db.insert(order).values({
      ...orderData,
      orderNumber,
      plateNumber: orderData.plateNumber.trim(),
      amount: "0",
    })

    revalidatePath("/orders")
    refresh()

    return { success: true, orderNumber, message: "created." }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to create order." }
  }
}

export const setOrderCompletedFn = async (
  orderId: string,
  isCompleted: boolean
) => {
  try {
    if (!orderId) {
      return { success: false, message: "Order is required." }
    }

    const [orderRecord] = await db
      .select({
        isCompleted: order.isCompleted,
        amount: order.amount,
      })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1)

    if (!orderRecord) {
      return { success: false, message: "Order not found." }
    }

    if (orderRecord.isCompleted) {
      return {
        success: false,
        message: "Completed orders cannot be reopened.",
      }
    }

    if (isCompleted) {
      const paymentState = await getOrderPaymentState(
        orderId,
        orderRecord.amount ?? "0"
      )

      if (!paymentState.isPaid) {
        return {
          success: false,
          message: "Order cannot be completed before payment is received.",
        }
      }
    }

    if (isCompleted) {
      const updated = await db
        .update(order)
        .set({ isCompleted: true })
        .where(and(eq(order.id, orderId), eq(order.isCompleted, false)))
        .returning({ id: order.id })

      if (updated.length === 0) {
        return { success: false, message: "Order was already completed." }
      }
    } else {
      await db
        .update(order)
        .set({ isCompleted: false })
        .where(eq(order.id, orderId))
    }

    revalidatePath("/orders")
    revalidatePath(`/orders/${orderId}`)
    refresh()

    return {
      success: true,
      message: isCompleted ? "marked as completed." : "marked as uncompleted.",
    }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to update order status." }
  }
}

export const updateOrderFn = async (orderData: {
  orderId: string
  customerId: string
  vehicleId: string
  plateNumber: string
}) => {
  try {
    const { orderId, customerId, vehicleId, plateNumber } = orderData

    if (!orderId || !customerId || !vehicleId || !plateNumber?.trim()) {
      return { success: false, message: "Required order fields are missing." }
    }

    const [orderRecord] = await db
      .select({ isCompleted: order.isCompleted })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1)

    if (!orderRecord) {
      return { success: false, message: "Order not found." }
    }

    if (orderRecord.isCompleted) {
      return { success: false, message: "Completed orders cannot be edited." }
    }

    const [lockedPayment] = await db
      .select({ id: paymentAttempt.id })
      .from(paymentAttempt)
      .where(
        and(
          eq(paymentAttempt.orderId, orderId),
          inArray(paymentAttempt.status, ["initiating", "pending", "paid"])
        )
      )
      .limit(1)

    if (lockedPayment) {
      return {
        success: false,
        message: "Order cannot be edited while payment is pending or paid.",
      }
    }

    await db
      .update(order)
      .set({
        customerId,
        vehicleId,
        plateNumber: plateNumber.trim(),
      })
      .where(eq(order.id, orderId))

    const revokedLinks = await revokeActivePaymentLinks(orderId)

    revalidatePath("/orders")
    revalidatePath(`/orders/${orderId}`)
    revalidatePath(`/orders/${orderId}/invoice`)
    refresh()

    return {
      success: true,
      message: revokedLinks
        ? "Order updated. Existing payment links were revoked."
        : "Order updated.",
      revokedLinks,
    }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to update order." }
  }
}

export const getOrdersFn = async () => {
  const response = await db.query.order.findMany({
    columns: {
      id: true,
      orderNumber: true,
      amount: true,
      isCompleted: true,
      plateNumber: true,
      createdAt: true,
    },
    with: {
      vehicle: {
        with: {
          manufacturer: {
            columns: {
              name: true,
            },
          },
          series: {
            columns: {
              name: true,
            },
          },
        },
      },
      customer: {
        columns: {
          name: true,
        },
      },
    },
  })

  return response
}

export const getOrderByIdFn = async (id: string) => {
  const order = await db.query.order.findFirst({
    where: { id },
    with: {
      vehicle: {
        with: {
          manufacturer: {
            columns: {
              name: true,
            },
          },
          series: {
            columns: {
              name: true,
            },
          },
        },
      },
      customer: {
        columns: {
          id: true,
          name: true,
          phone: true,
          address: true,
        },
      },
      orderItem: {
        columns: {
          id: true,
          quantity: true,
          unitPrice: true,
          lineTotal: true,
        },
        with: {
          product: {
            columns: {
              name: true,
              sku: true,
            },
          },
        },
      },
    },
  })
  return order
}

export const getOrdersByCustomerFn = async (id: string) => {
  const response = await db.query.order.findMany({
    where: {
      customer: {
        id,
      },
    },
    columns: {
      id: true,
      orderNumber: true,
      plateNumber: true,
      amount: true,
      isCompleted: true,
      createdAt: true,
    },
    with: {
      vehicle: {
        with: {
          manufacturer: {
            columns: {
              name: true,
            },
          },
          series: {
            columns: {
              name: true,
            },
          },
        },
      },
      customer: {
        columns: {
          name: true,
        },
      },
    },
  })
  return response
}

export const createOrderItemFn = async (
  orderItemData: Omit<InsertOrderItem, "id" | "lineTotal">
) => {
  try {
    const quantity = Number(orderItemData.quantity)
    const unitPrice = Number(orderItemData.unitPrice)

    if (!orderItemData.orderId || !orderItemData.productId) {
      return { success: false, message: "Order and product are required." }
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { success: false, message: "Quantity must be at least 1." }
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return { success: false, message: "Unit price must be valid." }
    }

    const [lockedPayment] = await db
      .select({ id: paymentAttempt.id })
      .from(paymentAttempt)
      .where(
        and(
          eq(paymentAttempt.orderId, orderItemData.orderId),
          inArray(paymentAttempt.status, ["initiating", "pending", "paid"])
        )
      )
      .limit(1)
    if (lockedPayment) {
      return {
        success: false,
        message: "Order items cannot change while payment is pending or paid.",
      }
    }

    const lineTotal = String(Math.round(quantity * unitPrice))

    const insertItemQuery = db
      .insert(orderItem)
      .values({
        ...orderItemData,
        quantity,
        unitPrice: String(Math.round(unitPrice)),
        lineTotal,
      })
      .onConflictDoUpdate({
        target: [orderItem.orderId, orderItem.productId],
        set: {
          quantity: sql`${orderItem.quantity} + ${quantity}`,
          lineTotal: sql`ROUND((${orderItem.quantity} + ${quantity}) * ${orderItem.unitPrice})`,
        },
      })
    const updateOrderQuery = db
      .update(order)
      .set({
        amount: sql`(
          SELECT COALESCE(SUM(${orderItem.lineTotal}), 0)
          FROM ${orderItem}
          WHERE ${orderItem.orderId} = ${orderItemData.orderId}
        )`,
      })
      .where(eq(order.id, orderItemData.orderId))

    await db.batch([insertItemQuery, updateOrderQuery])

    const revokedLinks = await revokeActivePaymentLinks(orderItemData.orderId)

    revalidatePath("/orders")
    revalidatePath(`/orders/${orderItemData.orderId}`)
    refresh()

    return {
      success: true,
      message: revokedLinks
        ? "item added. Existing payment links were revoked."
        : "item added.",
      revokedLinks,
    }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to add order item." }
  }
}

export const updateOrderItemQuantityFn = async (
  orderId: string,
  itemId: string,
  quantity: number
) => {
  try {
    if (!orderId || !itemId) {
      return { success: false, message: "Order item is required." }
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      return { success: false, message: "Quantity cannot be negative." }
    }

    const [lockedPayment] = await db
      .select({ id: paymentAttempt.id })
      .from(paymentAttempt)
      .where(
        and(
          eq(paymentAttempt.orderId, orderId),
          inArray(paymentAttempt.status, ["initiating", "pending", "paid"])
        )
      )
      .limit(1)
    if (lockedPayment) {
      return {
        success: false,
        message: "Order items cannot change while payment is pending or paid.",
      }
    }

    const updateItemQuery =
      quantity === 0
        ? db
            .delete(orderItem)
            .where(
              and(eq(orderItem.id, itemId), eq(orderItem.orderId, orderId))
            )
        : db
            .update(orderItem)
            .set({
              quantity,
              lineTotal: sql`ROUND(${quantity} * ${orderItem.unitPrice})`,
            })
            .where(
              and(eq(orderItem.id, itemId), eq(orderItem.orderId, orderId))
            )
    const updateOrderQuery = db
      .update(order)
      .set({
        amount: sql`(
          SELECT COALESCE(SUM(${orderItem.lineTotal}), 0)
          FROM ${orderItem}
          WHERE ${orderItem.orderId} = ${orderId}
        )`,
      })
      .where(eq(order.id, orderId))

    await db.batch([updateItemQuery, updateOrderQuery])

    const revokedLinks = await revokeActivePaymentLinks(orderId)

    revalidatePath("/orders")
    revalidatePath(`/orders/${orderId}`)
    refresh()

    return {
      success: true,
      quantity,
      deleted: quantity === 0,
      message: revokedLinks
        ? quantity === 0
          ? "item removed. Existing payment links were revoked."
          : "quantity updated. Existing payment links were revoked."
        : quantity === 0
          ? "item removed."
          : "quantity updated.",
      revokedLinks,
    }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to update quantity." }
  }
}

export const getCustomersNamesFn = async () => {
  const response = await db.query.customer.findMany({
    columns: {
      id: true,
      name: true,
    },
  })
  return response
}

export const getVehiclesNamesFn = async () => {
  const response = await db.query.vehicle.findMany({
    columns: {
      id: true,
      manufacturerId: true,
      seriesId: true,
    },
    with: {
      manufacturer: {
        columns: {
          name: true,
        },
      },
      series: {
        columns: {
          name: true,
        },
      },
    },
  })
  return response
}

export const deleteOrderFn = async (orderId: string) => {
  try {
    const [orderRecord] = await db
      .select({ isCompleted: order.isCompleted })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1)

    if (!orderRecord) {
      return { success: false, message: "Order not found." }
    }

    if (orderRecord.isCompleted) {
      return { success: false, message: "Completed orders cannot be deleted." }
    }

    const [paidAttempt] = await db
      .select({ id: paymentAttempt.id })
      .from(paymentAttempt)
      .where(
        and(
          eq(paymentAttempt.orderId, orderId),
          eq(paymentAttempt.status, "paid")
        )
      )
      .limit(1)

    if (paidAttempt) {
      return {
        success: false,
        message: "Orders with paid payments cannot be deleted.",
      }
    }

    await db.delete(order).where(eq(order.id, orderId))

    revalidatePath("/orders")
    refresh()

    return { success: true, message: "Order deleted" }
  } catch (error) {
    const e = error as Error
    return { success: false, message: e.message || "Failed to delete order" }
  }
}

export const reconcileOrderPaymentFn = async (orderId: string) => {
  try {
    if (!orderId) {
      return { success: false, message: "Order is required." }
    }

    const [orderRecord] = await db
      .select({ id: order.id })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1)

    if (!orderRecord) {
      return { success: false, message: "Order not found." }
    }

    const updated = await reconcileOrderPayments(orderId)

    revalidatePath("/orders")
    revalidatePath(`/orders/${orderId}`)
    refresh()

    return {
      success: true,
      message:
        updated > 0
          ? "Payment status updated."
          : "Payment status is up to date.",
      updated,
    }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to reconcile payment status." }
  }
}
