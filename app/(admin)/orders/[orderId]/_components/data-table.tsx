"use client"

import * as React from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { formatRupiah } from "@/lib/utils"
import { updateOrderItemQuantityFn } from "@/server/order"

interface ItemsTableProps {
  id: string
  product: {
    name: string
    sku: string
  } | null
  quantity: number
  unitPrice: string
  lineTotal: string
}

export function DataTable({
  orderId,
  items,
  isCompleted,
}: {
  orderId: string
  items: ItemsTableProps[]
  isCompleted: boolean
}) {
  const [rows, setRows] = React.useState(items)
  const [pendingIds, setPendingIds] = React.useState<Set<string>>(new Set())

  const changeQuantity = async (item: ItemsTableProps, change: number) => {
    if (isCompleted) return

    const nextQuantity = item.quantity + change
    if (nextQuantity < 0 || pendingIds.has(item.id)) return

    const nextLineTotal = String(
      Math.round(nextQuantity * Number(item.unitPrice))
    )

    setPendingIds((current) => new Set(current).add(item.id))
    setRows((current) =>
      nextQuantity === 0
        ? current.filter((row) => row.id !== item.id)
        : current.map((row) =>
            row.id === item.id
              ? { ...row, quantity: nextQuantity, lineTotal: nextLineTotal }
              : row
          )
    )

    try {
      const response = await updateOrderItemQuantityFn(
        orderId,
        item.id,
        nextQuantity
      )

      if (!response.success) {
        setRows((current) => {
          if (current.some((row) => row.id === item.id)) {
            return current.map((row) =>
              row.id === item.id
                ? {
                    ...row,
                    quantity: item.quantity,
                    lineTotal: item.lineTotal,
                  }
                : row
            )
          }

          const restored = [...current]
          const originalIndex = items.findIndex((row) => row.id === item.id)
          restored.splice(Math.max(originalIndex, 0), 0, item)
          return restored
        })
        toast.add({ type: "error", description: response.message })
      }
    } catch (error) {
      console.error(error)
      setRows((current) => {
        if (current.some((row) => row.id === item.id)) {
          return current.map((row) =>
            row.id === item.id
              ? { ...row, quantity: item.quantity, lineTotal: item.lineTotal }
              : row
          )
        }

        const restored = [...current]
        const originalIndex = items.findIndex((row) => row.id === item.id)
        restored.splice(Math.max(originalIndex, 0), 0, item)
        return restored
      })
      toast.add({
        type: "error",
        description: "Failed to update quantity.",
      })
    } finally {
      setPendingIds((current) => {
        const next = new Set(current)
        next.delete(item.id)
        return next
      })
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-25 font-medium text-muted-foreground">
              Product Name
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              SKU
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Quantity
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Unit Price
            </TableHead>
            <TableHead className="text-right font-medium text-muted-foreground">
              Line Total
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="relative py-3 font-medium">
                <span>{item.product?.name ?? "-"}</span>
              </TableCell>
              <TableCell className="relative py-3">
                <span className="text-muted-foreground">
                  {item.product?.sku ?? "-"}
                </span>
              </TableCell>
              <TableCell className="relative py-3">
                <div className="flex w-fit items-center gap-2">
                  <Button
                    variant={"secondary"}
                    size={"icon-xs"}
                    type="button"
                    aria-label={`Decrease ${item.product?.name ?? "item"} quantity`}
                    disabled={isCompleted || pendingIds.has(item.id)}
                    onClick={() => changeQuantity(item, -1)}
                  >
                    <Minus />
                  </Button>
                  <span className="w-6 text-center tabular-nums">
                    {item.quantity}
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-xs"
                    aria-label={`Increase ${item.product?.name ?? "item"} quantity`}
                    disabled={isCompleted || pendingIds.has(item.id)}
                    onClick={() => changeQuantity(item, 1)}
                  >
                    <Plus />
                  </Button>
                </div>
              </TableCell>
              <TableCell className="relative py-3">
                <span>{formatRupiah(item.unitPrice)}</span>
              </TableCell>
              <TableCell className="relative py-4 text-right tabular-nums">
                <span>{formatRupiah(item.lineTotal)}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Separator />
    </>
  )
}
