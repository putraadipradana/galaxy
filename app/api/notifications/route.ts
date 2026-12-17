import { and, count, desc, eq, isNull } from "drizzle-orm"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { notification } from "@/lib/db/schema"

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userId = session.user.id
  const [unread] = await db
    .select({ value: count() })
    .from(notification)
    .where(and(eq(notification.userId, userId), isNull(notification.readAt)))
  const items = await db
    .select({
      id: notification.id,
      title: notification.title,
      message: notification.message,
      href: notification.href,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
    })
    .from(notification)
    .where(eq(notification.userId, userId))
    .orderBy(desc(notification.createdAt))
    .limit(30)

  return NextResponse.json(
    { unreadCount: unread?.value ?? 0, items },
    { headers: { "Cache-Control": "no-store, private" } }
  )
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
  if (
    !payload ||
    typeof payload !== "object" ||
    !("id" in payload) ||
    typeof payload.id !== "string"
  ) {
    return NextResponse.json({ error: "Invalid notification" }, { status: 400 })
  }

  await db
    .update(notification)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notification.id, payload.id),
        eq(notification.userId, session.user.id),
        isNull(notification.readAt)
      )
    )

  return NextResponse.json({ success: true })
}
