import { Button } from "@/components/ui/button"
import { getOrderByIdFn } from "@/server/order"
import { format } from "date-fns"
import {
  Banknote,
  Calendar,
  FilePen,
  MoreHorizontalIcon,
  ReceiptText,
  User,
} from "lucide-react"
import Link from "next/link"
import { AddItemForm } from "../_components/forms/add-item-form"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DashboardBackBtn } from "@/components/dashboard-back-btn"
import { DataTable } from "./_components/data-table"
import { OrderStatusMenuItem } from "./_components/order-status-menu-item"
import { Badge } from "@/components/ui/badge"
import { getProductsFn } from "@/server/product"
import { formatRupiah } from "@/lib/utils"
import { OrderDeleteMenuItem } from "./_components/order-delete-menu-item"

type Params = Promise<{
  orderId: string
}>

export async function generateMetadata({ params }: { params: Params }) {
  const { orderId } = await params
  const order = await getOrderByIdFn(orderId)

  return {
    title: order?.orderNumber,
    description: `Order page for ${order?.orderNumber}`,
  }
}

export default async function Page({ params }: { params: Params }) {
  const { orderId } = await params
  const order = await getOrderByIdFn(orderId)
  const products = await getProductsFn()

  return (
    <div className="mt-6">
      <div className="w-full">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl/8 font-semibold">{order?.orderNumber}</h1>
          {order?.isCompleted ? (
            <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Completed
            </Badge>
          ) : (
            <Badge variant={"secondary"}>Uncompleted</Badge>
          )}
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
                {formatRupiah(order?.amount)}
              </span>
            </span>
          </div>

          <ButtonGroup>
            <ButtonGroup className="hidden sm:flex">
              <DashboardBackBtn />
            </ButtonGroup>
            <ButtonGroup>
              <AddItemForm
                orderStatus={order?.isCompleted}
                orderId={orderId}
                products={products}
              />
              <Button variant={"outline"} disabled={order?.isCompleted}>
                <FilePen />
                Edit Order
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="More Options"
                    >
                      <MoreHorizontalIcon />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-fit">
                  <DropdownMenuGroup>
                    <OrderStatusMenuItem
                      orderId={orderId}
                      isCompleted={order?.isCompleted ?? false}
                    />
                    <DropdownMenuItem>
                      <ReceiptText />
                      Print Invoice
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    {/* <DropdownMenuItem
                      onClick={() => {
                        if (order?.id) deleteOrderFn(order.id)
                      }}
                      variant="destructive"
                    >
                      <Trash2Icon />
                      Delete
                    </DropdownMenuItem> */}
                    <OrderDeleteMenuItem orderId={order?.id} />
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
          </ButtonGroup>
        </div>
      </div>
      <div className="mt-12 hidden">
        <h2 className="text-base/7 font-semibold">Summary</h2>
      </div>
      <div className="mt-12">
        <h2 className="text-base/7 font-semibold">Items</h2>
        <div className="mt-4">
          <DataTable
            key={order?.orderItem
              .map((item) => `${item.id}:${item.quantity}:${item.lineTotal}`)
              .join("|")}
            orderId={orderId}
            items={order?.orderItem ?? []}
            isCompleted={order?.isCompleted ?? false}
          />
        </div>
      </div>
    </div>
  )
}
