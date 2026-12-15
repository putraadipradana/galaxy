"use client"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatRupiah } from "@/lib/utils"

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

export function DataTable({ items }: { items: ItemsTableProps[] }) {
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
              Unit Line
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="relative py-4 font-medium">
                <span>{item.product?.name ?? "-"}</span>
              </TableCell>
              <TableCell className="relative py-4">
                <span className="text-muted-foreground">
                  {item.product?.sku ?? "-"}
                </span>
              </TableCell>
              <TableCell className="relative py-4">
                <span>{item.quantity}</span>
              </TableCell>
              <TableCell className="relative py-4">
                <span>{formatRupiah(item.unitPrice)}</span>
              </TableCell>
              <TableCell className="relative py-4 text-right">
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
