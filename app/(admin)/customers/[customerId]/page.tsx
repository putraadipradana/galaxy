import { getCustomerByIdFn } from "@/server/customer"
import { Mail, MapPin, Phone } from "lucide-react"
import { RecentOrderTable } from "./_components/recent-order-table"
import { EditCustomerForm } from "../_components/forms/edit-customer-form"
import { getOrdersByCustomerFn } from "@/server/order"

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
  const recentOrders = await getOrdersByCustomerFn(customerId)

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
        {/* <div className="mt-8 grid gap-8 sm:grid-cols-3">
          <div>
            <Separator className="w-full" />
            <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">
              Total revenue
            </div>
            <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
              Rp102.552
            </div>
            <div className="mt-3 text-sm/6 sm:text-xs/6">
              <span className="inline-flex items-center gap-x-1.5 rounded-md bg-lime-400/20 px-1.5 py-0.5 text-sm/5 font-medium text-lime-700 group-data-hover:bg-lime-400/30 sm:text-xs/5 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15 forced-colors:outline">
                +3.2%
              </span>
              <span className="ml-2 text-muted-foreground">from last week</span>
            </div>
          </div>
          <div>
            <Separator className="w-full" />
            <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">
              Total revenue
            </div>
            <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
              Rp102.552
            </div>
            <div className="mt-3 text-sm/6 sm:text-xs/6">
              <span className="inline-flex items-center gap-x-1.5 rounded-md bg-lime-400/20 px-1.5 py-0.5 text-sm/5 font-medium text-lime-700 group-data-hover:bg-lime-400/30 sm:text-xs/5 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15 forced-colors:outline">
                +3.2%
              </span>
              <span className="ml-2 text-muted-foreground">from last week</span>
            </div>
          </div>
          <div>
            <Separator className="w-full" />
            <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">
              Total revenue
            </div>
            <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
              Rp102.552
            </div>
            <div className="mt-3 text-sm/6 sm:text-xs/6">
              <span className="inline-flex items-center gap-x-1.5 rounded-md bg-pink-400/15 px-1.5 py-0.5 text-sm/5 font-medium text-pink-700 group-data-hover:bg-pink-400/25 sm:text-xs/5 dark:bg-pink-400/10 dark:text-pink-400 dark:group-data-hover:bg-pink-400/20 forced-colors:outline">
                -2%
              </span>
              <span className="ml-2 text-muted-foreground">from last week</span>
            </div>
          </div>
        </div> */}
        <div className="mt-12">
          <h2 className="text-base/7 font-semibold">Recent Orders</h2>
          <div className="mt-4">
            <RecentOrderTable recentOrders={recentOrders} />
          </div>
        </div>
      </div>
    </div>
  )
}
