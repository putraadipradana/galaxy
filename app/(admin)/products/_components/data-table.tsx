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
import { formatRupiah } from "@/lib/utils"

interface DataTableProps {
  id: string
  name: string
  sku: string
  price: string
  createdAt: Date
}

export function DataTable({ products }: { products: DataTableProps[] }) {
  return (
    <div>
      {products.length > 0 ? (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-25 font-medium text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="font-medium text-muted-foreground">
                  SKU
                </TableHead>
                <TableHead className="font-medium text-muted-foreground">
                  Price
                </TableHead>
                <TableHead className="text-right font-medium text-muted-foreground">
                  Created At
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="relative py-4 font-medium">
                    <span>{product.name}</span>
                  </TableCell>
                  <TableCell className="relative py-4 text-muted-foreground">
                    <span>{product.sku}</span>
                  </TableCell>
                  <TableCell className="relative py-4">
                    <span>{formatRupiah(product.price)}</span>
                  </TableCell>
                  <TableCell className="relative py-4 text-right text-muted-foreground">
                    <span>{format(product.createdAt, "dd MMM, yyyy")}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Separator />
        </>
      ) : (
        <div>No data</div>
      )}
    </div>
  )
}
