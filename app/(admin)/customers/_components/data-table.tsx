import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from "next/link"

interface DataTableProps {
  id: string
  name: string
  email: string
  phone: string
  address: string
}

export function DataTable({ customers }: { customers: DataTableProps[] }) {
  return (
    <div>
      {customers.length > 0 ? (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-25 font-medium text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="font-medium text-muted-foreground">
                  Email
                </TableHead>
                <TableHead className="font-medium text-muted-foreground">
                  Phone
                </TableHead>
                <TableHead className="font-medium text-muted-foreground">
                  Address
                </TableHead>
                <TableHead className="text-right font-medium text-muted-foreground">
                  Created At
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.email}>
                  <TableCell className="relative py-4 font-medium">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="absolute inset-0"
                    />
                    <span>{customer.name}</span>
                  </TableCell>
                  <TableCell className="relative py-4">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="absolute inset-0"
                    />
                    <span className="text-muted-foreground">
                      {customer.email}
                    </span>
                  </TableCell>
                  <TableCell className="relative py-4">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="absolute inset-0"
                    />
                    <span>{customer.phone}</span>
                  </TableCell>
                  <TableCell className="relative py-4">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="absolute inset-0"
                    />
                    <span>{customer.address}</span>
                  </TableCell>
                  <TableCell className="relative py-4 text-right text-muted-foreground">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="absolute inset-0"
                    />
                    <span>23 May, 2026</span>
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
