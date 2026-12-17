import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => new Date())
    .notNull(),
})

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)]
)

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)]
)

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export const customer = pgTable("customer", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  address: text("address").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export type InsertCustomer = typeof customer.$inferInsert
export type Customer = typeof customer.$inferSelect

export const order = pgTable(
  "order",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orderNumber: varchar("order_number", { length: 255 }).notNull(),
    customerId: varchar("customer_id", { length: 255 })
      .notNull()
      .references(() => customer.id, { onDelete: "cascade" }),
    vehicleId: varchar("vehicle_id", { length: 255 })
      .notNull()
      .references(() => vehicle.id, { onDelete: "cascade" }),
    plateNumber: varchar("plate_number").notNull(),
    isCompleted: boolean("is_completed").default(false).notNull(),
    amount: numeric("amount", { precision: 18, scale: 0 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [uniqueIndex("order_order_number_idx").on(table.orderNumber)]
)

export type InsertOrder = typeof order.$inferInsert
export type Order = typeof order.$inferSelect

export const paymentLink = pgTable(
  "payment_link",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    tokenCiphertext: text("token_ciphertext"),
    amount: numeric("amount", { precision: 18, scale: 0 }).notNull(),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    expiresAt: timestamp("expires_at").notNull(),
    revokedAt: timestamp("revoked_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("payment_link_order_id_idx").on(table.orderId)]
)

export type InsertPaymentLink = typeof paymentLink.$inferInsert
export type PaymentLink = typeof paymentLink.$inferSelect

export const paymentAttempt = pgTable(
  "payment_attempt",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    paymentLinkId: text("payment_link_id").references(() => paymentLink.id, {
      onDelete: "set null",
    }),
    providerOrderId: varchar("provider_order_id", { length: 255 })
      .notNull()
      .unique(),
    providerTransactionId: varchar("provider_transaction_id", {
      length: 255,
    }).unique(),
    amount: numeric("amount", { precision: 18, scale: 0 }).notNull(),
    status: varchar("status", { length: 32 }).notNull().default("initiating"),
    snapToken: text("snap_token"),
    redirectUrl: text("redirect_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("payment_attempt_order_id_idx").on(table.orderId),
    uniqueIndex("payment_attempt_active_order_idx")
      .on(table.orderId)
      .where(sql`${table.status} in ('initiating', 'pending')`),
  ]
)

export type InsertPaymentAttempt = typeof paymentAttempt.$inferInsert
export type PaymentAttempt = typeof paymentAttempt.$inferSelect

export const notification = pgTable(
  "notification",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    paymentAttemptId: text("payment_attempt_id")
      .notNull()
      .references(() => paymentAttempt.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 50 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    href: text("href").notNull(),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("notification_user_read_created_idx").on(
      table.userId,
      table.readAt,
      table.createdAt
    ),
    uniqueIndex("notification_payment_attempt_type_idx").on(
      table.paymentAttemptId,
      table.type
    ),
  ]
)

export type InsertNotification = typeof notification.$inferInsert
export type Notification = typeof notification.$inferSelect

export const product = pgTable(
  "product",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 255 }).notNull(),
    sku: varchar("sku", { length: 100 }).notNull(),
    price: numeric("price", { precision: 18, scale: 0 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("product_sku_idx").on(table.sku),
    index("product_name_idx").on(table.name),
  ]
)

export type InsertProduct = typeof product.$inferInsert
export type Product = typeof product.$inferSelect

export const orderItem = pgTable(
  "order_item",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    orderId: text("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => product.id),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 18, scale: 0 }).notNull(),
    lineTotal: numeric("line_total", { precision: 18, scale: 0 }).notNull(),
  },
  (table) => [
    index("order_item_order_id_idx").on(table.orderId),
    index("order_item_product_id_idx").on(table.productId),
    uniqueIndex("order_item_order_product_idx").on(
      table.orderId,
      table.productId
    ),
  ]
)

export type InsertOrderItem = typeof orderItem.$inferInsert
export type OrderItem = typeof orderItem.$inferSelect

export const vehicle = pgTable("vehicle", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  manufacturerId: varchar("manufaturer_id")
    .notNull()
    .references(() => manufacturer.id, { onDelete: "cascade" }),
  seriesId: varchar("series_id")
    .notNull()
    .references(() => series.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const manufacturer = pgTable("manufacturer", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const series = pgTable("series", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export const transactionType = pgEnum("transaction_type", ["income", "expense"])

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: transactionType("type").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("transactions_type_idx").on(t.type),
    check("transactions_amount_positive", sql`${t.amount} > 0`),
  ]
)

export type InsertTransaction = typeof transactions.$inferInsert
export type Transaction = typeof transactions.$inferSelect

export const schema = {
  customer,
  order,
  paymentLink,
  paymentAttempt,
  notification,
  product,
  orderItem,
  vehicle,
  manufacturer,
  series,
  user,
  account,
  session,
  verification,
  transactions,
}
