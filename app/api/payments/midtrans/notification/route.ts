import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { paymentAttempt } from "@/lib/db/schema"
import {
  mapMidtransStatus,
  parseRupiahAmount,
  setPaymentAttemptStatus,
  verifyMidtransNotification,
} from "@/lib/payments"

export async function POST(request: Request) {
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid notification" }, { status: 400 })
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Invalid notification" }, { status: 400 })
  }

  const notification = payload as Parameters<
    typeof verifyMidtransNotification
  >[0] & { currency?: string }
  if (
    typeof notification.order_id !== "string" ||
    typeof notification.status_code !== "string" ||
    typeof notification.gross_amount !== "string" ||
    typeof notification.signature_key !== "string"
  ) {
    return NextResponse.json({ error: "Invalid notification" }, { status: 400 })
  }

  if (!verifyMidtransNotification(notification)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 })
  }
  if (notification.currency && notification.currency !== "IDR") {
    return NextResponse.json({ error: "Invalid currency" }, { status: 400 })
  }

  const [attempt] = await db
    .select()
    .from(paymentAttempt)
    .where(eq(paymentAttempt.providerOrderId, notification.order_id!))
    .limit(1)
  if (!attempt) {
    return NextResponse.json({ error: "Unknown transaction" }, { status: 404 })
  }

  const notifiedAmount = parseRupiahAmount(notification.gross_amount!)
  if (
    notifiedAmount === null ||
    notifiedAmount !== Number(attempt.amount) ||
    !Number.isSafeInteger(Number(attempt.amount))
  ) {
    return NextResponse.json({ error: "Amount mismatch" }, { status: 400 })
  }

  const status = mapMidtransStatus(notification)
  if (!status) return NextResponse.json({ success: true })

  await setPaymentAttemptStatus(attempt.id, status, notification.transaction_id)
  return NextResponse.json({ success: true })
}
