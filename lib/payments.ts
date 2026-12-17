import "server-only"

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto"
import { and, desc, eq, gt, inArray, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  customer,
  order,
  orderItem,
  notification,
  paymentAttempt,
  paymentLink,
  product,
} from "@/lib/db/schema"
import {
  computePaymentState,
  type OrderPaymentState,
  type PaymentAttemptLike,
} from "@/lib/payment-state"

const activeAttemptStatuses = ["initiating", "pending"]

export function createPaymentToken() {
  return randomBytes(32).toString("base64url")
}

export function hashPaymentToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

function getPaymentTokenKey() {
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured")
  return createHash("sha256").update(secret).digest()
}

export function encryptPaymentToken(token: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", getPaymentTokenKey(), iv)
  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()
  return `${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`
}

export function decryptPaymentToken(ciphertext: string) {
  const [ivValue, tagValue, encryptedValue, ...extra] = ciphertext.split(":")
  if (!ivValue || !tagValue || !encryptedValue || extra.length) {
    throw new Error("Invalid encrypted payment token")
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getPaymentTokenKey(),
    Buffer.from(ivValue, "base64")
  )
  decipher.setAuthTag(Buffer.from(tagValue, "base64"))
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64")),
    decipher.final(),
  ]).toString("utf8")
}

export async function getPaymentLinkDetails(token: string) {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null

  const [record] = await db
    .select({
      linkId: paymentLink.id,
      linkAmount: paymentLink.amount,
      expiresAt: paymentLink.expiresAt,
      revokedAt: paymentLink.revokedAt,
      orderId: order.id,
      orderNumber: order.orderNumber,
      orderAmount: order.amount,
      isCompleted: order.isCompleted,
      plateNumber: order.plateNumber,
    })
    .from(paymentLink)
    .innerJoin(order, eq(paymentLink.orderId, order.id))
    .where(
      and(
        eq(paymentLink.tokenHash, hashPaymentToken(token)),
        gt(paymentLink.expiresAt, new Date())
      )
    )
    .limit(1)

  if (!record) return null

  const items = await db
    .select({
      id: orderItem.id,
      name: product.name,
      sku: product.sku,
      quantity: orderItem.quantity,
      unitPrice: orderItem.unitPrice,
      lineTotal: orderItem.lineTotal,
    })
    .from(orderItem)
    .innerJoin(product, eq(orderItem.productId, product.id))
    .where(eq(orderItem.orderId, record.orderId))

  const [latestAttempt] = await db
    .select({ status: paymentAttempt.status })
    .from(paymentAttempt)
    .where(eq(paymentAttempt.orderId, record.orderId))
    .orderBy(desc(paymentAttempt.createdAt))
    .limit(1)

  const paymentStatus = latestAttempt?.status ?? null
  if (record.revokedAt && paymentStatus !== "paid") return null

  return {
    ...record,
    items,
    paymentStatus,
  }
}

export async function getOrderPaymentStatus(orderId: string) {
  const [attempt] = await db
    .select({ status: paymentAttempt.status })
    .from(paymentAttempt)
    .where(eq(paymentAttempt.orderId, orderId))
    .orderBy(desc(paymentAttempt.createdAt))
    .limit(1)

  return attempt?.status ?? null
}

export async function getOrderPaymentState(
  orderId: string,
  orderAmount: string | number | null
): Promise<OrderPaymentState> {
  const attempts = await db
    .select({
      status: paymentAttempt.status,
      amount: paymentAttempt.amount,
      createdAt: paymentAttempt.createdAt,
      updatedAt: paymentAttempt.updatedAt,
    })
    .from(paymentAttempt)
    .where(eq(paymentAttempt.orderId, orderId))
    .orderBy(desc(paymentAttempt.createdAt))

  return computePaymentState(attempts, orderAmount)
}

export async function getOrdersPaymentStates(
  orders: { id: string; amount: string | number | null }[]
): Promise<Map<string, OrderPaymentState>> {
  const states = new Map<string, OrderPaymentState>()
  if (orders.length === 0) return states

  const rows = await db
    .select({
      orderId: paymentAttempt.orderId,
      status: paymentAttempt.status,
      amount: paymentAttempt.amount,
      createdAt: paymentAttempt.createdAt,
      updatedAt: paymentAttempt.updatedAt,
    })
    .from(paymentAttempt)
    .where(
      inArray(
        paymentAttempt.orderId,
        orders.map((order) => order.id)
      )
    )

  const attemptsByOrder = new Map<string, PaymentAttemptLike[]>()
  for (const row of rows) {
    const list = attemptsByOrder.get(row.orderId) ?? []
    list.push(row)
    attemptsByOrder.set(row.orderId, list)
  }

  for (const order of orders) {
    states.set(
      order.id,
      computePaymentState(attemptsByOrder.get(order.id) ?? [], order.amount)
    )
  }

  return states
}

export async function revokeActivePaymentLinks(orderId: string) {
  const revoked = await db
    .update(paymentLink)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(paymentLink.orderId, orderId),
        isNull(paymentLink.revokedAt),
        gt(paymentLink.expiresAt, new Date())
      )
    )
    .returning({ id: paymentLink.id })

  return revoked.length > 0
}

export async function reconcileOrderPayments(orderId: string) {
  const attempts = await db
    .select({
      id: paymentAttempt.id,
      providerOrderId: paymentAttempt.providerOrderId,
      amount: paymentAttempt.amount,
    })
    .from(paymentAttempt)
    .where(
      and(
        eq(paymentAttempt.orderId, orderId),
        inArray(paymentAttempt.status, ["initiating", "pending"])
      )
    )

  let updated = 0

  for (const attempt of attempts) {
    try {
      const providerStatus = await getMidtransTransactionStatus(
        attempt.providerOrderId
      )
      if (!providerStatus) continue
      if (providerStatus.order_id !== attempt.providerOrderId) continue

      const providerAmount = providerStatus.gross_amount
        ? parseRupiahAmount(providerStatus.gross_amount)
        : null
      if (providerAmount !== Number(attempt.amount)) continue
      if (providerStatus.currency && providerStatus.currency !== "IDR") continue

      const mappedStatus = mapMidtransStatus(providerStatus)
      if (!mappedStatus) continue

      await setPaymentAttemptStatus(
        attempt.id,
        mappedStatus,
        providerStatus.transaction_id
      )
      updated++
    } catch (error) {
      console.error(
        "Payment reconciliation failed for attempt",
        attempt.id,
        error
      )
    }
  }

  return updated
}

export async function getOrderPaymentDetails(orderId: string) {
  const [attempt] = await db
    .select({
      status: paymentAttempt.status,
      updatedAt: paymentAttempt.updatedAt,
    })
    .from(paymentAttempt)
    .where(eq(paymentAttempt.orderId, orderId))
    .orderBy(desc(paymentAttempt.createdAt))
    .limit(1)

  return {
    status: attempt?.status ?? null,
    paidAt: attempt?.status === "paid" ? attempt.updatedAt : null,
  }
}

export async function hasActivePaymentLink(orderId: string) {
  const [link] = await db
    .select({ id: paymentLink.id })
    .from(paymentLink)
    .where(
      and(
        eq(paymentLink.orderId, orderId),
        isNull(paymentLink.revokedAt),
        gt(paymentLink.expiresAt, new Date())
      )
    )
    .limit(1)

  return Boolean(link)
}

export async function getActivePaymentAttempt(orderId: string) {
  const [attempt] = await db
    .select()
    .from(paymentAttempt)
    .where(
      and(
        eq(paymentAttempt.orderId, orderId),
        inArray(paymentAttempt.status, activeAttemptStatuses)
      )
    )
    .limit(1)

  return attempt ?? null
}

export function getAppUrl() {
  const value = process.env.APP_URL || process.env.BETTER_AUTH_URL
  if (!value) throw new Error("APP_URL is not configured")

  const url = new URL(value)
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error("APP_URL must use HTTPS in production")
  }

  return url.origin
}

type SnapItem = {
  id: string
  price: number
  quantity: number
  name: string
}

export async function createSnapTransaction(input: {
  orderId: string
  amount: number
  customer: { name: string; email: string; phone: string }
  items: SnapItem[]
  finishUrl: string
}) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY
  if (!serverKey) throw new Error("Midtrans is not configured")

  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true"
  const baseUrl = isProduction
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com"
  const response = await fetch(`${baseUrl}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderId,
        gross_amount: input.amount,
      },
      item_details: input.items.map((item) => ({
        id: item.id,
        price: item.price,
        quantity: item.quantity,
        name: item.name.slice(0, 50),
      })),
      customer_details: input.customer,
      callbacks: { finish: input.finishUrl },
    }),
    cache: "no-store",
  })

  if (!response.ok) {
    console.error("Midtrans Snap request failed", response.status)
    throw new Error("Could not start payment with Midtrans")
  }

  const result = (await response.json()) as {
    token?: string
    redirect_url?: string
  }
  if (!result.token || !result.redirect_url) {
    throw new Error("Midtrans returned an incomplete checkout response")
  }

  return { token: result.token, redirectUrl: result.redirect_url }
}

export async function getMidtransTransactionStatus(providerOrderId: string) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY
  if (!serverKey) throw new Error("Midtrans is not configured")

  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true"
  const baseUrl = isProduction
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com"
  const response = await fetch(
    `${baseUrl}/v2/${encodeURIComponent(providerOrderId)}/status`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  )

  if (response.status === 404) return null
  if (!response.ok) {
    console.error("Midtrans status lookup failed", response.status)
    return null
  }

  return (await response.json()) as MidtransNotification
}

type MidtransNotification = {
  order_id?: string
  status_code?: string
  gross_amount?: string
  signature_key?: string
  transaction_id?: string
  transaction_status?: string
  fraud_status?: string
  currency?: string
}

export function verifyMidtransNotification(notification: MidtransNotification) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY
  if (
    !serverKey ||
    !notification.order_id ||
    !notification.status_code ||
    !notification.gross_amount ||
    !notification.signature_key
  ) {
    return false
  }

  const expected = createHash("sha512")
    .update(
      `${notification.order_id}${notification.status_code}${notification.gross_amount}${serverKey}`
    )
    .digest()

  let actual: Buffer
  try {
    actual = Buffer.from(notification.signature_key, "hex")
  } catch {
    return false
  }

  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export function parseRupiahAmount(value: string) {
  if (!/^\d+(?:\.00?)?$/.test(value)) return null
  const amount = Number(value)
  return Number.isSafeInteger(amount) ? amount : null
}

export function mapMidtransStatus(notification: MidtransNotification) {
  const status = notification.transaction_status
  const fraudStatus = notification.fraud_status

  if (
    (status === "settlement" || status === "capture") &&
    fraudStatus === "deny"
  ) {
    return "failed"
  }
  if (
    (status === "settlement" || status === "capture") &&
    notification.status_code === "200" &&
    (!fraudStatus || fraudStatus === "accept")
  ) {
    return "paid"
  }
  if (status === "refund" || status === "partial_refund") return "refunded"
  if (status === "chargeback" || status === "partial_chargeback") {
    return "chargeback"
  }
  if (["deny", "cancel", "expire", "failure"].includes(status ?? "")) {
    return "failed"
  }
  if (status === "pending") return "pending"
  return null
}

export async function setPaymentAttemptStatus(
  attemptId: string,
  status: string,
  transactionId?: string
) {
  const [attempt] = await db
    .select({
      status: paymentAttempt.status,
      orderId: paymentAttempt.orderId,
      orderNumber: order.orderNumber,
      recipientId: paymentLink.createdByUserId,
    })
    .from(paymentAttempt)
    .innerJoin(order, eq(paymentAttempt.orderId, order.id))
    .leftJoin(paymentLink, eq(paymentAttempt.paymentLinkId, paymentLink.id))
    .where(eq(paymentAttempt.id, attemptId))
    .limit(1)

  if (!attempt) return

  const allowedStatuses =
    status === "pending" || status === "failed"
      ? ["initiating", "pending"]
      : status === "refunded" || status === "chargeback"
        ? ["initiating", "pending", "failed", "paid", "refunded", "chargeback"]
        : ["initiating", "pending", "failed", "paid"]

  if (attempt.status !== status && allowedStatuses.includes(attempt.status)) {
    await db
      .update(paymentAttempt)
      .set({
        status,
        ...(transactionId ? { providerTransactionId: transactionId } : {}),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(paymentAttempt.id, attemptId),
          eq(paymentAttempt.status, attempt.status),
          inArray(paymentAttempt.status, allowedStatuses)
        )
      )
  }

  if (status === "paid" && attempt.recipientId) {
    const [currentAttempt] = await db
      .select({ status: paymentAttempt.status })
      .from(paymentAttempt)
      .where(eq(paymentAttempt.id, attemptId))
      .limit(1)

    if (currentAttempt?.status === "paid") {
      await db
        .insert(notification)
        .values({
          userId: attempt.recipientId,
          orderId: attempt.orderId,
          paymentAttemptId: attemptId,
          type: "order_paid",
          title: "Order payment received",
          message: `Order ${attempt.orderNumber} has been paid successfully.`,
          href: `/orders/${attempt.orderId}`,
        })
        .onConflictDoNothing()
    }
  }
}

export { activeAttemptStatuses, customer, paymentAttempt, paymentLink }
