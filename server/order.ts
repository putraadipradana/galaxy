"use server"

import { db } from "@/lib/db"
import { InsertOrder, order } from "@/lib/db/schema"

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
    },
  })
  return order
}

export const getOrdersByCustomerFn = async (id: string) => {
  const response = await db.query.order.findMany({
    where: {
      customer: {
        id
      }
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