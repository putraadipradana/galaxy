import { Button } from "@/components/ui/button"
import { getOrderByIdFn, getProductsFn } from "@/server/order"
import { format } from "date-fns"
import { Banknote, Calendar, PackagePen, ReceiptText, User } from "lucide-react"
import Link from "next/link"
import { AddItemForm } from "../_components/forms/add-item-form"

type Params = Promise<{
  orderId: string
}>

export default async function Page({ params }: { params: Params }) {
  const { orderId } = await params
  const order = await getOrderByIdFn(orderId)
  const products = await getProductsFn()

  console.log(order?.orderItem)

  return (
    <div className="mt-6">
      <div className="w-full">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl/8 font-semibold">{order?.orderNumber}</h1>
          <span className="inline-flex items-center gap-x-1.5 rounded-md bg-lime-400/20 px-1.5 py-0.5 text-sm/5 font-medium text-lime-700 capitalize group-data-hover:bg-lime-400/30 sm:text-xs/5 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15 forced-colors:outline">
            {order?.status?.name}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-x-10 gap-y-4 pt-5 pb-3">
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-muted p-1.5">
                <Calendar className="size-4" strokeWidth="2" />
              </div>
              <span className="text-sm/6 text-muted-foreground">
                {order?.createdAt &&
                  format(new Date(order.createdAt), "dd MMM, yyyy")}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-muted p-1.5">
                <User className="size-4" strokeWidth="2" />
              </div>
              <span className="relative text-sm/6 text-muted-foreground hover:text-foreground">
                <Link
                  href={`/customers/${order?.customer?.id}`}
                  className="absolute inset-0"
                />
                {order?.customer?.name}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-muted p-1.5">
                <Banknote className="size-4" strokeWidth="2" />
              </div>
              <span className="text-sm/6 text-muted-foreground">
                {order?.amount}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AddItemForm orderId={orderId} products={products} />
            <Button variant={"outline"}>
              <PackagePen />
              Edit Order
            </Button>
            <Button variant={"outline"}>
              <ReceiptText />
              Print Invoice
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-12 hidden">
        <h2 className="text-base/7 font-semibold">Summary</h2>
      </div>

      {/* <div className="mt-12">
        <h2 className="text-base/7 font-semibold">Payment method</h2>
        <Separator className="mt-4" />
        <dl className="grid grid-cols-1 text-base/6 sm:grid-cols-[min(50%,--spacing(80))_auto] sm:text-sm/6">
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Transaction ID
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            ch_2HLf8DfYJ0Db7asfCC5T546TY
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Card number
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            1254
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Card type
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            American Express
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Card expiry
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            01 / 2025
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Owner
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            Leslie Alexander
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Email address
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            leslie.alexander@example.com
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Address
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            123 Main St. Toronto, ON
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            Country
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            <span className="inline-flex gap-3">Canada</span>
          </dd>
          <dt className="col-start-1 border-t border-zinc-950/5 pt-3 text-zinc-500 first:border-none sm:border-t sm:border-zinc-950/5 sm:py-3 dark:border-white/5 dark:text-zinc-400 sm:dark:border-white/5">
            CVC
          </dt>
          <dd className="pt-1 pb-3 text-zinc-950 sm:border-t sm:border-zinc-950/5 sm:py-3 sm:nth-2:border-none dark:text-white dark:sm:border-white/5">
            <span className="inline-flex items-center gap-x-1.5 rounded-md bg-lime-400/20 px-1.5 py-0.5 text-sm/5 font-medium text-lime-700 group-data-hover:bg-lime-400/30 sm:text-xs/5 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15 forced-colors:outline">
              Passed successfully
            </span>
          </dd>
        </dl>
      </div> */}

      <div>
        <ul>
          {order?.orderItem.map((item) => (
            <li key={item.product?.sku}>{item.product?.name}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
