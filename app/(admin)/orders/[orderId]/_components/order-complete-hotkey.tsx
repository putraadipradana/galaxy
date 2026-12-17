"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { type HotkeyChord, useHotkey } from "@tanstack/react-hotkeys"
import { toast } from "@/components/ui/toast"
import { setOrderCompletedFn } from "@/server/order"
import { useOverlayOpen } from "./use-overlay-open"

export const COMPLETE_ORDER_HOTKEY = "Mod+Shift+Enter" satisfies HotkeyChord

export function OrderCompleteHotkey({
  orderId,
  canComplete,
  isCompleted,
}: {
  orderId: string
  canComplete: boolean
  isCompleted: boolean
}) {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)

  const isOverlayOpen = useOverlayOpen()

  const canRegisterHotkey = React.useCallback(
    () => !isOverlayOpen(),
    [isOverlayOpen]
  )

  const complete = React.useCallback(async () => {
    setIsLoading(true)

    try {
      const response = await setOrderCompletedFn(orderId, true)

      if (response.success) {
        toast.add({
          type: "success",
          description: `Order ${response.message}`,
        })
        router.refresh()
      } else {
        toast.add({ type: "error", description: response.message })
      }
    } catch (error) {
      console.error(error)
      toast.add({
        type: "error",
        description: "Failed to update order status.",
      })
    } finally {
      setIsLoading(false)
    }
  }, [orderId, router])

  useHotkey(
    COMPLETE_ORDER_HOTKEY,
    () => {
      if (isLoading) return

      if (isCompleted) {
        toast.add({
          type: "error",
          description: "Completed orders cannot be reopened.",
        })
        return
      }

      if (!canComplete) {
        toast.add({
          type: "error",
          description: "Payment must be received before completion.",
        })
        return
      }

      void complete()
    },
    { requireReset: true, ignoreInputs: true, enabled: canRegisterHotkey }
  )

  return null
}
