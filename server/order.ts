"use server"

import { db } from "@/lib/db"
import { InsertOrder, InsertOrderItem, order, orderItem } from "@/lib/db/schema"
import { and, eq, sql } from "drizzle-orm"

export const createOrderFn = async (orderData: InsertOrder) => {
  try {
    await db.insert(order).values(orderData)
    return { success: true, message: "created." }
  } catch (error) {
    console.error(error)
    return { success: false, message: "Failed to create order." }
  }
}

export const getOrdersFn = async () => {
  const response = await db.query.order.findMany({
    columns: {
      id: true,
      orderNumber: true,
      amount: true,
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
      status: {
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
      status: {
        columns: {
          name: true,
        },
      },
      orderItem: {
        columns: {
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
      amount: true,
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
      status: {
        columns: {
          name: true,
        },
      },
    },
  })
  return response
}

export const getProductsFn = async () => {
  return db.query.product.findMany({
    columns: {
      id: true,
      name: true,
      sku: true,
      price: true,
    },
    orderBy: (product, { asc }) => [asc(product.name)],
  })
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

    const lineTotal = (quantity * unitPrice).toFixed(2)

    const existingItem = await db.query.orderItem.findFirst({
      where: {
        orderId: orderItemData.orderId,
        productId: orderItemData.productId,
      },
    })

    if (existingItem) {
      const existingUnitPrice = Number(existingItem.unitPrice)

      await db
        .update(orderItem)
        .set({
          quantity: existingItem.quantity + quantity,
          lineTotal: (
            (existingItem.quantity + quantity) *
            existingUnitPrice
          ).toFixed(2),
        })
        .where(
          and(
            eq(orderItem.orderId, orderItemData.orderId),
            eq(orderItem.productId, orderItemData.productId)
          )
        )

      await db
        .update(order)
        .set({
          amount: sql`COALESCE(${order.amount}, 0) + ${(quantity * existingUnitPrice).toFixed(2)}::numeric`,
        })
        .where(eq(order.id, orderItemData.orderId))
    } else {
      await db.insert(orderItem).values({
        ...orderItemData,
        quantity,
        unitPrice: unitPrice.toFixed(2),
        lineTotal,
      })

      await db
        .update(order)
        .set({
          amount: sql`COALESCE(${order.amount}, 0) + ${lineTotal}::numeric`,
        })
        .where(eq(order.id, orderItemData.orderId))
    }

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

export const getStatusesNamesFn = async () => {
  const response = await db.query.status.findMany({
    columns: {
      id: true,
      name: true,
    },
  })
  return response
}
