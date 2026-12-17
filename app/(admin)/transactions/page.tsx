import { Metadata } from "next"
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react"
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
import { getTransactionsFn } from "@/server/transaction"
import { format } from "date-fns"
import { CreateTransactionForm } from "./_components/create-transaction-form"

export const metadata: Metadata = {
  title: "Transactions",
  description: "Transactions page",
}

export default async function Page() {
  const transactions = await getTransactionsFn()
  const { income, expense } = transactions.reduce(
    (totals, transaction) => {
      const amount = Number(transaction.amount)
      if (transaction.type === "income") totals.income += amount
      else totals.expense += amount
      return totals
    },
    { income: 0, expense: 0 }
  )

  return (
    <div className="mt-6">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Transactions<span className="text-[#00C8B3]">.</span>
          </h1>
          <CreateTransactionForm />
        </div>
        <section
          className="grid gap-6 pb-8 sm:grid-cols-3"
          aria-label="Transaction totals"
        >
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="size-4" aria-hidden="true" />
              Balance
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {formatRupiah(income - expense)}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ArrowDownLeft className="size-4" aria-hidden="true" />
              Income
            </div>
            <p className="mt-3 text-2xl font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
              {formatRupiah(income)}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ArrowUpRight className="size-4" aria-hidden="true" />
              Expense
            </div>
            <p className="mt-3 text-2xl font-semibold text-rose-700 tabular-nums dark:text-rose-400">
              {formatRupiah(expense)}
            </p>
          </div>
        </section>
        <section aria-label="Transaction history">
          <h2 className="mb-4 text-base font-semibold">Transaction history</h2>
          {transactions.length > 0 ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-medium text-muted-foreground">
                      Description
                    </TableHead>
                    <TableHead className="font-medium text-muted-foreground">
                      Type
                    </TableHead>
                    <TableHead className="text-right font-medium text-muted-foreground">
                      Amount
                    </TableHead>
                    <TableHead className="text-right font-medium text-muted-foreground">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="py-4 font-medium">
                        {transaction.description || "No description"}
                      </TableCell>
                      <TableCell className="py-4 text-muted-foreground capitalize">
                        {transaction.type}
                      </TableCell>
                      <TableCell
                        className={`py-4 text-right font-medium tabular-nums ${transaction.type === "income" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}
                      >
                        {transaction.type === "income" ? "+" : "−"}
                        {formatRupiah(transaction.amount)}
                      </TableCell>
                      <TableCell className="py-4 text-right text-muted-foreground">
                        {format(
                          new Date(transaction.createdAt),
                          "dd MMM yyyy, HH:mm"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Separator />
            </>
          ) : (
            <p className="border-y py-10 text-center text-sm text-muted-foreground">
              No transactions yet.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
