import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc, asc, sql, gte, lte, and, like } from "drizzle-orm";
import { authMiddleware, requireAdmin } from "../middleware/auth";

export const adminRoute = new Hono()
  .use("*", authMiddleware)
  .use("*", requireAdmin)

  // ── Dashboard Stats ──────────────────────────────────────────────────────
  .get("/stats", async (c) => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalRevenue] = await db.select({ sum: sql<number>`COALESCE(SUM(total),0)` }).from(schema.orders).where(eq(schema.orders.paymentStatus, "paid"));
    const [todayRevenue] = await db.select({ sum: sql<number>`COALESCE(SUM(total),0)` }).from(schema.orders).where(and(eq(schema.orders.paymentStatus, "paid"), gte(schema.orders.createdAt, todayStart)));
    const [monthRevenue] = await db.select({ sum: sql<number>`COALESCE(SUM(total),0)` }).from(schema.orders).where(and(eq(schema.orders.paymentStatus, "paid"), gte(schema.orders.createdAt, monthStart)));
    const [todayOrders] = await db.select({ count: sql<number>`count(*)` }).from(schema.orders).where(gte(schema.orders.createdAt, todayStart));
    const [monthOrders] = await db.select({ count: sql<number>`count(*)` }).from(schema.orders).where(gte(schema.orders.createdAt, monthStart));
    const [totalOrders] = await db.select({ count: sql<number>`count(*)` }).from(schema.orders);
    const [totalCustomers] = await db.select({ count: sql<number>`count(*)` }).from(schema.users).where(eq(schema.users.role, "customer"));
    const [totalProducts] = await db.select({ count: sql<number>`count(*)` }).from(schema.products).where(eq(schema.products.isActive, true));

    const avgTicket = totalOrders.count > 0 ? (totalRevenue.sum / totalOrders.count) : 0;

    return c.json({
      totalRevenue: totalRevenue.sum,
      todayRevenue: todayRevenue.sum,
      monthRevenue: monthRevenue.sum,
      todayOrders: todayOrders.count,
      monthOrders: monthOrders.count,
      totalOrders: totalOrders.count,
      totalCustomers: totalCustomers.count,
      totalProducts: totalProducts.count,
      avgTicket,
    }, 200);
  })

  // ── Products CRUD ────────────────────────────────────────────────────────
  .get("/products", async (c) => {
    const { search, page, limit } = c.req.query();
    const pageNum = parseInt(page ?? "1");
    const limitNum = parseInt(limit ?? "20");
    const offset = (pageNum - 1) * limitNum;
    const { showAll } = c.req.query();
    const baseCondition = showAll === "1" ? undefined : eq(schema.products.isActive, true);
    const where = search
      ? (baseCondition ? and(baseCondition, like(schema.products.name, `%${search}%`)) : like(schema.products.name, `%${search}%`))
      : baseCondition;
    const [products, countResult] = await Promise.all([
      db.select().from(schema.products).where(where).orderBy(desc(schema.products.createdAt)).limit(limitNum).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(schema.products).where(where),
    ]);
    return c.json({
      products: products.map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") })),
      total: countResult[0]?.count ?? 0,
      page: pageNum, limit: limitNum,
    }, 200);
  })
  .post("/products", async (c) => {
    const body = await c.req.json();
    const pixPrice = body.pixPrice ?? body.price * 0.95;
    const toJson = (v: any) => typeof v === "string" ? v : JSON.stringify(v ?? []);
    const sizesArr = typeof body.sizes === "string" ? JSON.parse(body.sizes || "[]") : (body.sizes ?? []);
    const { id: _id, createdAt: _ca, updatedAt: _ua, soldCount: _sc, viewCount: _vc, ...rest } = body;
    void _id; void _ca; void _ua; void _sc; void _vc;
    const [product] = await db.insert(schema.products).values({
      ...rest,
      pixPrice,
      images: toJson(body.images),
      sizes: toJson(body.sizes),
      tags: toJson(body.tags),
      totalStock: sizesArr.reduce((acc: number, s: any) => acc + (Number(s.stock) || 0), 0),
    }).returning();
    return c.json({ product }, 201);
  })
  .put("/products/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const toJson = (v: any) => typeof v === "string" ? v : JSON.stringify(v);
    const { id: _id, createdAt: _ca, soldCount: _sc, viewCount: _vc, ...rest } = body;
    void _id; void _ca; void _sc; void _vc;
    const updateData: any = { ...rest, updatedAt: new Date() };
    // Always recalculate pixPrice from current price to keep 5% discount accurate
    if (body.price !== undefined) {
      updateData.pixPrice = Math.round(Number(body.price) * 0.95 * 100) / 100;
    }
    if (body.images !== undefined) updateData.images = toJson(body.images);
    if (body.sizes !== undefined) {
      updateData.sizes = toJson(body.sizes);
      const sizesArr = typeof body.sizes === "string" ? JSON.parse(body.sizes || "[]") : (body.sizes ?? []);
      updateData.totalStock = sizesArr.reduce((acc: number, s: any) => acc + (Number(s.stock) || 0), 0);
    }
    if (body.tags !== undefined) updateData.tags = toJson(body.tags);
    const [product] = await db.update(schema.products).set(updateData).where(eq(schema.products.id, id)).returning();
    return c.json({ product }, 200);
  })
  .delete("/products/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.update(schema.products).set({ isActive: false }).where(eq(schema.products.id, id));
    return c.json({ message: "Produto desativado" }, 200);
  })

  // ── Orders ───────────────────────────────────────────────────────────────
  .get("/orders", async (c) => {
    const { status, page, limit, search } = c.req.query();
    const pageNum = parseInt(page ?? "1");
    const limitNum = parseInt(limit ?? "20");
    const offset = (pageNum - 1) * limitNum;
    const conditions: any[] = [];
    if (status) conditions.push(eq(schema.orders.status, status));
    if (search) conditions.push(like(schema.orders.orderNumber, `%${search}%`));
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const [orders, countResult] = await Promise.all([
      db.select().from(schema.orders).where(where).orderBy(desc(schema.orders.createdAt)).limit(limitNum).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(schema.orders).where(where),
    ]);
    return c.json({ orders, total: countResult[0]?.count ?? 0, page: pageNum, limit: limitNum }, 200);
  })
  .get("/orders/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, id));
    if (!order) return c.json({ message: "Pedido não encontrado" }, 404);
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
    return c.json({ order, items }, 200);
  })
  .put("/orders/:id/status", async (c) => {
    const id = parseInt(c.req.param("id"));
    const { status, trackingCode } = await c.req.json();
    const updateData: any = { status, updatedAt: new Date() };
    if (status === "paid") updateData.paidAt = new Date();
    if (status === "shipped") updateData.shippedAt = new Date();
    if (status === "delivered") updateData.deliveredAt = new Date();
    if (trackingCode) updateData.trackingCode = trackingCode;
    const [order] = await db.update(schema.orders).set(updateData).where(eq(schema.orders.id, id)).returning();
    return c.json({ order }, 200);
  })
  .delete("/orders/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.orderItems).where(eq(schema.orderItems.orderId, id));
    await db.delete(schema.orders).where(eq(schema.orders.id, id));
    return c.json({ success: true }, 200);
  })

  // ── Customers ────────────────────────────────────────────────────────────
  .get("/customers", async (c) => {
    const { page, limit, search } = c.req.query();
    const pageNum = parseInt(page ?? "1");
    const limitNum = parseInt(limit ?? "20");
    const offset = (pageNum - 1) * limitNum;
    const where = search ? like(schema.users.name, `%${search}%`) : eq(schema.users.role, "customer");
    const customers = await db.select().from(schema.users).where(where).orderBy(desc(schema.users.createdAt)).limit(limitNum).offset(offset);
    const [countResult] = await db.select({ count: sql<number>`count(*)` }).from(schema.users).where(where);
    return c.json({ customers, total: countResult?.count ?? 0 }, 200);
  })

  // ── Coupons ──────────────────────────────────────────────────────────────
  .get("/coupons", async (c) => {
    const coupons = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.createdAt));
    return c.json({ coupons }, 200);
  })
  .post("/coupons", async (c) => {
    const body = await c.req.json();
    const [coupon] = await db.insert(schema.coupons).values({
      ...body,
      code: body.code.toUpperCase(),
    }).returning();
    return c.json({ coupon }, 201);
  })
  .put("/coupons/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [coupon] = await db.update(schema.coupons).set(body).where(eq(schema.coupons.id, id)).returning();
    return c.json({ coupon }, 200);
  })
  .delete("/coupons/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.coupons).where(eq(schema.coupons.id, id));
    return c.json({ message: "Cupom excluído" }, 200);
  })

  // ── Banners ──────────────────────────────────────────────────────────────
  .get("/banners", async (c) => {
    const banners = await db.select().from(schema.banners).orderBy(asc(schema.banners.sortOrder));
    return c.json({ banners }, 200);
  })
  .post("/banners", async (c) => {
    const body = await c.req.json();
    const [banner] = await db.insert(schema.banners).values(body).returning();
    return c.json({ banner }, 201);
  })
  .put("/banners/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [banner] = await db.update(schema.banners).set(body).where(eq(schema.banners.id, id)).returning();
    return c.json({ banner }, 200);
  })
  .delete("/banners/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.banners).where(eq(schema.banners.id, id));
    return c.json({ message: "Banner excluído" }, 200);
  })

  // ── Inventory ────────────────────────────────────────────────────────────
  .get("/inventory", async (c) => {
    const products = await db.select().from(schema.products).where(eq(schema.products.isActive, true)).orderBy(asc(schema.products.totalStock));
    return c.json({
      products: products.map(p => ({
        ...p,
        images: JSON.parse(p.images || "[]"),
        sizes: JSON.parse(p.sizes || "[]"),
        lowStock: p.totalStock < 5,
        outOfStock: p.totalStock === 0,
      }))
    }, 200);
  })
  .get("/inventory/log", async (c) => {
    const { productId, page, limit } = c.req.query();
    const pageNum = parseInt(page ?? "1");
    const limitNum = parseInt(limit ?? "50");
    const offset = (pageNum - 1) * limitNum;
    const where = productId ? eq(schema.inventoryLog.productId, parseInt(productId)) : undefined;
    const logs = await db.select().from(schema.inventoryLog).where(where).orderBy(desc(schema.inventoryLog.createdAt)).limit(limitNum).offset(offset);
    return c.json({ logs }, 200);
  })

  // ── Newsletter ────────────────────────────────────────────────────────────
  .get("/newsletter", async (c) => {
    const subs = await db.select().from(schema.newsletter).orderBy(desc(schema.newsletter.createdAt));
    return c.json({ subscribers: subs }, 200);
  })

  // ── Sales chart ──────────────────────────────────────────────────────────
  .get("/charts/daily", async (c) => {
    const days = 30;
    const results = await db.select({
      date: sql<string>`date(datetime(created_at, 'unixepoch'))`,
      revenue: sql<number>`COALESCE(SUM(total), 0)`,
      orders: sql<number>`count(*)`,
    }).from(schema.orders)
      .where(and(
        eq(schema.orders.paymentStatus, "paid"),
        gte(schema.orders.createdAt, new Date(Date.now() - days * 24 * 60 * 60 * 1000))
      ))
      .groupBy(sql`date(datetime(created_at, 'unixepoch'))`)
      .orderBy(sql`date(datetime(created_at, 'unixepoch'))`);
    return c.json({ data: results }, 200);
  });
