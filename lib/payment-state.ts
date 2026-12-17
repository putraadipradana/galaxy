export type PaymentAttemptLike = {
  status: string
  amount: string | number
  createdAt: Date
  updatedAt?: Date
}

export type OrderPaymentState = {
  latestStatus: string | null
  isPaid: boolean
  isActive: boolean
  isRefundedOrChargeback: boolean
  paidAmount: string | null
  paidAt: Date | null
}

export function computePaymentState(
  attempts: PaymentAttemptLike[],
  orderAmount: string | number | null
): OrderPaymentState {
  const targetAmount = Number(orderAmount ?? 0)

  const latest = attempts.reduce<PaymentAttemptLike | null>(
    (max, attempt) =>
      !max || attempt.createdAt > max.createdAt ? attempt : max,
    null
  )

  const paidAttempt = attempts.find(
    (attempt) =>
      attempt.status === "paid" && Number(attempt.amount) === targetAmount
  )

  const refundAttempt = attempts.find(
    (attempt) =>
      (attempt.status === "refunded" || attempt.status === "chargeback") &&
      (!paidAttempt || attempt.createdAt > paidAttempt.createdAt)
  )

  const activeAttempt = attempts.find(
    (attempt) => attempt.status === "initiating" || attempt.status === "pending"
  )

  const isPaid = Boolean(paidAttempt) && !refundAttempt

  return {
    latestStatus: latest?.status ?? null,
    isPaid,
    isActive: Boolean(activeAttempt),
    isRefundedOrChargeback: Boolean(refundAttempt),
    paidAmount: isPaid && paidAttempt ? String(paidAttempt.amount) : null,
    paidAt: isPaid && paidAttempt ? (paidAttempt.updatedAt ?? null) : null,
  }
}

export function getOrderStatusLabel(
  isCompleted: boolean,
  payment: OrderPaymentState | null
) {
  if (isCompleted) return "Completed"
  if (!payment) return "Open"
  if (payment.isPaid) return "Paid – awaiting completion"
  if (payment.isActive) return "Payment pending"
  if (payment.isRefundedOrChargeback) return "Refunded/Disputed"
  return "Open"
}
