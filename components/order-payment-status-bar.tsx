"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

export function OrderPaymentStatusBar() {
  const pathname = usePathname()
  const orderId = React.useMemo(() => {
    const match = pathname.match(/^\/orders\/([^/]+)(?:\/|$)/)
    return match?.[1] ?? null
  }, [pathname])
  const [paymentState, setPaymentState] = React.useState<{
    orderId: string
    status: string | null
  } | null>(null)

  React.useEffect(() => {
    if (!orderId) return

    let cancelled = false

    const refreshStatus = async () => {
      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}/payment-link`,
          { cache: "no-store" }
        )
        if (!response.ok) return

        const result = await response.json()
        if (!cancelled) {
          setPaymentState({
            orderId,
            status: result.paymentStatus ?? null,
          })
        }
      } catch {
        // Keep the current indicator visible if a refresh fails.
      }
    }

    void refreshStatus()
    const interval = window.setInterval(refreshStatus, 4000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [orderId])

  if (!orderId) return null

  const status = paymentState?.orderId === orderId ? paymentState.status : null

  const color =
    status === "paid"
      ? "bg-[#00C8B3]"
      : status === "pending" || status === "initiating"
        ? "bg-amber-500"
        : "bg-muted-foreground/40"

  const label =
    status === "paid"
      ? "Payment paid"
      : status === "pending" || status === "initiating"
        ? "Payment pending"
        : "Payment unpaid"

  // Keep this below dialog/drawer/dropdown layers (z-50) so overlays cover it.
  return (
    <div
      className={`absolute inset-x-0 top-0 z-20 h-1 ${color}`}
      role="status"
      aria-label={label}
      title={label}
    />
  )
}
