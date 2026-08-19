import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, like, and, or, gte, lte, desc, asc, sql } from "drizzle-orm";

export const productsRoute = new Hono()
  .get("/", async (c) => {
    const {
      search, category, club, nationalTeam, type, brand,
      minPrice, maxPrice, size, isActive, isFeatured,
      isNewArrival, isBestSeller, isFlashSale, isReadyToShip,
      sort, page, limit
    } = c.req.query();

    const pageNum = parseInt(page ?? "1");
    const limitNum = parseInt(limit ?? "24");
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];

    if (isActive !== "false") conditions.push(eq(schema.products.isActive, true));
    if (search) conditions.push(or(
      like(schema.products.name, `%${search}%`),
      like(schema.products.club, `%${search}%`),
      like(schema.products.nationalTeam, `%${search}%`)
    ));
    if (category) {
      // Support both numeric IDs and slugs
      if (/^\d+$/.test(category)) {
        conditions.push(eq(schema.products.categoryId, parseInt(category)));
      } else {
        // Look up category by slug
        const [cat] = await db.select({ id: schema.categories.id }).from(schema.categories).where(eq(schema.categories.slug, category));
        if (cat) conditions.push(eq(schema.products.categoryId, cat.id));
        else conditions.push(eq(schema.products.id, -1)); // no match
      }
    }
    if (club) conditions.push(eq(schema.products.club, club));
    if (nationalTeam) conditions.push(eq(schema.products.nationalTeam, nationalTeam));
    if (type) conditions.push(eq(schema.products.type, type));
    if (brand) conditions.push(eq(schema.products.brand, brand));
    if (minPrice) conditions.push(gte(schema.products.price, parseFloat(minPrice)));
    if (maxPrice) conditions.push(lte(schema.products.price, parseFloat(maxPrice)));
    if (isFeatured === "true") conditions.push(eq(schema.products.isFeatured, true));
    if (isNewArrival === "true") conditions.push(eq(schema.products.isNewArrival, true));
    if (isBestSeller === "true") conditions.push(eq(schema.products.isBestSeller, true));
    if (isFlashSale === "true") conditions.push(eq(schema.products.isFlashSale, true));
    if (isReadyToShip === "true") conditions.push(eq(schema.products.isReadyToShip, true));

    let orderBy: any = desc(schema.products.createdAt);
    if (sort === "price_asc") orderBy = asc(schema.products.price);
    else if (sort === "price_desc") orderBy = desc(schema.products.price);
    else if (sort === "best_sellers") orderBy = desc(schema.products.soldCount);
    else if (sort === "newest") orderBy = desc(schema.products.createdAt);

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [products, countResult] = await Promise.all([
      db.select().from(schema.products).where(where).orderBy(orderBy).limit(limitNum).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(schema.products).where(where),
    ]);

    const total = countResult[0]?.count ?? 0;

    // Filter by size if needed (client-side on parsed JSON)
    const parsed = products.map(p => ({
      ...p,
      images: JSON.parse(p.images || "[]"),
      sizes: JSON.parse(p.sizes || "[]"),
      tags: JSON.parse(p.tags || "[]"),
    }));

    const filtered = size
      ? parsed.filter(p => p.sizes.some((s: any) => s.size === size && s.stock > 0))
      : parsed;

    return c.json({ products: filtered, total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) }, 200);
  })
  .get("/featured", async (c) => {
    const products = await db.select().from(schema.products)
      .where(and(eq(schema.products.isFeatured, true), eq(schema.products.isActive, true)))
      .orderBy(desc(schema.products.soldCount))
      .limit(8);
    return c.json({ products: products.map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") })) }, 200);
  })
  .get("/best-sellers", async (c) => {
    const products = await db.select().from(schema.products)
      .where(and(eq(schema.products.isBestSeller, true), eq(schema.products.isActive, true)))
      .orderBy(desc(schema.products.soldCount))
      .limit(8);
    return c.json({ products: products.map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") })) }, 200);
  })
  .get("/new-arrivals", async (c) => {
    const products = await db.select().from(schema.products)
      .where(and(eq(schema.products.isNewArrival, true), eq(schema.products.isActive, true)))
      .orderBy(desc(schema.products.createdAt))
      .limit(8);
    return c.json({ products: products.map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") })) }, 200);
  })
  .get("/flash-sale", async (c) => {
    const products = await db.select().from(schema.products)
      .where(and(eq(schema.products.isFlashSale, true), eq(schema.products.isActive, true)))
      .orderBy(desc(schema.products.createdAt))
      .limit(8);
    return c.json({ products: products.map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") })) }, 200);
  })
  .get("/:slug", async (c) => {
    const { slug } = c.req.param();
    const [product] = await db.select().from(schema.products).where(eq(schema.products.slug, slug));
    if (!product) return c.json({ message: "Produto não encontrado" }, 404);

    // increment view count
    await db.update(schema.products).set({ viewCount: (product.viewCount ?? 0) + 1 }).where(eq(schema.products.id, product.id));

    const reviewsList = await db.select().from(schema.reviews).where(eq(schema.reviews.productId, product.id)).orderBy(desc(schema.reviews.createdAt)).limit(20);

    const related = await db.select().from(schema.products)
      .where(and(
        eq(schema.products.isActive, true),
        product.club ? eq(schema.products.club, product.club) : eq(schema.products.type, product.type),
        sql`${schema.products.id} != ${product.id}`
      ))
      .limit(4);

    return c.json({
      product: { ...product, images: JSON.parse(product.images || "[]"), sizes: JSON.parse(product.sizes || "[]"), tags: JSON.parse(product.tags || "[]") },
      reviews: reviewsList,
      related: related.map(p => ({ ...p, images: JSON.parse(p.images || "[]"), sizes: JSON.parse(p.sizes || "[]"), tags: JSON.parse(p.tags || "[]") })),
    }, 200);
  });
