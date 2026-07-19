import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

const RestaurantUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  facebook: z.string().optional(),
  instagram: z.string().optional(),
  website: z.string().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  accentColor: z.string().optional(),
  logo: z.string().optional(),
  banner: z.string().optional(),
}).strict();

const CategorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().optional(),
});

const ProductSchema = z.object({
  categoryId: z.number(),
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().min(0),
  promotionalPrice: z.number().min(0).optional(),
  image: z.string().optional(),
  preparationTime: z.number().optional(),
  calories: z.number().optional(),
  ingredients: z.string().optional(),
  allergens: z.string().optional(),
  isNew: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  isOutOfStock: z.boolean().optional(),
});

const OrderSchema = z.object({
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerEmail: z.string().email().optional(),
  items: z.string(), // JSON stringified
  totalPrice: z.number().min(0),
  orderType: z.enum(["whatsapp", "onsite", "takeaway", "delivery"]),
  notes: z.string().optional(),
});

const OpeningHoursSchema = z.array(z.object({
  dayOfWeek: z.number().min(0).max(6),
  openTime: z.string().optional(),
  closeTime: z.string().optional(),
  isClosed: z.boolean().optional(),
}));

// ============================================================================
// RESTAURANT ROUTER
// ============================================================================

const restaurantRouter = router({
  // Get current user's restaurant
  me: protectedProcedure.query(async ({ ctx }) => {
    const restaurant = await db.getRestaurantByUserId(ctx.user.id);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }
    return restaurant;
  }),

  // Get restaurant by ID (public)
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await db.getRestaurantById(input.id);
    }),

  // Update restaurant profile
  update: protectedProcedure
    .input(RestaurantUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      const updateData: any = { ...input };
      if (input.latitude !== undefined) updateData.latitude = input.latitude.toString();
      if (input.longitude !== undefined) updateData.longitude = input.longitude.toString();

      await db.updateRestaurant(restaurant.id, updateData);
      return await db.getRestaurantById(restaurant.id);
    }),

  // Get opening hours
  getOpeningHours: protectedProcedure.query(async ({ ctx }) => {
    const restaurant = await db.getRestaurantByUserId(ctx.user.id);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }

    return await db.getOpeningHours(restaurant.id);
  }),

  // Set opening hours
  setOpeningHours: protectedProcedure
    .input(OpeningHoursSchema)
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      await db.setOpeningHours(restaurant.id, input);
      return await db.getOpeningHours(restaurant.id);
    }),
});

// ============================================================================
// CATEGORY ROUTER
// ============================================================================

const categoryRouter = router({
  // Get all categories for restaurant
  list: protectedProcedure.query(async ({ ctx }) => {
    const restaurant = await db.getRestaurantByUserId(ctx.user.id);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }

    return await db.getCategoriesByRestaurant(restaurant.id);
  }),

  // Create category
  create: protectedProcedure
    .input(CategorySchema)
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      await db.createCategory({
        restaurantId: restaurant.id,
        ...input,
      });

      return await db.getCategoriesByRestaurant(restaurant.id);
    }),

  // Update category
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      ...CategorySchema.shape,
    }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      const { id, ...data } = input;
      await db.updateCategory(id, data);

      return await db.getCategoriesByRestaurant(restaurant.id);
    }),

  // Delete category
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      await db.deleteCategory(input.id);

      return await db.getCategoriesByRestaurant(restaurant.id);
    }),
});

// ============================================================================
// PRODUCT ROUTER
// ============================================================================

const productRouter = router({
  // Get all products for restaurant
  list: protectedProcedure.query(async ({ ctx }) => {
    const restaurant = await db.getRestaurantByUserId(ctx.user.id);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }

    return await db.getProductsByRestaurant(restaurant.id);
  }),

  // Get products by category (public)
  getByCategory: publicProcedure
    .input(z.object({ categoryId: z.number() }))
    .query(async ({ input }) => {
      return await db.getProductsByCategory(input.categoryId);
    }),

  // Create product
  create: protectedProcedure
    .input(ProductSchema)
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      await db.createProduct({
        restaurantId: restaurant.id,
        ...input,
      });

      return await db.getProductsByRestaurant(restaurant.id);
    }),

  // Update product
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      categoryId: z.number().optional(),
      name: z.string().min(1).optional(),
      description: z.string().optional(),
      price: z.number().min(0).optional(),
      promotionalPrice: z.number().min(0).optional(),
      image: z.string().optional(),
      preparationTime: z.number().optional(),
      calories: z.number().optional(),
      ingredients: z.string().optional(),
      allergens: z.string().optional(),
      isNew: z.boolean().optional(),
      isPopular: z.boolean().optional(),
      isOutOfStock: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      const { id, price, promotionalPrice, ...data } = input;
      const updateData: any = { ...data };
      if (price !== undefined) updateData.price = price.toString();
      if (promotionalPrice !== undefined) updateData.promotionalPrice = promotionalPrice.toString();

      await db.updateProduct(id, updateData);

      return await db.getProductsByRestaurant(restaurant.id);
    }),

  // Delete product
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      await db.deleteProduct(input.id);

      return await db.getProductsByRestaurant(restaurant.id);
    }),

  // Get product details
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await db.getProductById(input.id);
    }),
});

// ============================================================================
// ORDER ROUTER
// ============================================================================

const orderRouter = router({
  // Get all orders for restaurant
  list: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      return await db.getOrdersByRestaurant(restaurant.id, input.limit);
    }),

  // Create order
  create: publicProcedure
    .input(z.object({
      restaurantId: z.number(),
      customerName: z.string().optional(),
      customerPhone: z.string().optional(),
      customerEmail: z.string().email().optional(),
      items: z.string(),
      totalPrice: z.number().min(0),
      orderType: z.enum(["whatsapp", "onsite", "takeaway", "delivery"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const { restaurantId, ...orderData } = input;

      await db.createOrder({
        restaurantId,
        orderNumber,
        ...orderData,
      });

      // Create notification for restaurant
      await db.createNotification({
        restaurantId: input.restaurantId,
        type: "new_order",
        title: "Nouvelle commande",
        message: `Commande ${orderNumber} reçue`,
        data: JSON.stringify({ orderNumber, orderType: input.orderType }),
      });

      return { orderNumber, success: true };
    }),

  // Update order status
  updateStatus: protectedProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["pending", "confirmed", "preparing", "ready", "completed", "cancelled"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      await db.updateOrder(input.id, { status: input.status });

      return await db.getOrderById(input.id);
    }),
});

// ============================================================================
// SUBSCRIPTION ROUTER
// ============================================================================

const subscriptionRouter = router({
  // Get subscription
  me: protectedProcedure.query(async ({ ctx }) => {
    const restaurant = await db.getRestaurantByUserId(ctx.user.id);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }

    return await db.getSubscriptionByRestaurant(restaurant.id);
  }),

  // Upgrade subscription
  upgrade: protectedProcedure
    .input(z.object({
      plan: z.enum(["free", "premium", "business"]),
      billingCycle: z.enum(["monthly", "annual"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      const subscription = await db.getSubscriptionByRestaurant(restaurant.id);
      if (!subscription) {
        throw new Error("Subscription not found");
      }

      const prices: Record<string, Record<string, number>> = {
        free: { monthly: 0, annual: 0 },
        premium: { monthly: 29, annual: 290 },
        business: { monthly: 99, annual: 990 },
      };

      const price = prices[input.plan][input.billingCycle];

      await db.updateSubscription(subscription.id, {
        plan: input.plan,
        billingCycle: input.billingCycle,
        price: price.toString(),
      });

      return await db.getSubscriptionByRestaurant(restaurant.id);
    }),
});

// ============================================================================
// NOTIFICATION ROUTER
// ============================================================================

const notificationRouter = router({
  // Get notifications
  list: protectedProcedure
    .input(z.object({ unreadOnly: z.boolean().optional() }))
    .query(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      return await db.getNotificationsByRestaurant(restaurant.id, input.unreadOnly);
    }),

  // Mark as read
  markAsRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.markNotificationAsRead(input.id);
      return { success: true };
    }),
});

// ============================================================================
// MENU ROUTER (Public)
// ============================================================================

const menuRouter = router({
  // Get public menu for restaurant
  getMenu: publicProcedure
    .input(z.object({ restaurantId: z.number() }))
    .query(async ({ input }) => {
      const restaurant = await db.getRestaurantById(input.restaurantId);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      const categories = await db.getCategoriesByRestaurant(input.restaurantId);

      const categoriesWithProducts = await Promise.all(
        categories.map(async (cat) => ({
          ...cat,
          products: await db.getProductsByCategory(cat.id),
        }))
      );

      return {
        restaurant,
        categories: categoriesWithProducts,
      };
    }),

  // Track menu visit
  trackVisit: publicProcedure
    .input(z.object({
      restaurantId: z.number(),
      visitorId: z.string().optional(),
      userAgent: z.string().optional(),
      ipAddress: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      await db.trackMenuVisit(
        input.restaurantId,
        input.visitorId,
        input.userAgent,
        input.ipAddress
      );
      return { success: true };
    }),
});

// ============================================================================
// QR CODE ROUTER
// ============================================================================

const qrCodeRouter = router({
  // Get QR codes for restaurant
  list: protectedProcedure.query(async ({ ctx }) => {
    const restaurant = await db.getRestaurantByUserId(ctx.user.id);
    if (!restaurant) {
      throw new Error("Restaurant not found");
    }

    return await db.getQRCodesByRestaurant(restaurant.id);
  }),

  // Generate QR code
  generate: protectedProcedure
    .input(z.object({
      format: z.enum(["svg", "png", "pdf"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      // Generate QR code URL (would use qrcode library in production)
      const qrUrl = `https://menusmart.app/menu/${restaurant.id}`;
      const code = `data:image/${input.format};base64,placeholder`; // Placeholder

      await db.createQRCode({
        restaurantId: restaurant.id,
        code,
        format: input.format,
      });

      return { code, format: input.format };
    }),
});

// ============================================================================
// STATISTICS ROUTER
// ============================================================================

const statisticsRouter = router({
  // Get dashboard statistics
  dashboard: protectedProcedure
    .input(z.object({
      period: z.enum(["day", "week", "month", "year"]).optional(),
    }))
    .query(async ({ ctx, input }) => {
      const restaurant = await db.getRestaurantByUserId(ctx.user.id);
      if (!restaurant) {
        throw new Error("Restaurant not found");
      }

      // Calculate date range based on period
      const now = new Date();
      let startDate = new Date();

      switch (input.period) {
        case "day":
          startDate.setDate(now.getDate() - 1);
          break;
        case "week":
          startDate.setDate(now.getDate() - 7);
          break;
        case "month":
          startDate.setMonth(now.getMonth() - 1);
          break;
        case "year":
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        default:
          startDate.setDate(now.getDate() - 7); // Default to week
      }

      const menuVisits = await db.getMenuVisitCount(restaurant.id, startDate, now);
      const orders = await db.getOrdersByRestaurant(restaurant.id, 1000);

      const ordersInPeriod = orders.filter(
        (o) => new Date(o.createdAt) >= startDate && new Date(o.createdAt) <= now
      );

      const totalRevenue = ordersInPeriod.reduce(
        (sum, o) => sum + parseFloat(o.totalPrice.toString()),
        0
      );

      return {
        menuVisits,
        totalOrders: ordersInPeriod.length,
        totalRevenue,
        period: input.period || "week",
      };
    }),
});

// ============================================================================
// AUTH ROUTER
// ============================================================================

const authRouter = router({
  me: publicProcedure.query((opts) => opts.ctx.user),

  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return {
      success: true,
    } as const;
  }),
});

// ============================================================================
// MAIN ROUTER
// ============================================================================

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  restaurant: restaurantRouter,
  category: categoryRouter,
  product: productRouter,
  order: orderRouter,
  subscription: subscriptionRouter,
  notification: notificationRouter,
  menu: menuRouter,
  qrCode: qrCodeRouter,
  statistics: statisticsRouter,
});

export type AppRouter = typeof appRouter;
