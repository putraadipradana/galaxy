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
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { deleteOrderFn } from "@/server/order"
import { Trash } from "lucide-react"
import { useRouter } from "next/navigation"
import React from "react"

interface OrderDeleteMenuProps {
  orderId?: string
}

export function OrderDeleteMenuItem({ orderId }: OrderDeleteMenuProps) {
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!orderId) return

    setIsDeleting(true)

    try {
      const response = await deleteOrderFn(orderId)

      if (response.success) {
        toast.add({
          type: "success",
          description: `${response.message}`,
        })
        setConfirmOpen(false)
      } else {
        toast.add({
          type: "error",
          description: `${response.message}`,
        })
      }
      router.push("/orders")
      router.refresh()
    } catch (error) {
      console.log(error)
    } finally {
      setIsDeleting(false)
    }
  }
  return (
    <>
      <DropdownMenuItem
        closeOnClick={false}
        onClick={() => setConfirmOpen(true)}
        disabled={isDeleting || !orderId}
        variant="destructive"
      >
        <Trash />
        Delete
      </DropdownMenuItem>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete this order?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. The order and its items will be
              permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" disabled={isDeleting} />}
            >
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Spinner /> : <Trash />}
              {isDeleting ? "Deleting..." : "Delete order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
