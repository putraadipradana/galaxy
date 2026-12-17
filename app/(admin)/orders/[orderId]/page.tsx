import { Button } from "@/components/ui/button"
import {
  getOrderByIdFn,
  getCustomersNamesFn,
  getVehiclesNamesFn,
} from "@/server/order"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { Banknote, Calendar, MoreHorizontalIcon, User } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AddItemForm } from "../_components/forms/add-item-form"
import { EditOrderForm } from "../_components/forms/edit-order-form"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DashboardBackBtn } from "@/components/dashboard-back-btn"
import { DataTable } from "./_components/data-table"
import { OrderStatusMenuItem } from "./_components/order-status-menu-item"
import { OrderCompleteHotkey } from "./_components/order-complete-hotkey"
import { InvoicePrintHotkey } from "./_components/invoice-print-hotkey"
import { getProductsFn } from "@/server/product"
import { formatRupiah } from "@/lib/utils"
import { OrderDeleteMenuItem } from "./_components/order-delete-menu-item"
import { getOrderPaymentState } from "@/lib/payments"
import { OrderPaymentState } from "@/lib/payment-state"
import { InvoicePrintButton } from "./_components/invoice-print-button"
import { Metadata } from "next"
import { Badge } from "@/components/ui/badge"

type Props = {
  params: Promise<{ orderId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderId } = await params
  const order = await getOrderByIdFn(orderId)

  if (!order) {
    return {
      title: "Order not found",
      description: "The order you're looking for doesn't exist.",
    }
  }

  return {
    title: order.orderNumber,
    description: `Order page for ${order.orderNumber}`,
  }
}

function getOrderBadge(
  isCompleted: boolean,
  payment: OrderPaymentState | null
): {
  label: string
  className: string
} {
  if (isCompleted) {
    return {
      label: "Completed",
      className:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    }
  }

  if (payment?.isPaid) {
    return {
      label: "Paid – awaiting completion",
      className: "text-muted-foreground bg-muted",
    }
  }

  if (payment?.isActive) {
    return {
      label: "Payment pending",
      className:
        "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    }
  }

  if (payment?.isRefundedOrChargeback) {
    return {
      label: "Refunded/Disputed",
      className: "bg-destructive/10 text-destructive",
    }
  }

  return { label: "Open", className: "" }
}

export default async function Page({ params }: Props) {
  const { orderId } = await params
  const order = await getOrderByIdFn(orderId)

  if (!order) {
    notFound()
  }

  const products = await getProductsFn()
  const customers = await getCustomersNamesFn()
  const vehicles = await getVehiclesNamesFn()
  const paymentState = order
    ? await getOrderPaymentState(orderId, order.amount)
    : null
  const invoice = order?.customer
    ? {
        orderNumber: order.orderNumber,
        issueDate: format(new Date(order.createdAt), "d MMM, yyyy", {
          locale: id,
        }),
        customer: {
          name: order.customer.name,
          address: order.customer.address,
          phone: order.customer.phone,
        },
        plateNumber: order.plateNumber,
        items: order.orderItem.map((item, index) => ({
          id: item.id,
          name: item.product?.name ?? "Order item",
          detail:
            index === order.orderItem.length - 1
              ? order.plateNumber
              : undefined,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          lineTotal: Number(item.lineTotal),
        })),
        total: Number(order.amount),
        isPaid: paymentState?.isPaid ?? false,
        paymentDate: paymentState?.paidAt
          ? format(paymentState.paidAt, "d MMM yyyy", { locale: id })
          : undefined,
      }
    : null

  const badge = getOrderBadge(order.isCompleted, paymentState)
  const canComplete = !order.isCompleted && !!paymentState?.isPaid
  const canPrintInvoice = order.orderItem.length > 0
  const canCreatePaymentQr =
    !order.isCompleted &&
    !paymentState?.isPaid &&
    Number(order.amount) > 0 &&
    canPrintInvoice

  return (
    <div className="mt-6">
      <OrderCompleteHotkey
        orderId={orderId}
        canComplete={canComplete}
        isCompleted={order.isCompleted}
      />
      {invoice && (
        <InvoicePrintHotkey
          invoice={invoice}
          orderId={orderId}
          canCreatePaymentQr={canCreatePaymentQr}
          canPrint={canPrintInvoice}
        />
      )}
      <div className="w-full">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl/8 font-semibold">{order?.orderNumber}</h1>
            <Badge className={badge.className}>{badge.label}</Badge>
          </div>

          <ButtonGroup>
            <ButtonGroup className="hidden sm:flex">
              <DashboardBackBtn />
            </ButtonGroup>
            <ButtonGroup>
              {!order?.isCompleted &&
                !paymentState?.isPaid &&
                !paymentState?.isActive && (
                  <AddItemForm orderId={orderId} products={products} />
                )}
              {order &&
                !order.isCompleted &&
                !paymentState?.isPaid &&
                !paymentState?.isActive && (
                  <EditOrderForm
                    order={order}
                    customers={customers}
                    vehicles={vehicles}
                  />
                )}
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
                      canComplete={
                        !order?.isCompleted && !!paymentState?.isPaid
                      }
                      canRefresh={!!paymentState?.isActive}
                    />
                    {invoice && (
                      <InvoicePrintButton
                        invoice={invoice}
                        orderId={orderId}
                        canCreatePaymentQr={canCreatePaymentQr}
                        disabled={!canPrintInvoice}
                        asMenuItem
                      />
                    )}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <OrderDeleteMenuItem orderId={order?.id} />
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
          </ButtonGroup>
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
