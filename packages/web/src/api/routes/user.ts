import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const userRoute = new Hono()
  .use("*", authMiddleware)
  .use("*", requireAuth)

  .get("/profile", async (c) => {
    const user = c.get("user") as any;
    const [profile] = await db.select().from(schema.users).where(eq(schema.users.id, user.id));
    return c.json({ user: profile }, 200);
  })
  .put("/profile", async (c) => {
    const user = c.get("user") as any;
    const { name, phone } = await c.req.json();
    const [updated] = await db.update(schema.users).set({ name, phone, updatedAt: new Date() }).where(eq(schema.users.id, user.id)).returning();
    return c.json({ user: updated }, 200);
  })

  // Addresses
  .get("/addresses", async (c) => {
    const user = c.get("user") as any;
    const addresses = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id));
    return c.json({ addresses }, 200);
  })
  .post("/addresses", async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();
    if (body.isDefault) {
      await db.update(schema.addresses).set({ isDefault: false }).where(eq(schema.addresses.userId, user.id));
    }
    const [address] = await db.insert(schema.addresses).values({ ...body, userId: user.id }).returning();
    return c.json({ address }, 201);
  })
  .put("/addresses/:id", async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    if (body.isDefault) {
      await db.update(schema.addresses).set({ isDefault: false }).where(eq(schema.addresses.userId, user.id));
    }
    const [address] = await db.update(schema.addresses).set(body).where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, user.id))).returning();
    return c.json({ address }, 200);
  })
  .delete("/addresses/:id", async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.addresses).where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, user.id)));
    return c.json({ message: "Endereço removido" }, 200);
  })

  // Wishlist
  .get("/wishlist", async (c) => {
    const user = c.get("user") as any;
    const wishlist = await db.select().from(schema.wishlists).where(eq(schema.wishlists.userId, user.id));
    const productIds = wishlist.map(w => w.productId);
    if (productIds.length === 0) return c.json({ products: [] }, 200);
    const products = await db.select().from(schema.products).where(eq(schema.products.isActive, true));
    const filtered = products
      .filter(p => productIds.includes(p.id))
      .map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") }));
    return c.json({ products: filtered }, 200);
  })
  .post("/wishlist/:productId", async (c) => {
    const user = c.get("user") as any;
    const productId = parseInt(c.req.param("productId"));
    const existing = await db.select().from(schema.wishlists).where(and(eq(schema.wishlists.userId, user.id), eq(schema.wishlists.productId, productId)));
    if (existing.length > 0) {
      await db.delete(schema.wishlists).where(and(eq(schema.wishlists.userId, user.id), eq(schema.wishlists.productId, productId)));
      return c.json({ added: false }, 200);
    }
    await db.insert(schema.wishlists).values({ userId: user.id, productId });
    return c.json({ added: true }, 200);
  });
