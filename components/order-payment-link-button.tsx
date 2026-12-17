"use client"

import * as React from "react"
import Image from "next/image"
import QRCode from "qrcode"
import { Copy, ExternalLink, Link2, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

export function OrderPaymentLinkButton({
  orderId,
  disabled,
  hasActiveLink,
}: {
  orderId: string
  disabled: boolean
  hasActiveLink: boolean
}) {
  const [linkIsActive, setLinkIsActive] = React.useState(hasActiveLink)
  const [isPaid, setIsPaid] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [paymentUrl, setPaymentUrl] = React.useState("")
  const [qrDataUrl, setQrDataUrl] = React.useState("")

  React.useEffect(() => {
    if (disabled || isPaid) return

    let cancelled = false
    const ensureLink = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}/payment-link`, {
          method: "POST",
          cache: "no-store",
        })
        const result = await response.json()
        if (!response.ok) return
        if (!cancelled && typeof result.url === "string") {
          setPaymentUrl(result.url)
          setLinkIsActive(true)
        }
      } catch {
        // The user can retry by reloading the order page.
      }
    }

    void ensureLink()
    return () => {
      cancelled = true
    }
  }, [disabled, isPaid, orderId])

  React.useEffect(() => {
    if (!linkIsActive || isPaid) return

    const checkPaymentStatus = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}/payment-link`, {
          cache: "no-store",
        })
        if (!response.ok) return
        const result = await response.json()
        if (result.paymentStatus === "paid") setIsPaid(true)
        if (!result.activeLink) setLinkIsActive(false)
      } catch {
        // Keep the controls available if a temporary status check fails.
      }
    }

    void checkPaymentStatus()
    const interval = window.setInterval(() => {
      void checkPaymentStatus()
    }, 5000)
    return () => window.clearInterval(interval)
  }, [isPaid, linkIsActive, orderId])

  React.useEffect(() => {
    let active = true
    if (!paymentUrl) return

    QRCode.toDataURL(paymentUrl, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 240,
    }).then((dataUrl) => {
      if (active) setQrDataUrl(dataUrl)
    })

    return () => {
      active = false
    }
  }, [paymentUrl])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(paymentUrl)
      toast.add({ type: "success", description: "Payment link copied." })
    } catch {
      toast.add({ type: "error", description: "Could not copy payment link." })
    }
  }

  if (isPaid) return null

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        disabled={disabled || !paymentUrl}
      >
        {paymentUrl ? <ExternalLink /> : <Link2 />}
        <span>Payment Link</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share payment request</DialogTitle>
            <DialogDescription>
              This link expires in 7 days. Anyone with it can view and pay this
              order.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4">
            {qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt="QR code for the order payment link"
                width={240}
                height={240}
                unoptimized
                className="size-60 border bg-white p-2"
              />
            ) : (
              <div className="grid size-60 place-items-center border bg-muted">
                <QrCode className="size-8 text-muted-foreground" />
              </div>
            )}
            <div className="flex w-full gap-2">
              <Input value={paymentUrl} readOnly aria-label="Payment link" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Copy payment link"
                title="Copy payment link"
                onClick={copyLink}
              >
                <Copy />
              </Button>
            </div>
            <div className="flex w-full justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
