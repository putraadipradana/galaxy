import { Metadata } from "next"
import { getOrdersFn } from "@/server/order"
import { Separator } from "@/components/ui/separator"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { formatRupiah } from "@/lib/utils"
import { DataTable } from "../orders/_components/data-table"
import { getTransactionsFn } from "@/server/transaction"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard page#",
}

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(), // you need to pass the headers object.
  })

  const orders = await getOrdersFn()
  const transactions = await getTransactionsFn()
  const transactionTotals = transactions.reduce(
    (totals, transaction) => {
      const amount = Number(transaction.amount)
      if (transaction.type === "income") totals.income += amount
      else totals.expense += amount
      return totals
    },
    { income: 0, expense: 0 }
  )
  const recentOrders = orders.filter((order) => !order.isCompleted)
  const totalOrderAmount = orders.reduce((total, order) => {
    const amount = Number(order.amount)
    return total + (Number.isFinite(amount) ? amount : 0)
  }, 0)

  const now = new Date()
  const currentHour = now.getHours()
  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 18
        ? "Good afternoon"
        : "Good evening"
  const displayName = session?.user.name?.trim() || "User"

  const currentPeriodStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const previousPeriodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const currentPeriodAmount = orders.reduce((total, order) => {
    const createdAt = new Date(order.createdAt)
    if (createdAt < currentPeriodStart || createdAt > now) return total

    const amount = Number(order.amount)
    return total + (Number.isFinite(amount) ? amount : 0)
  }, 0)

  const previousPeriodAmount = orders.reduce((total, order) => {
    const createdAt = new Date(order.createdAt)
    if (createdAt < previousPeriodStart || createdAt >= currentPeriodStart) {
      return total
    }

    const amount = Number(order.amount)
    return total + (Number.isFinite(amount) ? amount : 0)
  }, 0)

  const percentageChange =
    previousPeriodAmount === 0
      ? null
      : ((currentPeriodAmount - previousPeriodAmount) / previousPeriodAmount) *
        100

  const formattedTotal = formatRupiah(totalOrderAmount)

  const formattedPercentageChange =
    percentageChange === null
      ? "No prior-period comparison"
      : `${percentageChange >= 0 ? "+" : ""}${percentageChange.toFixed(1)}%`

  const currentPeriodOrderCount = orders.filter((order) => {
    const createdAt = new Date(order.createdAt)
    return createdAt >= currentPeriodStart && createdAt <= now
  }).length

  const previousPeriodOrderCount = orders.filter((order) => {
    const createdAt = new Date(order.createdAt)
    return createdAt >= previousPeriodStart && createdAt < currentPeriodStart
  }).length

  const orderCountPercentageChange =
    previousPeriodOrderCount === 0
      ? null
      : ((currentPeriodOrderCount - previousPeriodOrderCount) /
          previousPeriodOrderCount) *
        100

  const formattedOrderCountPercentageChange =
    orderCountPercentageChange === null
      ? "No prior-period comparison"
      : `${orderCountPercentageChange >= 0 ? "+" : ""}${orderCountPercentageChange.toFixed(1)}%`

  const averageOrderValue =
    orders.length === 0 ? 0 : totalOrderAmount / orders.length
  const currentPeriodAverageOrderValue =
    currentPeriodOrderCount === 0
      ? 0
      : currentPeriodAmount / currentPeriodOrderCount
  const previousPeriodAverageOrderValue =
    previousPeriodOrderCount === 0
      ? 0
      : previousPeriodAmount / previousPeriodOrderCount

  const averageOrderValuePercentageChange =
    previousPeriodAverageOrderValue === 0
      ? null
      : ((currentPeriodAverageOrderValue - previousPeriodAverageOrderValue) /
          previousPeriodAverageOrderValue) *
        100

  const formatCurrency = (amount: number) => formatRupiah(amount)

  const formattedAverageOrderValue = formatCurrency(averageOrderValue)
  const formattedAverageOrderValuePercentageChange =
    averageOrderValuePercentageChange === null
      ? "No prior-period comparison"
      : `${averageOrderValuePercentageChange >= 0 ? "+" : ""}${averageOrderValuePercentageChange.toFixed(1)}%`

  return (
    <div>
      <h1 className="text-2xl/8 font-semibold sm:text-xl/8">
        {greeting}, {displayName}
      </h1>
      <div className="mt-8">
        <h2 className="text-base/6 font-semibold sm:text-sm/6">Overview</h2>
      </div>
      <div className="mt-4 grid gap-8 sm:grid-cols-4">
        <div>
          <Separator className="w-full" />
          <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">
            Total order amount
          </div>
          <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
            {formattedTotal}
          </div>
          <div className="mt-3 text-sm/6 sm:text-xs/6">
            <span
              className={`inline-flex items-center gap-x-1.5 rounded-md px-1.5 py-0.5 text-sm/5 font-medium sm:text-xs/5 forced-colors:outline ${percentageChange === null ? "text-muted-foreground" : percentageChange >= 0 ? "text-lime-700 group-data-hover:bg-lime-400/30 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15" : "bg-pink-400/15 text-pink-700 group-data-hover:bg-pink-400/25 dark:bg-pink-400/10 dark:text-pink-400 dark:group-data-hover:bg-pink-400/20"}`}
            >
              {formattedPercentageChange}
            </span>
            <span className="ml-2 text-muted-foreground">from last month</span>
          </div>
        </div>
        <div>
          <Separator className="w-full" />
          <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">
            Average order value
          </div>
          <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
            {formattedAverageOrderValue}
          </div>
          <div className="mt-3 text-sm/6 sm:text-xs/6">
            <span
              className={`inline-flex items-center gap-x-1.5 rounded-md px-1.5 py-0.5 text-sm/5 font-medium sm:text-xs/5 forced-colors:outline ${averageOrderValuePercentageChange === null ? "text-muted-foreground" : averageOrderValuePercentageChange >= 0 ? "text-lime-700 group-data-hover:bg-lime-400/30 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15" : "bg-pink-400/15 text-pink-700 group-data-hover:bg-pink-400/25 dark:bg-pink-400/10 dark:text-pink-400 dark:group-data-hover:bg-pink-400/20"}`}
            >
              {formattedAverageOrderValuePercentageChange}
            </span>
            <span className="ml-2 text-muted-foreground">from last month</span>
          </div>
        </div>
        <div>
          <Separator className="w-full" />
          <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">
            Total orders
          </div>
          <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
            {orders.length}
          </div>
          <div className="mt-3 text-sm/6 sm:text-xs/6">
            <span
              className={`inline-flex items-center gap-x-1.5 rounded-md px-1.5 py-0.5 text-sm/5 font-medium sm:text-xs/5 forced-colors:outline ${orderCountPercentageChange === null ? "text-muted-foreground" : orderCountPercentageChange >= 0 ? "text-lime-700 group-data-hover:bg-lime-400/30 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-hover:bg-lime-400/15" : "bg-pink-400/15 text-pink-700 group-data-hover:bg-pink-400/25 dark:bg-pink-400/10 dark:text-pink-400 dark:group-data-hover:bg-pink-400/20"}`}
            >
              {formattedOrderCountPercentageChange}
            </span>
            <span className="ml-2 text-muted-foreground">from last month</span>
          </div>
        </div>
        <div>
          <Separator className="w-full" />
          <div className="mt-6 text-lg/6 font-medium sm:text-sm/6">Balance</div>
          <div className="mt-3 text-3xl/8 font-semibold sm:text-2xl/8">
            {formatRupiah(transactionTotals.income - transactionTotals.expense)}
          </div>
          <div className="mt-3 text-sm/6 sm:text-xs/6">
            <span className="text-muted-foreground">Income less expenses</span>
          </div>
        </div>
      </div>
      <div className="mt-14">
        <h2 className="text-base/7 font-semibold sm:text-sm/6">
          Recent orders
        </h2>
        <div className="mt-4">
          <DataTable orders={recentOrders} />
        </div>
      </div>
    </div>
  )
}
