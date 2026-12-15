"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { FileCheck, FileX } from "lucide-react"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { setOrderCompletedFn } from "@/server/order"

interface OrderStatusMenuItemProps {
  orderId: string
  isCompleted: boolean
}

export function OrderStatusMenuItem({
  orderId,
  isCompleted,
}: OrderStatusMenuItemProps) {
  const [isLoading, setIsLoading] = React.useState(false)
  const router = useRouter()

  const handleToggle = async () => {
    setIsLoading(true)

    try {
      const response = await setOrderCompletedFn(orderId, !isCompleted)

      if (response.success) {
        router.refresh()
        toast.add({
          type: "success",
          description: `Order ${response.message}`,
        })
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

  return (
    <DropdownMenuItem onClick={handleToggle} disabled={isLoading}>
      {isLoading ? <Spinner /> : isCompleted ? <FileX /> : <FileCheck />}
      {isCompleted ? "Mark as Uncompleted" : "Mark as Completed"}
    </DropdownMenuItem>
  )
}
