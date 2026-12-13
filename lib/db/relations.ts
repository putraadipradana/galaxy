import { defineRelations } from "drizzle-orm"
import * as schema from "./schema"

export const relations = defineRelations(schema, (r) => ({
  user: {
    session: r.many.session(),
    account: r.many.session(),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
  customer: {
    order: r.many.order(),
  },
  product: {
    orderItem: r.many.orderItem(),
  },
  orderItem: {
    order: r.one.order({
      from: r.orderItem.orderId,
      to: r.order.id,
    }),
    product: r.one.product({
      from: r.orderItem.productId,
      to: r.product.id,
    }),
  },
  order: {
    customer: r.one.customer({
      from: r.order.customerId,
      to: r.customer.id,
    }),
    orderItem: r.many.orderItem(),
    vehicle: r.one.vehicle({
      from: r.order.vehicleId,
      to: r.vehicle.id,
    }),
    status: r.one.status({
      from: r.order.statusId,
      to: r.status.id,
    }),
  },
  vehicle: {
    manufacturer: r.one.manufacturer({
      from: r.vehicle.manufacturerId,
      to: r.manufacturer.id,
    }),
    series: r.one.series({
      from: r.vehicle.seriesId,
      to: r.series.id,
    }),
  },
  manufacturer: {
    vehicle: r.many.vehicle(),
  },
  series: {
    vehicle: r.many.vehicle(),
  },
}))
