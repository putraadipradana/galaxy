import { sql } from "drizzle-orm"
import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core"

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

export const order = pgTable("order", {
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
  statusId: varchar("status_id", { length: 255 })
    .notNull()
    .references(() => status.id, { onDelete: "cascade" }),
  amount: varchar("amount", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})

export type InsertOrder = typeof order.$inferInsert
export type Order = typeof order.$inferSelect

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

export const status = pgTable("status", {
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

export const schema = { customer, order }
