'use client'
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

interface OrderTableProps {
  id: string
  orderNumber: string
  customer: CustomerProps | null
  vehicle: VehicleProps |null
  amount: string
  status: StatusProps | null
  createdAt: Date
}

interface CustomerProps {
  name: string
}

interface StatusProps {
  name: string
}

interface VehicleProps {
  manufacturer: ManufacturerProps 
  series: SeriesProps
}

interface ManufacturerProps {
  name: string
}

interface SeriesProps {
  name: string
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
              Order Date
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
          {orders.map((order) => (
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
                  {format(new Date(order.createdAt), 'dd MMM, yyyy')}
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
                <span>ABC-123</span>
              </TableCell>
              <TableCell className="relative py-4">
                <Link
                  href={`/orders/${order.id}`}
                  className="absolute inset-0"
                />
                <span>{order.vehicle?.manufacturer.name}</span>
              </TableCell>
              <TableCell className="relative py-4">
                <Link
                  href={`/orders/${order.id}`}
                  className="absolute inset-0"
                />
                <span>{order.vehicle?.series.name}</span>
              </TableCell>
              <TableCell className="relative py-4">
                <Link
                  href={`/orders/${order.id}`}
                  className="absolute inset-0"
                />
                <Badge variant="outline">
                  {/* <CircleCheck data-icon="inline-end" /> */}
                  <span className="capitalize">{order.status?.name}</span>
                </Badge>
              </TableCell>
              <TableCell className="relative py-4 text-right">
                <Link
                  href={`/orders/${order.id}`}
                  className="absolute inset-0"
                />
                <span>{order.amount}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Separator />
    </>
  )
}
