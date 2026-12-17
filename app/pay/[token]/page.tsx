import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PublicPaymentActions } from "@/components/public-payment-actions"
import { formatRupiah } from "@/lib/utils"
import { getPaymentLinkDetails } from "@/lib/payments"

export const metadata: Metadata = {
  title: "Order Payment",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

type PageProps = { params: Promise<{ token: string }> }

export default async function PaymentPage({ params }: PageProps) {
  const { token } = await params
  const payment = await getPaymentLinkDetails(token)
  if (!payment) notFound()

  const total = payment.items.reduce(
    (sum, item) => sum + Number(item.lineTotal),
    0
  )
  const changed = total !== Number(payment.linkAmount)

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <header className="mb-8 border-b pb-5">
          <p className="text-sm font-medium text-muted-foreground">Galaxy</p>
          <h1 className="mt-2 text-2xl font-semibold">Payment</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review the order and complete payment securely with Midtrans.
          </p>
        </header>

        <section className="border bg-background p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b pb-5">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Order
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                {payment.orderNumber}
              </h2>
            </div>
            <span className="max-w-40 text-right text-sm text-muted-foreground">
              {payment.plateNumber}
            </span>
          </div>

          <ul className="divide-y">
            {payment.items.map((item) => (
              <li
                key={item.id}
                className="flex justify-between gap-4 py-3 text-sm"
              >
                <span>
                  {item.name}{" "}
                  <span className="text-muted-foreground">
                    x {item.quantity}
                  </span>
                </span>
                <span className="shrink-0">{formatRupiah(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t py-4">
            <span className="font-medium">Total</span>
            <span className="text-xl font-semibold">
              {formatRupiah(payment.linkAmount)}
            </span>
          </div>

          {changed ? (
            <p className="border-l-4 border-destructive bg-destructive/5 px-4 py-3 text-sm">
              This order total has changed. Please contact the business for an
              updated payment link.
            </p>
          ) : (
            <PublicPaymentActions
              token={token}
              initialStatus={payment.paymentStatus}
              isCompleted={payment.isCompleted}
            />
          )}
        </section>
        <p className="mt-5 text-center text-xs text-muted-foreground">
          Payment is confirmed after Midtrans verifies the transaction.
        </p>
      </div>
    </main>
  )
}
