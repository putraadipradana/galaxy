"use server"

import { db } from "@/lib/db"

export const getProductsFn = async () => {
  return db.query.product.findMany({
    columns: {
      id: true,
      name: true,
      sku: true,
      price: true,
      createdAt: true,
    },
    orderBy: (product, { asc }) => [asc(product.name)],
  })
}
