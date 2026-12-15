"use client"

import * as React from "react"
import { PackageIcon, Search, UserIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { getCustomersFn } from "@/server/customer"
import { getOrdersFn } from "@/server/order"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar"
import { Spinner } from "./ui/spinner"

export function DashboardCommandWindow() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  const [customers, setCustomers] = React.useState<
    Awaited<ReturnType<typeof getCustomersFn>>
  >([])
  const [orders, setOrders] = React.useState<
    Awaited<ReturnType<typeof getOrdersFn>>
  >([])

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  React.useEffect(() => {
    if (!open || !query.trim() || loaded) return

    const loadResults = async () => {
      setLoading(true)
      const [customerResults, orderResults] = await Promise.all([
        getCustomersFn(),
        getOrdersFn(),
      ])
      setCustomers(customerResults)
      setOrders(orderResults)
      setLoading(false)
      setLoaded(true)
    }

    void loadResults()
  }, [open, query, loaded])

  const navigateTo = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <div>
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={
                  <button
                    className="cursor-pointer"
                    onClick={() => setOpen(true)}
                  />
                }
              >
                <Search />
                <span>Search</span>
                <CommandShortcut>⌘K</CommandShortcut>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <CommandDialog
        className={`${!query.trim() && "pb-1"}`}
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen)
          if (!nextOpen) setQuery("")
        }}
      >
        <Command>
          <CommandInput
            placeholder="Search something..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {query.trim() && (
              <>
                <CommandEmpty>
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <Spinner className="size-8" />
                    </div>
                  ) : (
                    "No results found."
                  )}
                </CommandEmpty>
                <CommandGroup heading="Customers">
                  {customers.map((customer) => (
                    <CommandItem
                      key={customer.id}
                      value={`${customer.name} ${customer.email} ${customer.phone} ${customer.address}`}
                      onSelect={() => navigateTo(`/customers/${customer.id}`)}
                    >
                      <UserIcon />
                      <div className="min-w-0">
                        <span className="block truncate">{customer.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {customer.email}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading="Orders">
                  {orders.map((order) => (
                    <CommandItem
                      key={order.id}
                      value={`${order.orderNumber} ${order.customer?.name ?? ""} ${order.isCompleted ? "Completed" : "Pending"} ${order.vehicle?.manufacturer?.name ?? ""} ${order.vehicle?.series?.name ?? ""}`}
                      onSelect={() => navigateTo(`/orders/${order.id}`)}
                    >
                      <PackageIcon />
                      <div className="min-w-0">
                        <span className="block truncate">
                          {order.orderNumber}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {order.customer?.name}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
