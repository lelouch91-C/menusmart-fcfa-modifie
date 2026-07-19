import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar,
  decimal,
  boolean,
  json,
  index,
  foreignKey
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with additional fields for MenuSmart.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).notNull().unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "restaurant"]).default("restaurant").notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  isEmailVerified: boolean("isEmailVerified").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, (table) => ({
  emailIdx: index("email_idx").on(table.email),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Restaurants table - stores restaurant information
 */
export const restaurants = mysqlTable("restaurants", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  logo: varchar("logo", { length: 500 }),
  banner: varchar("banner", { length: 500 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  whatsapp: varchar("whatsapp", { length: 20 }),
  address: text("address"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  facebook: varchar("facebook", { length: 255 }),
  instagram: varchar("instagram", { length: 255 }),
  website: varchar("website", { length: 255 }),
  primaryColor: varchar("primaryColor", { length: 7 }).default("#000000"),
  secondaryColor: varchar("secondaryColor", { length: 7 }).default("#FFFFFF"),
  accentColor: varchar("accentColor", { length: 7 }).default("#FF6B6B"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("restaurant_userId_idx").on(table.userId),
  userIdFk: foreignKey({
    columns: [table.userId],
    foreignColumns: [users.id],
    name: "restaurant_userId_fk"
  }).onDelete("cascade"),
}));

export type Restaurant = typeof restaurants.$inferSelect;
export type InsertRestaurant = typeof restaurants.$inferInsert;

/**
 * Opening hours table - stores restaurant opening hours
 */
export const openingHours = mysqlTable("opening_hours", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  dayOfWeek: int("dayOfWeek").notNull(), // 0-6 (Sunday-Saturday)
  openTime: varchar("openTime", { length: 5 }), // HH:MM format
  closeTime: varchar("closeTime", { length: 5 }), // HH:MM format
  isClosed: boolean("isClosed").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("openingHours_restaurantId_idx").on(table.restaurantId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "openingHours_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type OpeningHours = typeof openingHours.$inferSelect;
export type InsertOpeningHours = typeof openingHours.$inferInsert;

/**
 * Categories table - product categories for restaurants
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 255 }),
  order: int("order").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("categories_restaurantId_idx").on(table.restaurantId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "categories_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Products table - menu items
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  categoryId: int("categoryId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  image: varchar("image", { length: 500 }),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  promotionalPrice: decimal("promotionalPrice", { precision: 10, scale: 2 }),
  preparationTime: int("preparationTime"), // in minutes
  calories: int("calories"),
  ingredients: text("ingredients"), // JSON array
  allergens: text("allergens"), // JSON array
  isAvailable: boolean("isAvailable").default(true),
  isNew: boolean("isNew").default(false),
  isPopular: boolean("isPopular").default(false),
  isOutOfStock: boolean("isOutOfStock").default(false),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("products_restaurantId_idx").on(table.restaurantId),
  categoryIdIdx: index("products_categoryId_idx").on(table.categoryId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "products_restaurantId_fk"
  }).onDelete("cascade"),
  categoryIdFk: foreignKey({
    columns: [table.categoryId],
    foreignColumns: [categories.id],
    name: "products_categoryId_fk"
  }).onDelete("cascade"),
}));

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Product options table - supplements, sizes, sauces, etc.
 */
export const productOptions = mysqlTable("product_options", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  name: varchar("name", { length: 255 }).notNull(), // e.g., "Size", "Sauce", "Extra"
  type: mysqlEnum("type", ["supplement", "size", "drink", "sauce", "choice"]).notNull(),
  isRequired: boolean("isRequired").default(false),
  allowMultiple: boolean("allowMultiple").default(false),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  productIdIdx: index("productOptions_productId_idx").on(table.productId),
  productIdFk: foreignKey({
    columns: [table.productId],
    foreignColumns: [products.id],
    name: "productOptions_productId_fk"
  }).onDelete("cascade"),
}));

export type ProductOption = typeof productOptions.$inferSelect;
export type InsertProductOption = typeof productOptions.$inferInsert;

/**
 * Product option values table - individual choices for options
 */
export const productOptionValues = mysqlTable("product_option_values", {
  id: int("id").autoincrement().primaryKey(),
  optionId: int("optionId").notNull(),
  value: varchar("value", { length: 255 }).notNull(),
  additionalPrice: decimal("additionalPrice", { precision: 10, scale: 2 }).default("0"),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  optionIdIdx: index("productOptionValues_optionId_idx").on(table.optionId),
  optionIdFk: foreignKey({
    columns: [table.optionId],
    foreignColumns: [productOptions.id],
    name: "productOptionValues_optionId_fk"
  }).onDelete("cascade"),
}));

export type ProductOptionValue = typeof productOptionValues.$inferSelect;
export type InsertProductOptionValue = typeof productOptionValues.$inferInsert;

/**
 * Orders table - customer orders
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  orderNumber: varchar("orderNumber", { length: 50 }).notNull().unique(),
  customerName: varchar("customerName", { length: 255 }),
  customerPhone: varchar("customerPhone", { length: 20 }),
  customerEmail: varchar("customerEmail", { length: 320 }),
  items: text("items").notNull(), // JSON array of order items
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  orderType: mysqlEnum("orderType", ["whatsapp", "onsite", "takeaway", "delivery"]).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"]).default("pending"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("orders_restaurantId_idx").on(table.restaurantId),
  orderNumberIdx: index("orders_orderNumber_idx").on(table.orderNumber),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "orders_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * QR Codes table - tracks generated QR codes for restaurants
 */
export const qrCodes = mysqlTable("qr_codes", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  code: varchar("code", { length: 500 }).notNull(),
  format: mysqlEnum("format", ["svg", "png", "pdf"]).notNull(),
  scans: int("scans").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("qrCodes_restaurantId_idx").on(table.restaurantId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "qrCodes_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type QRCode = typeof qrCodes.$inferSelect;
export type InsertQRCode = typeof qrCodes.$inferInsert;

/**
 * Menu visits table - tracks visits to public menus
 */
export const menuVisits = mysqlTable("menu_visits", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  visitorId: varchar("visitorId", { length: 64 }), // Anonymous visitor ID
  userAgent: text("userAgent"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("menuVisits_restaurantId_idx").on(table.restaurantId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "menuVisits_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type MenuVisit = typeof menuVisits.$inferSelect;
export type InsertMenuVisit = typeof menuVisits.$inferInsert;

/**
 * Subscriptions table - restaurant subscription plans
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull().unique(),
  plan: mysqlEnum("plan", ["free", "premium", "business"]).default("free"),
  billingCycle: mysqlEnum("billingCycle", ["monthly", "annual"]).default("monthly"),
  price: decimal("price", { precision: 10, scale: 2 }).default("0"),
  maxProducts: int("maxProducts").default(50),
  maxCategories: int("maxCategories").default(10),
  hasAnalytics: boolean("hasAnalytics").default(false),
  hasCustomDomain: boolean("hasCustomDomain").default(false),
  hasAdvancedReports: boolean("hasAdvancedReports").default(false),
  startDate: timestamp("startDate").defaultNow(),
  endDate: timestamp("endDate"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("subscriptions_restaurantId_idx").on(table.restaurantId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "subscriptions_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Payments table - tracks subscription payments
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  subscriptionId: int("subscriptionId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD"),
  paymentMethod: mysqlEnum("paymentMethod", ["stripe", "mtn", "orange", "manual"]).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending"),
  transactionId: varchar("transactionId", { length: 255 }),
  metadata: text("metadata"), // JSON
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("payments_restaurantId_idx").on(table.restaurantId),
  subscriptionIdIdx: index("payments_subscriptionId_idx").on(table.subscriptionId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "payments_restaurantId_fk"
  }).onDelete("cascade"),
  subscriptionIdFk: foreignKey({
    columns: [table.subscriptionId],
    foreignColumns: [subscriptions.id],
    name: "payments_subscriptionId_fk"
  }).onDelete("cascade"),
}));

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Admin logs table - tracks admin actions
 */
export const adminLogs = mysqlTable("admin_logs", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entityType", { length: 100 }),
  entityId: int("entityId"),
  details: text("details"), // JSON
  ipAddress: varchar("ipAddress", { length: 45 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  adminIdIdx: index("adminLogs_adminId_idx").on(table.adminId),
  adminIdFk: foreignKey({
    columns: [table.adminId],
    foreignColumns: [users.id],
    name: "adminLogs_adminId_fk"
  }).onDelete("cascade"),
}));

export type AdminLog = typeof adminLogs.$inferSelect;
export type InsertAdminLog = typeof adminLogs.$inferInsert;

/**
 * Notifications table - stores notifications for restaurants
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  type: mysqlEnum("type", ["new_order", "product_out_of_stock", "new_registration", "payment_received", "subscription_expiring"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  data: text("data"), // JSON
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  restaurantIdIdx: index("notifications_restaurantId_idx").on(table.restaurantId),
  restaurantIdFk: foreignKey({
    columns: [table.restaurantId],
    foreignColumns: [restaurants.id],
    name: "notifications_restaurantId_fk"
  }).onDelete("cascade"),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
