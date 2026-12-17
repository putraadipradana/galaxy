"use client"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { format } from "date-fns"
import Link from "next/link"
import { formatRupiah } from "@/lib/utils"
import type { OrderPaymentState } from "@/lib/payment-state"

interface OrderTableProps {
  id: string
  orderNumber: string
  customer: {
    name: string
  } | null
  vehicle: VehicleProps | null
  plateNumber: string
  isCompleted: boolean
  amount: string | null
  createdAt: Date
  paymentState?: OrderPaymentState | null
}

interface VehicleProps {
  manufacturer: {
    name: string
  } | null
  series: {
    name: string
  } | null
}

function getOrderBadge(
  isCompleted: boolean,
  payment: OrderPaymentState | null
): {
  label: string
  className: string
} {
  if (isCompleted) {
    return {
      label: "Completed",
      className:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    }
  }

  if (payment?.isPaid) {
    return {
      label: "Paid – awaiting completion",
      className: "text-muted-foreground bg-muted",
    }
  }

  if (payment?.isActive) {
    return {
      label: "Payment pending",
      className:
        "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    }
  }

  if (payment?.isRefundedOrChargeback) {
    return {
      label: "Refunded/Disputed",
      className: "bg-destructive/10 text-destructive",
    }
  }

  return { label: "Open", className: "" }
}

export function DataTable({ orders }: { orders: OrderTableProps[] }) {
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-25 font-medium text-muted-foreground">
              Order Number
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Created At
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Customer Name
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Plate Number
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Manufacturer
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Series
            </TableHead>
            <TableHead className="font-medium text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="text-right font-medium text-muted-foreground">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const badge = getOrderBadge(
              order.isCompleted,
              order.paymentState ?? null
            )

            return (
              <TableRow key={order.id}>
                <TableCell className="relative py-4 font-medium">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span>{order.orderNumber}</span>
                </TableCell>
                <TableCell className="relative py-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span className="text-muted-foreground">
                    {format(new Date(order.createdAt), "dd MMM, yyyy")}
                  </span>
                </TableCell>
                <TableCell className="relative py-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span>{order.customer?.name}</span>
                </TableCell>
                <TableCell className="relative py-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span>{order.plateNumber}</span>
                </TableCell>
                <TableCell className="relative py-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span>{order.vehicle?.manufacturer?.name}</span>
                </TableCell>
                <TableCell className="relative py-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span>{order.vehicle?.series?.name}</span>
                </TableCell>
                <TableCell className="relative py-4">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <Badge className={badge.className}>{badge.label}</Badge>
                </TableCell>
                <TableCell className="relative py-4 text-right">
                  <Link
                    href={`/orders/${order.id}`}
                    className="absolute inset-0"
                  />
                  <span>{formatRupiah(order.amount)}</span>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <Separator />
    </>
  )
}
