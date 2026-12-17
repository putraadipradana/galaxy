import { getOrderByIdFn } from "@/server/order"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getOrderPaymentState } from "@/lib/payments"
import { InvoicePrintButton } from "../_components/invoice-print-button"
import { InvoicePrintHotkey } from "../_components/invoice-print-hotkey"

type Params = Promise<{ orderId: string }>

export default async function InvoicePage({ params }: { params: Params }) {
  const { orderId } = await params
  const order = await getOrderByIdFn(orderId)

  if (!order || !order.customer) notFound()
  const paymentState = await getOrderPaymentState(orderId, order.amount)
  const canPrintInvoice = order.orderItem.length > 0
  const canCreatePaymentQr =
    !order.isCompleted &&
    !paymentState.isPaid &&
    Number(order.amount) > 0 &&
    canPrintInvoice

  const invoice = {
    orderNumber: order.orderNumber,
    issueDate: format(new Date(order.createdAt), "d MMM, yyyy", { locale: id }),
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
        index === order.orderItem.length - 1 ? order.plateNumber : undefined,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal),
    })),
    total: Number(order.amount),
    isPaid: paymentState.isPaid,
    paymentDate: paymentState.paidAt
      ? format(paymentState.paidAt, "d MMM yyyy", { locale: id })
      : undefined,
  }

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-8">
      <InvoicePrintHotkey
        invoice={invoice}
        orderId={orderId}
        canCreatePaymentQr={canCreatePaymentQr}
        canPrint={canPrintInvoice}
      />
      <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between">
        <Link
          href={`/orders/${orderId}`}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium shadow-xs hover:bg-accent"
        >
          <ArrowLeft />
          Back to order
        </Link>
        <InvoicePrintButton
          invoice={invoice}
          orderId={orderId}
          canCreatePaymentQr={canCreatePaymentQr}
          autoDownload
          disabled={!canPrintInvoice}
        />
      </div>
    </main>
  )
}
