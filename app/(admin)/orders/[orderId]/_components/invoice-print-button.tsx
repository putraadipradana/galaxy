"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenuShortcut,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { FileDown, LoaderCircle, ReceiptText } from "lucide-react"
import QRCode from "qrcode"
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react"
import {
  type HotkeyChord,
  useFormatForAria,
  useFormatForDisplay,
} from "@tanstack/react-hotkeys"
import type { InvoicePdfData } from "./invoice-pdf-document"

export const PRINT_INVOICE_HOTKEY = "Mod+P" satisfies HotkeyChord

export function useInvoicePdfDownload(
  invoice: InvoicePdfData,
  orderId?: string,
  canCreatePaymentQr = false
) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [hasError, setHasError] = useState(false)

  const downloadPdf = useCallback(async () => {
    setIsGenerating(true)
    setHasError(false)

    try {
      let paymentQrDataUrl: string | undefined
      if (orderId && canCreatePaymentQr) {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}/payment-link`,
          { method: "POST" }
        )
        const result = (await response.json()) as {
          url?: unknown
          error?: unknown
        }
        if (!response.ok || typeof result.url !== "string") {
          throw new Error(
            typeof result.error === "string"
              ? result.error
              : "Could not create payment link"
          )
        }
        paymentQrDataUrl = await QRCode.toDataURL(result.url, {
          errorCorrectionLevel: "M",
          margin: 2,
          width: 240,
        })
      }

      const [{ pdf }, { InvoicePdfDocument }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./invoice-pdf-document"),
      ])
      const blob = await pdf(
        <InvoicePdfDocument invoice={{ ...invoice, paymentQrDataUrl }} />
      ).toBlob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = objectUrl
      link.download = `invoice-${invoice.orderNumber}.pdf`
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      return true
    } catch (error) {
      console.error("Failed to generate invoice PDF", error)
      setHasError(true)
      return false
    } finally {
      setIsGenerating(false)
    }
  }, [invoice, orderId, canCreatePaymentQr])

  return { downloadPdf, isGenerating, hasError }
}

export function InvoicePrintButton({
  invoice,
  orderId,
  canCreatePaymentQr = false,
  autoDownload = false,
  asMenuItem = false,
  disabled = false,
}: {
  invoice: InvoicePdfData
  orderId?: string
  canCreatePaymentQr?: boolean
  autoDownload?: boolean
  asMenuItem?: boolean
  disabled?: boolean
}) {
  const { downloadPdf, isGenerating, hasError } = useInvoicePdfDownload(
    invoice,
    orderId,
    canCreatePaymentQr
  )
  const [confirmOpen, setConfirmOpen] = useState(false)
  const didAutoDownload = useRef(false)
  const formatForDisplay = useFormatForDisplay()
  const formatForAria = useFormatForAria()
  const canShowShortcut = !disabled

  const startAutoDownload = useEffectEvent(() => {
    void downloadPdf()
  })

  useEffect(() => {
    if (!autoDownload || disabled || didAutoDownload.current) return
    didAutoDownload.current = true
    startAutoDownload()
  }, [autoDownload, disabled])

  const confirmDownload = async () => {
    if (await downloadPdf()) setConfirmOpen(false)
  }

  if (asMenuItem) {
    return (
      <>
        <DropdownMenuItem
          closeOnClick={false}
          disabled={disabled}
          onClick={() => setConfirmOpen(true)}
          aria-keyshortcuts={
            canShowShortcut ? formatForAria(PRINT_INVOICE_HOTKEY) : undefined
          }
          title={disabled ? "Add items before printing invoice" : undefined}
        >
          <ReceiptText />
          Print Invoice
          {canShowShortcut && (
            <DropdownMenuShortcut>
              <kbd className="rounded border px-1.5 py-0.5 font-mono text-[11px]">
                {formatForDisplay(PRINT_INVOICE_HOTKEY)}
              </kbd>
            </DropdownMenuShortcut>
          )}
        </DropdownMenuItem>
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent showCloseButton={!isGenerating}>
            <DialogHeader>
              <DialogTitle>Download invoice PDF?</DialogTitle>
              <DialogDescription>
                {canCreatePaymentQr
                  ? "A payment QR will be included. The existing active payment link will be reused for 7 days."
                  : `Download a PDF copy of invoice #${invoice.orderNumber}.`}
              </DialogDescription>
            </DialogHeader>
            {hasError && (
              <p className="text-sm text-destructive" role="alert">
                Could not generate the invoice PDF. Please try again.
              </p>
            )}
            <DialogFooter>
              <DialogClose
                render={<Button variant="outline" disabled={isGenerating} />}
              >
                Cancel
              </DialogClose>
              <Button onClick={confirmDownload} disabled={isGenerating}>
                {isGenerating ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <FileDown />
                )}
                {isGenerating ? "Generating PDF..." : "Download PDF"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  return (
    <div className="text-right">
      <Button
        onClick={downloadPdf}
        disabled={isGenerating || disabled}
        title={disabled ? "Add items before printing invoice" : undefined}
      >
        {isGenerating ? (
          <LoaderCircle className="animate-spin" />
        ) : (
          <FileDown />
        )}
        {isGenerating ? "Generating PDF..." : "Download PDF"}
      </Button>
      {hasError && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          Could not generate the invoice PDF. Please try again.
        </p>
      )}
    </div>
  )
}
