"use server"

import { db } from "@/lib/db"
import { InsertOrder, InsertOrderItem, order, orderItem } from "@/lib/db/schema"
import { and, eq, like } from "drizzle-orm"
import { revalidatePath } from "next/cache"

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

    await db.update(order).set({ isCompleted }).where(eq(order.id, orderId))

    revalidatePath("/orders")
    revalidatePath(`/orders/${orderId}`)

    return {
      success: true,
      message: isCompleted ? "marked as completed." : "marked as uncompleted.",
    }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to update order status." }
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

    const lineTotal = String(Math.round(quantity * unitPrice))

    const existingItem = await db.query.orderItem.findFirst({
      where: {
        orderId: orderItemData.orderId,
        productId: orderItemData.productId,
      },
    })

    if (existingItem) {
      const existingUnitPrice = Number(existingItem.unitPrice)
      const updatedQuantity = existingItem.quantity + quantity

      await db
        .update(orderItem)
        .set({
          quantity: updatedQuantity,
          lineTotal: String(Math.round(updatedQuantity * existingUnitPrice)),
        })
        .where(
          and(
            eq(orderItem.orderId, orderItemData.orderId),
            eq(orderItem.productId, orderItemData.productId)
          )
        )
    } else {
      await db.insert(orderItem).values({
        ...orderItemData,
        quantity,
        unitPrice: String(Math.round(unitPrice)),
        lineTotal,
      })
    }

    const items = await db.query.orderItem.findMany({
      where: { orderId: orderItemData.orderId },
      columns: { lineTotal: true },
    })
    const total = items.reduce((sum, item) => sum + Number(item.lineTotal), 0)

    await db
      .update(order)
      .set({ amount: String(Math.round(total)) })
      .where(eq(order.id, orderItemData.orderId))

    return { success: true, message: "item added." }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to add order item." }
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
    await db.delete(order).where(eq(order.id, orderId))

    return { success: true, message: "Order deleted" }
  } catch (error) {
    const e = error as Error
    return { success: false, message: e.message || "Failed to delete order" }
  }
}
