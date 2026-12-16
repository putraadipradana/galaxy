import { getCustomerByIdFn } from "@/server/customer"
import { Mail, MapPin, Phone } from "lucide-react"
import { EditCustomerForm } from "../_components/forms/edit-customer-form"
import { getOrdersFn } from "@/server/order"
import { DataTable } from "../../orders/_components/data-table"

type Params = Promise<{
  customerId: string
}>

export async function generateMetadata({ params }: { params: Params }) {
  const { customerId } = await params
  const customer = await getCustomerByIdFn(customerId)

  return {
    title: customer.data?.name,
    description: `Customer page for ${customer.data?.name}`,
  }
}

export default async function Page({ params }: { params: Params }) {
  const { customerId } = await params
  const customer = await getCustomerByIdFn(customerId)
  const orders = await getOrdersFn()
  const recentOrders = orders.filter(
    (order) =>
      customer.data?.name && order.customer?.name === customer.data.name
  )

  return (
    <div className="mt-6">
      <div className="w-full">
        <h1 className="text-2xl/8 font-semibold">{customer.data?.name}</h1>

        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-x-10 gap-y-4 pt-5 pb-3">
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-muted p-1.5">
                <Mail className="size-4" strokeWidth="2" />
              </div>
              <span className="text-sm/6 text-muted-foreground">
                {customer.data?.email}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-muted p-1.5">
                <Phone className="size-4" strokeWidth="2" />
              </div>
              <span className="text-sm/6 text-muted-foreground">
                {customer.data?.phone}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-muted p-1.5">
                <MapPin className="size-4" strokeWidth="2" />
              </div>
              <span className="text-sm/6 text-muted-foreground">
                {customer.data?.address}
              </span>
            </span>
          </div>
          {customer.data && <EditCustomerForm customer={customer.data} />}
        </div>
        <div className="mt-12">
          <h2 className="text-base/7 font-semibold">Recent Orders</h2>
          <div className="mt-4">
            <DataTable orders={recentOrders} />
          </div>
        </div>
      </div>
    </div>
  )
}
