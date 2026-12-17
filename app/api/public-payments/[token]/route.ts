import { and, eq, inArray, lt } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import {
  customer,
  order,
  orderItem,
  paymentAttempt,
  product,
} from "@/lib/db/schema"
import {
  createSnapTransaction,
  getActivePaymentAttempt,
  getAppUrl,
  getMidtransTransactionStatus,
  getPaymentLinkDetails,
  mapMidtransStatus,
  parseRupiahAmount,
  setPaymentAttemptStatus,
} from "@/lib/payments"

type RouteContext = { params: Promise<{ token: string }> }

function response(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
      "Referrer-Policy": "no-referrer",
    },
  })
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { token } = await params
  let link = await getPaymentLinkDetails(token)
  if (!link) return response({ error: "Payment link is unavailable" }, 404)

  let activeAttempt = await getActivePaymentAttempt(link.orderId)
  const staleBefore = new Date(Date.now() - 20_000)
  if (
    activeAttempt?.status === "pending" &&
    activeAttempt.updatedAt < staleBefore
  ) {
    const [claimedAttempt] = await db
      .update(paymentAttempt)
      .set({ updatedAt: new Date() })
      .where(
        and(
          eq(paymentAttempt.id, activeAttempt.id),
          eq(paymentAttempt.status, "pending"),
          lt(paymentAttempt.updatedAt, staleBefore)
        )
      )
      .returning({ id: paymentAttempt.id })

    if (claimedAttempt) {
      try {
        const providerStatus = await getMidtransTransactionStatus(
          activeAttempt.providerOrderId
        )
        if (providerStatus) {
          const providerAmount = providerStatus.gross_amount
            ? parseRupiahAmount(providerStatus.gross_amount)
            : null
          if (
            providerStatus.order_id === activeAttempt.providerOrderId &&
            providerAmount === Number(activeAttempt.amount) &&
            (!providerStatus.currency || providerStatus.currency === "IDR")
          ) {
            const mappedStatus = mapMidtransStatus(providerStatus)
            if (mappedStatus) {
              await setPaymentAttemptStatus(
                activeAttempt.id,
                mappedStatus,
                providerStatus.transaction_id
              )
            }
          } else {
            console.error(
              "Midtrans status response did not match payment attempt"
            )
          }
        }
      } catch (error) {
        console.error("Midtrans status reconciliation failed", error)
      }

      link = (await getPaymentLinkDetails(token)) ?? link
      activeAttempt = await getActivePaymentAttempt(link.orderId)
    }
  }

  return response({
    status: link.paymentStatus,
    redirectUrl: activeAttempt?.redirectUrl ?? null,
    payable: !link.isCompleted && link.paymentStatus !== "paid",
  })
}

export async function POST(_request: Request, { params }: RouteContext) {
  const { token } = await params
  const link = await getPaymentLinkDetails(token)
  if (!link) return response({ error: "Payment link is unavailable" }, 404)
  if (
    link.isCompleted ||
    ["paid", "refunded", "chargeback"].includes(link.paymentStatus ?? "")
  ) {
    return response({ error: "This order has already been paid" }, 409)
  }

  const amount = parseRupiahAmount(link.linkAmount)
  const orderAmount = parseRupiahAmount(link.orderAmount ?? "")
  const itemAmount = link.items.reduce(
    (total, item) => total + BigInt(item.lineTotal),
    BigInt(0)
  )
  if (
    !amount ||
    amount !== orderAmount ||
    itemAmount !== BigInt(amount) ||
    link.items.length === 0
  ) {
    return response(
      { error: "The order total changed. Contact the business." },
      409
    )
  }

  const existingAttempt = await getActivePaymentAttempt(link.orderId)
  if (existingAttempt?.status === "pending" && existingAttempt.redirectUrl) {
    return response({ redirectUrl: existingAttempt.redirectUrl })
  }
  if (existingAttempt) {
    return response(
      { error: "Payment is being prepared. Try again shortly." },
      409
    )
  }

  const [customerRecord] = await db
    .select({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
    })
    .from(order)
    .innerJoin(customer, eq(order.customerId, customer.id))
    .where(eq(order.id, link.orderId))
    .limit(1)
  if (!customerRecord || !Number.isSafeInteger(amount)) {
    return response({ error: "Unable to start payment" }, 400)
  }

  const itemDetails = await db
    .select({
      id: product.sku,
      name: product.name,
      quantity: orderItem.quantity,
      unitPrice: orderItem.unitPrice,
    })
    .from(orderItem)
    .innerJoin(product, eq(orderItem.productId, product.id))
    .where(eq(orderItem.orderId, link.orderId))

  const providerOrderId = `${link.orderNumber}-${crypto.randomUUID()}`
  const [attempt] = await db
    .insert(paymentAttempt)
    .values({
      orderId: link.orderId,
      paymentLinkId: link.linkId,
      providerOrderId,
      amount: String(amount),
      status: "initiating",
    })
    .returning({ id: paymentAttempt.id })

  if (!attempt) return response({ error: "Unable to start payment" }, 500)

  try {
    const appUrl = getAppUrl()
    const snap = await createSnapTransaction({
      orderId: providerOrderId,
      amount,
      customer: customerRecord,
      items: itemDetails.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: Number(item.unitPrice),
      })),
      finishUrl: `${appUrl}/pay/${token}`,
    })

    await db
      .update(paymentAttempt)
      .set({
        status: "pending",
        snapToken: snap.token,
        redirectUrl: snap.redirectUrl,
        updatedAt: new Date(),
      })
      .where(eq(paymentAttempt.id, attempt.id))

    return response({ redirectUrl: snap.redirectUrl })
  } catch (error) {
    await db
      .update(paymentAttempt)
      .set({ status: "failed", updatedAt: new Date() })
      .where(
        and(
          eq(paymentAttempt.id, attempt.id),
          inArray(paymentAttempt.status, ["initiating", "pending"])
        )
      )
    console.error("Unable to create Midtrans checkout", error)
    return response(
      { error: "Unable to start payment. Please try again." },
      502
    )
  }
}
