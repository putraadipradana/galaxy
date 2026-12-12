import { Metadata } from "next"
import { DataTable } from "./_components/data-table"
import {
  getCustomersNamesFn,
  getOrdersFn,
  getStatusesNamesFn,
  getVehiclesNamesFn,
} from "@/server/order"
import { CreateOrderForm } from "./_components/forms/create-order-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Orders page",
}

export default async function Page() {
  const orders = await getOrdersFn()
  const customers = await getCustomersNamesFn()
  const statuses = await getStatusesNamesFn()
  const vehicles = await getVehiclesNamesFn()

  return (
    <div className="mt-6">
      <div className="space-y-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Orders<span className="text-[#00C8B3]">.</span>
          </h1>
          <CreateOrderForm
            customers={customers}
            statuses={statuses}
            vehicles={vehicles}
          />
        </div>
        <div>
          <DataTable orders={orders} />
        </div>
      </div>
    </div>
  )
}
