import { Metadata } from "next"
import { DataTable } from "./_components/data-table"
import { getOrdersPaymentStates } from "@/lib/payments"
import {
  getCustomersNamesFn,
  getOrdersFn,
  getVehiclesNamesFn,
} from "@/server/order"
import { CreateOrderForm } from "./_components/forms/create-order-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Orders page",
}

export const dynamic = "force-dynamic"

export default async function Page() {
  const orders = await getOrdersFn()
  const paymentStates = await getOrdersPaymentStates(orders)
  const rows = orders.map((order) => ({
    ...order,
    paymentState: paymentStates.get(order.id) ?? null,
  }))
  const customers = await getCustomersNamesFn()
  const vehicles = await getVehiclesNamesFn()

  return (
    <div className="mt-6">
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Orders<span className="text-[#00C8B3]">.</span>
          </h1>
          <CreateOrderForm customers={customers} vehicles={vehicles} />
        </div>
        <div>
          <DataTable orders={rows} />
        </div>
      </div>
    </div>
  )
}
