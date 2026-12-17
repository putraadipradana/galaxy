"use client"

import * as React from "react"
import { useHotkey } from "@tanstack/react-hotkeys"
import { toast } from "@/components/ui/toast"
import type { InvoicePdfData } from "./invoice-pdf-document"
import {
  PRINT_INVOICE_HOTKEY,
  useInvoicePdfDownload,
} from "./invoice-print-button"
import { useOverlayOpen } from "./use-overlay-open"

export function InvoicePrintHotkey({
  invoice,
  orderId,
  canCreatePaymentQr,
  canPrint,
}: {
  invoice: InvoicePdfData
  orderId?: string
  canCreatePaymentQr?: boolean
  canPrint: boolean
}) {
  const { downloadPdf, isGenerating } = useInvoicePdfDownload(
    invoice,
    orderId,
    canCreatePaymentQr
  )

  const isOverlayOpen = useOverlayOpen()

  const canRegisterHotkey = React.useCallback(
    () => !isOverlayOpen(),
    [isOverlayOpen]
  )

  useHotkey(
    PRINT_INVOICE_HOTKEY,
    () => {
      if (isGenerating) return

      if (!canPrint) {
        toast.add({
          type: "error",
          description: "Add items before printing invoice.",
        })
        return
      }

      void downloadPdf().then((success) => {
        if (success) {
          toast.add({ type: "success", description: "Invoice downloaded." })
        } else {
          toast.add({
            type: "error",
            description:
              "Could not generate the invoice PDF. Please try again.",
          })
        }
      })
    },
    { requireReset: true, ignoreInputs: true, enabled: canRegisterHotkey }
  )

  return null
}
