import { eq, and, desc, asc, like, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  restaurants,
  categories,
  products,
  orders,
  subscriptions,
  notifications,
  menuVisits,
  qrCodes,
  openingHours,
  productOptions,
  productOptionValues,
  payments,
  adminLogs
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// USER OPERATIONS
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  if (!user.email) {
    throw new Error("User email is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
      email: user.email,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// RESTAURANT OPERATIONS
// ============================================================================

export async function createRestaurant(data: {
  userId: number;
  name: string;
  email?: string;
  phone?: string;
  description?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(restaurants).values({
    userId: data.userId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    description: data.description,
  });

  return result;
}

export async function getRestaurantByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getRestaurantById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(restaurants).where(eq(restaurants.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateRestaurant(id: number, data: Partial<typeof restaurants.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(restaurants).set(data).where(eq(restaurants.id, id));
}

// ============================================================================
// CATEGORY OPERATIONS
// ============================================================================

export async function createCategory(data: {
  restaurantId: number;
  name: string;
  description?: string;
  icon?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(categories).values(data);
}

export async function getCategoriesByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(categories)
    .where(eq(categories.restaurantId, restaurantId))
    .orderBy(asc(categories.order));
}

export async function updateCategory(id: number, data: Partial<typeof categories.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(categories).where(eq(categories.id, id));
}

// ============================================================================
// PRODUCT OPERATIONS
// ============================================================================

export async function createProduct(data: {
  restaurantId: number;
  categoryId: number;
  name: string;
  description?: string;
  price: number | string;
  promotionalPrice?: number | string;
  image?: string;
  preparationTime?: number;
  calories?: number;
  ingredients?: string;
  allergens?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(products).values([{
    ...data,
    price: typeof data.price === 'number' ? data.price.toString() : data.price,
    promotionalPrice: data.promotionalPrice ? (typeof data.promotionalPrice === 'number' ? data.promotionalPrice.toString() : data.promotionalPrice) : undefined,
  }]);
}

export async function getProductsByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(products)
    .where(eq(products.categoryId, categoryId))
    .orderBy(asc(products.order));
}

export async function getProductsByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(products)
    .where(eq(products.restaurantId, restaurantId))
    .orderBy(asc(products.order));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateProduct(id: number, data: Partial<typeof products.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(products).where(eq(products.id, id));
}

// ============================================================================
// ORDER OPERATIONS
// ============================================================================

export async function createOrder(data: {
  restaurantId: number;
  orderNumber: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  items: string; // JSON
  totalPrice: number | string;
  orderType: "whatsapp" | "onsite" | "takeaway" | "delivery";
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(orders).values([{
    ...data,
    totalPrice: typeof data.totalPrice === 'number' ? data.totalPrice.toString() : data.totalPrice,
  }]);
}

export async function getOrdersByRestaurant(restaurantId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(orders)
    .where(eq(orders.restaurantId, restaurantId))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateOrder(id: number, data: Partial<typeof orders.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(orders).set(data).where(eq(orders.id, id));
}

// ============================================================================
// SUBSCRIPTION OPERATIONS
// ============================================================================

export async function createSubscription(restaurantId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(subscriptions).values({
    restaurantId,
    plan: "free",
    billingCycle: "monthly",
  });
}

export async function getSubscriptionByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.restaurantId, restaurantId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateSubscription(id: number, data: Partial<typeof subscriptions.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(subscriptions).set(data).where(eq(subscriptions.id, id));
}

// ============================================================================
// MENU VISIT TRACKING
// ============================================================================

export async function trackMenuVisit(restaurantId: number, visitorId?: string, userAgent?: string, ipAddress?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(menuVisits).values({
    restaurantId,
    visitorId,
    userAgent,
    ipAddress,
  });
}

export async function getMenuVisitCount(restaurantId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return 0;

  const conditions = [eq(menuVisits.restaurantId, restaurantId)];

  if (startDate && endDate) {
    conditions.push(gte(menuVisits.createdAt, startDate));
    conditions.push(lte(menuVisits.createdAt, endDate));
  }

  const result = await db
    .select()
    .from(menuVisits)
    .where(and(...conditions));

  return result.length;
}

// ============================================================================
// QR CODE OPERATIONS
// ============================================================================

export async function createQRCode(data: {
  restaurantId: number;
  code: string;
  format: "svg" | "png" | "pdf";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(qrCodes).values(data);
}

export async function getQRCodesByRestaurant(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.restaurantId, restaurantId))
    .orderBy(desc(qrCodes.createdAt));
}

export async function incrementQRCodeScans(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const qr = await db.select().from(qrCodes).where(eq(qrCodes.id, id)).limit(1);
  if (qr.length === 0) return;

  return await db
    .update(qrCodes)
    .set({ scans: (qr[0].scans || 0) + 1 })
    .where(eq(qrCodes.id, id));
}

// ============================================================================
// NOTIFICATION OPERATIONS
// ============================================================================

export async function createNotification(data: {
  restaurantId: number;
  type: "new_order" | "product_out_of_stock" | "new_registration" | "payment_received" | "subscription_expiring";
  title: string;
  message?: string;
  data?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(notifications).values(data);
}

export async function getNotificationsByRestaurant(restaurantId: number, unreadOnly = false) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(notifications.restaurantId, restaurantId)];

  if (unreadOnly) {
    conditions.push(eq(notifications.isRead, false));
  }

  return await db
    .select()
    .from(notifications)
    .where(and(...conditions))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
}

// ============================================================================
// OPENING HOURS OPERATIONS
// ============================================================================

export async function setOpeningHours(restaurantId: number, hours: Array<{
  dayOfWeek: number;
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete existing hours
  await db.delete(openingHours).where(eq(openingHours.restaurantId, restaurantId));

  // Insert new hours
  return await db.insert(openingHours).values(
    hours.map(h => ({
      restaurantId,
      ...h,
    }))
  );
}

export async function getOpeningHours(restaurantId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(openingHours)
    .where(eq(openingHours.restaurantId, restaurantId))
    .orderBy(asc(openingHours.dayOfWeek));
}

// ============================================================================
// PRODUCT OPTIONS OPERATIONS
// ============================================================================

export async function createProductOption(data: {
  productId: number;
  name: string;
  type: "supplement" | "size" | "drink" | "sauce" | "choice";
  isRequired?: boolean;
  allowMultiple?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(productOptions).values(data);
}

export async function getProductOptions(productId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(productOptions)
    .where(eq(productOptions.productId, productId))
    .orderBy(asc(productOptions.order));
}

export async function createProductOptionValue(data: {
  optionId: number;
  value: string;
  additionalPrice?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(productOptionValues).values({
    optionId: data.optionId,
    value: data.value,
    additionalPrice: data.additionalPrice || "0",
  });
}

export async function getProductOptionValues(optionId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(productOptionValues)
    .where(eq(productOptionValues.optionId, optionId))
    .orderBy(asc(productOptionValues.order));
}

// ============================================================================
// ADMIN LOG OPERATIONS
// ============================================================================

export async function createAdminLog(data: {
  adminId: number;
  action: string;
  entityType?: string;
  entityId?: number;
  details?: string;
  ipAddress?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(adminLogs).values(data);
}

export async function getAdminLogs(limit = 100) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(adminLogs)
    .orderBy(desc(adminLogs.createdAt))
    .limit(limit);
}
