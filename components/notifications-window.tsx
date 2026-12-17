"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Bell, Check, CircleCheck } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { SidebarMenuButton } from "./ui/sidebar"

type NotificationItem = {
  id: string
  title: string
  message: string
  href: string
  readAt: string | null
  createdAt: string
}

export function NotificationsWindow() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [items, setItems] = React.useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let active = true
    const loadNotifications = async () => {
      try {
        const response = await fetch("/api/notifications", {
          cache: "no-store",
        })
        if (!response.ok) return
        const result = await response.json()
        if (!active) return
        setItems(result.items)
        setUnreadCount(result.unreadCount)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadNotifications()
    const interval = window.setInterval(() => {
      void loadNotifications()
    }, 30_000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [])

  async function markAsRead(id: string) {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    })
    if (!response.ok) return

    const readAt = new Date().toISOString()
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, readAt } : item))
    )
    setUnreadCount((current) => Math.max(0, current - 1))
  }

  async function openNotification(item: NotificationItem) {
    if (!item.readAt) await markAsRead(item.id)
    setOpen(false)
    router.push(item.href)
  }

  return (
    <>
      <SidebarMenuButton
        render={<button type="button" aria-label="Notifications" />}
        onClick={() => setOpen(true)}
      >
        <span className="relative inline-flex">
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-2 grid size-4 place-items-center rounded-full bg-destructive text-[10px] leading-none text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </span>
        <span>Notifications</span>
      </SidebarMenuButton>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[min(80vh,36rem)] scrollbar-none overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
            <DialogDescription>
              Updates for orders you manage.
            </DialogDescription>
          </DialogHeader>
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading notifications...
            </p>
          ) : items.length === 0 ? (
            <div className="grid justify-items-center gap-2 py-10 text-center">
              <Bell className="size-6 text-muted-foreground" />
              <p className="text-sm font-medium">You are all caught up</p>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-2 py-3">
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => void openNotification(item)}
                  >
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">
                        {item.title}
                      </span>
                      {!item.readAt && (
                        <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                      )}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {item.message}
                    </span>
                    <time className="mt-1 block text-xs text-muted-foreground">
                      {format(new Date(item.createdAt), "dd MMM yyyy, HH:mm")}
                    </time>
                  </button>
                  {!item.readAt && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Mark as read"
                      aria-label="Mark as read"
                      onClick={() => void markAsRead(item.id)}
                    >
                      <Check />
                    </Button>
                  )}
                  {item.readAt && (
                    <CircleCheck
                      className="mt-1 size-4 shrink-0 text-muted-foreground"
                      aria-label="Read"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
