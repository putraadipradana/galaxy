"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useFormatForAria, useFormatForDisplay } from "@tanstack/react-hotkeys"
import { FileCheck, RefreshCw } from "lucide-react"
import {
  DropdownMenuShortcut,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { reconcileOrderPaymentFn, setOrderCompletedFn } from "@/server/order"
import { COMPLETE_ORDER_HOTKEY } from "./order-complete-hotkey"

interface OrderStatusMenuItemProps {
  orderId: string
  isCompleted: boolean
  canComplete: boolean
  canRefresh: boolean
}

export function OrderStatusMenuItem({
  orderId,
  isCompleted,
  canComplete,
  canRefresh,
}: OrderStatusMenuItemProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  const completionDisabled = isLoading || isCompleted || !canComplete
  const canShowShortcut = canComplete && !isCompleted && !isLoading
  const formatForDisplay = useFormatForDisplay()
  const formatForAria = useFormatForAria()

  const handleComplete = async () => {
    if (completionDisabled) return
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
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)

    try {
      const response = await reconcileOrderPaymentFn(orderId)

      if (response.success) {
        toast.add({ type: "success", description: response.message })
        router.refresh()
      } else {
        toast.add({ type: "error", description: response.message })
      }
    } catch (error) {
      console.error(error)
      toast.add({
        type: "error",
        description: "Failed to refresh payment status.",
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <>
      {canRefresh && (
        <DropdownMenuItem
          onClick={handleRefresh}
          disabled={isRefreshing || isLoading}
        >
          {isRefreshing ? <Spinner /> : <RefreshCw />}
          {isRefreshing ? "Refreshing..." : "Refresh payment status"}
        </DropdownMenuItem>
      )}
      <DropdownMenuItem
        onClick={handleComplete}
        disabled={completionDisabled}
        aria-keyshortcuts={
          canShowShortcut ? formatForAria(COMPLETE_ORDER_HOTKEY) : undefined
        }
        title={
          isCompleted
            ? "Completed orders cannot be reopened"
            : !canComplete
              ? "Payment must be received before completion"
              : undefined
        }
      >
        {isLoading ? <Spinner /> : <FileCheck />}
        {isCompleted ? "Completed" : "Mark as Completed"}
        {canShowShortcut && (
          <DropdownMenuShortcut>
            <kbd className="rounded border px-1.5 py-0.5 font-mono text-[11px]">
              {formatForDisplay(COMPLETE_ORDER_HOTKEY)}
            </kbd>
          </DropdownMenuShortcut>
        )}
      </DropdownMenuItem>
    </>
  )
}
