"use client"

import * as React from "react"
import { LoaderCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

type PaymentStatus =
  | "initiating"
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "chargeback"
  | null

export function PublicPaymentActions({
  token,
  initialStatus,
  isCompleted,
}: {
  token: string
  initialStatus: string | null
  isCompleted: boolean
}) {
  const [status, setStatus] = React.useState<PaymentStatus>(
    (initialStatus as PaymentStatus) ?? null
  )
  const [redirectUrl, setRedirectUrl] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState("")

  async function refreshStatus() {
    const response = await fetch(`/api/public-payments/${token}`, {
      cache: "no-store",
    })
    if (!response.ok) {
      setError("This payment link is no longer available.")
      return
    }
    const result = await response.json()
    setStatus(result.status)
    setRedirectUrl(result.redirectUrl ?? "")
  }

  React.useEffect(() => {
    if (!status || !["initiating", "pending"].includes(status)) return
    const timer = window.setInterval(async () => {
      const response = await fetch(`/api/public-payments/${token}`, {
        cache: "no-store",
      })
      if (!response.ok) return
      const result = await response.json()
      setStatus(result.status)
      setRedirectUrl(result.redirectUrl ?? "")
    }, 4000)
    return () => window.clearInterval(timer)
  }, [status, token])

  async function startPayment() {
    setBusy(true)
    setError("")
    try {
      const response = await fetch(`/api/public-payments/${token}`, {
        method: "POST",
      })
      const result = await response.json()
      if (!response.ok)
        throw new Error(result.error ?? "Could not start payment")
      window.location.assign(result.redirectUrl)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not start payment"
      )
      setBusy(false)
      void refreshStatus()
    }
  }

  const paid = status === "paid"
  const closed = isCompleted && !paid
  const noLongerPayable = ["refunded", "chargeback"].includes(status ?? "")
  const pending = status === "pending" || status === "initiating"
  const buttonLabel = redirectUrl ? "Continue payment" : "Pay"

  return (
    <div className="space-y-3">
      {paid ? (
        <div className="border-l-4 border-emerald-600 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          Payment received
        </div>
      ) : pending ? (
        <div className="border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">
          {status === "initiating"
            ? "Preparing your payment..."
            : "Payment is pending confirmation."}
        </div>
      ) : closed ? (
        <div className="border-l-4 border-muted-foreground bg-muted px-4 py-3 text-sm">
          This order is closed and cannot be paid online.
        </div>
      ) : noLongerPayable ? (
        <div className="border-l-4 border-muted-foreground bg-muted px-4 py-3 text-sm">
          This payment has been refunded or disputed. Please contact the
          business.
        </div>
      ) : null}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {paid || closed || noLongerPayable ? null : (
        <Button
          className="w-full"
          onClick={startPayment}
          disabled={busy || (pending && !redirectUrl)}
        >
          {busy ? <LoaderCircle className="animate-spin" /> : null}
          {buttonLabel}
        </Button>
      )}
      {pending && (
        <Button
          className="w-full"
          variant="ghost"
          onClick={() => void refreshStatus()}
        >
          <RefreshCw />
          Refresh payment status
        </Button>
      )}
    </div>
  )
}
