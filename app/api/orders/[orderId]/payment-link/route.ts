import { and, eq, gt, isNull } from "drizzle-orm"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { order, orderItem, paymentLink } from "@/lib/db/schema"
import {
  createPaymentToken,
  decryptPaymentToken,
  encryptPaymentToken,
  getAppUrl,
  getOrderPaymentStatus,
  hasActivePaymentLink,
  hashPaymentToken,
} from "@/lib/payments"

type RouteContext = { params: Promise<{ orderId: string }> }

export async function GET(request: Request, { params }: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { orderId } = await params
  const [paymentStatus, activeLink] = await Promise.all([
    getOrderPaymentStatus(orderId),
    hasActivePaymentLink(orderId),
  ])

  return NextResponse.json(
    { paymentStatus, activeLink },
    { headers: { "Cache-Control": "no-store, private" } }
  )
}

export async function POST(request: Request, { params }: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { orderId } = await params
  const [orderRecord] = await db
    .select({
      id: order.id,
      orderNumber: order.orderNumber,
      amount: order.amount,
      isCompleted: order.isCompleted,
    })
    .from(order)
    .where(eq(order.id, orderId))
    .limit(1)
  if (!orderRecord || orderRecord.isCompleted) {
    return NextResponse.json({ error: "Order is not payable" }, { status: 404 })
  }

  const items = await db
    .select({ lineTotal: orderItem.lineTotal })
    .from(orderItem)
    .where(eq(orderItem.orderId, orderId))
  const itemAmount = items.reduce(
    (total, item) => total + BigInt(item.lineTotal),
    BigInt(0)
  )
  if (
    items.length === 0 ||
    itemAmount <= BigInt(0) ||
    itemAmount !== BigInt(orderRecord.amount ?? "0")
  ) {
    return NextResponse.json(
      { error: "Order must have items and a matching positive total" },
      { status: 400 }
    )
  }

  let appUrl: string
  try {
    appUrl = getAppUrl()
  } catch {
    return NextResponse.json(
      { error: "APP_URL is not configured" },
      { status: 503 }
    )
  }

  const [activeLink] = await db
    .select({
      id: paymentLink.id,
      amount: paymentLink.amount,
      expiresAt: paymentLink.expiresAt,
      tokenCiphertext: paymentLink.tokenCiphertext,
    })
    .from(paymentLink)
    .where(
      and(
        eq(paymentLink.orderId, orderId),
        isNull(paymentLink.revokedAt),
        gt(paymentLink.expiresAt, new Date())
      )
    )
    .limit(1)

  if (
    activeLink?.tokenCiphertext &&
    activeLink.amount === itemAmount.toString()
  ) {
    try {
      const token = decryptPaymentToken(activeLink.tokenCiphertext)
      return NextResponse.json(
        {
          url: `${appUrl}/pay/${token}`,
          expiresAt: activeLink.expiresAt.toISOString(),
        },
        { headers: { "Cache-Control": "no-store" } }
      )
    } catch {
      // Rotate legacy or invalid records instead of returning them to a customer.
    }
  }

  const token = createPaymentToken()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const insertLink = db.insert(paymentLink).values({
    orderId,
    tokenHash: hashPaymentToken(token),
    tokenCiphertext: encryptPaymentToken(token),
    amount: itemAmount.toString(),
    createdByUserId: session.user.id,
    expiresAt,
  })
  const revokeLinks = db
    .update(paymentLink)
    .set({ revokedAt: new Date() })
    .where(and(eq(paymentLink.orderId, orderId), isNull(paymentLink.revokedAt)))

  await db.batch([revokeLinks, insertLink])

  return NextResponse.json(
    { url: `${appUrl}/pay/${token}`, expiresAt: expiresAt.toISOString() },
    { headers: { "Cache-Control": "no-store" } }
  )
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { orderId } = await params
  await db
    .update(paymentLink)
    .set({ revokedAt: new Date() })
    .where(and(eq(paymentLink.orderId, orderId), isNull(paymentLink.revokedAt)))

  return NextResponse.json(
    { success: true },
    { headers: { "Cache-Control": "no-store" } }
  )
}
