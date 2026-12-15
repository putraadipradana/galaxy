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
import { CircleCheck } from "lucide-react"
import { formatRupiah } from "@/lib/utils"
import Link from "next/link"

interface RecentOrderTableProps {
  id: string
  orderNumber: string
  customer: CustomerProps | null
  vehicle: VehicleProps | null
  plateNumber: string
  amount: string | null
  isCompleted: boolean
  createdAt: Date
}

interface CustomerProps {
  name: string
}

interface VehicleProps {
  manufacturer: ManufacturerProps | null
  series: SeriesProps | null
}

interface ManufacturerProps {
  name: string
}

interface SeriesProps {
  name: string
}

export function RecentOrderTable({
  recentOrders,
}: {
  recentOrders: RecentOrderTableProps[]
}) {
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
          {recentOrders.map((order) => (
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
                <span className="text-muted-foreground">{}</span>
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
                <Badge variant="outline">
                  <CircleCheck data-icon="inline-end" />
                  <span>{order.isCompleted ? "Completed" : "Pending"}</span>
                </Badge>
              </TableCell>
              <TableCell className="relative py-4 text-right">
                <Link
                  href={`/orders/${order.id}`}
                  className="absolute inset-0"
                />
                <span>{formatRupiah(order.amount)}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Separator />
    </>
  )
}
