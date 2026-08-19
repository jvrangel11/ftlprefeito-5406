import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { authMiddleware } from "./middleware/auth";
import { productsRoute } from "./routes/products";
import { ordersRoute } from "./routes/orders";
import { adminRoute } from "./routes/admin";
import { couponRoute } from "./routes/coupon";
import { userRoute } from "./routes/user";
import { newsletterRoute } from "./routes/newsletter";
import { uploadRoute } from "./routes/upload";
import { webhooksRoute } from "./routes/webhooks";
import { paymentsRoute } from "./routes/payments";
import { db } from "./database";
import * as schema from "./database/schema";
import { eq } from "drizzle-orm";

const app = new Hono()
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use("*", authMiddleware)
  .get("/health", (c) => c.json({ status: "ok", brand: "FTL WEAR" }, 200))
  .get("/categories", async (c) => {
    const cats = await db.select().from(schema.categories).orderBy(schema.categories.id);
    return c.json({ categories: cats }, 200);
  })
  .route("/products", productsRoute)
  .route("/orders", ordersRoute)
  .route("/admin", adminRoute)
  .route("/coupon", couponRoute)
  .route("/user", userRoute)
  .route("/newsletter", newsletterRoute)
  .route("/upload", uploadRoute)
  .route("/webhooks", webhooksRoute)
  .route("/payments", paymentsRoute)
  // Seed endpoint (dev only)
  .post("/seed", async (c) => {
    // Seed categories
    const cats = [
      { name: "Camisas Nacionais", slug: "nacionais", description: "Seleções Nacionais" },
      { name: "Camisas Europeias", slug: "europeias", description: "Clubes Europeus" },
      { name: "Retrô", slug: "retro", description: "Camisas Retrô" },
      { name: "Streetwear", slug: "streetwear", description: "Moda Urbana" },
      { name: "Times Brasileiros", slug: "brasileiros", description: "Clubes Brasileiros" },
    ];
    for (const cat of cats) {
      const existing = await db.select().from(schema.categories).where(eq(schema.categories.slug, cat.slug));
      if (existing.length === 0) await db.insert(schema.categories).values(cat);
    }

    // Seed products
    const products = [
      {
        name: "Camisa Brasil I 2024 - Versão Jogador",
        slug: "camisa-brasil-1-2024-player",
        description: "A camisa oficial da Seleção Brasileira, versão jogador com tecnologia Dri-FIT ADV.",
        categoryId: 1,
        nationalTeam: "Brasil",
        type: "player",
        brand: "Nike",
        season: "2024",
        price: 349.90,
        pixPrice: 332.41,
        originalPrice: 399.90,
        images: JSON.stringify(["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 10 }, { size: "M", stock: 15 }, { size: "G", stock: 8 }, { size: "GG", stock: 5 }]),
        totalStock: 38,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        salePercent: 12,
        soldCount: 142,
      },
      {
        name: "Camisa Real Madrid Home 2024/25",
        slug: "camisa-real-madrid-home-2024",
        description: "Camisa oficial do Real Madrid para temporada 2024/25.",
        categoryId: 2,
        club: "Real Madrid",
        type: "fan",
        brand: "Adidas",
        season: "2024/25",
        price: 299.90,
        pixPrice: 284.91,
        images: JSON.stringify(["https://images.unsplash.com/photo-1556906781-9a412961a28c?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 12 }, { size: "M", stock: 20 }, { size: "G", stock: 10 }, { size: "GG", stock: 3 }]),
        totalStock: 45,
        isFeatured: true,
        isBestSeller: true,
        soldCount: 98,
      },
      {
        name: "Camisa Argentina Retrô 1986 - Maradona",
        slug: "camisa-argentina-retro-1986",
        description: "Camisa retrô da Argentina Copa do Mundo 1986, a do Maradona.",
        categoryId: 3,
        nationalTeam: "Argentina",
        type: "retro",
        brand: "Adidas",
        season: "1986",
        price: 259.90,
        pixPrice: 246.91,
        images: JSON.stringify(["https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 5 }, { size: "M", stock: 8 }, { size: "G", stock: 6 }]),
        totalStock: 19,
        isFeatured: true,
        isFlashSale: true,
        salePercent: 20,
        soldCount: 67,
      },
      {
        name: "Camisa Manchester City Away 2024/25",
        slug: "camisa-manchester-city-away-2024",
        description: "Camisa do Manchester City visitante, temporada 2024/25.",
        categoryId: 2,
        club: "Manchester City",
        type: "fan",
        brand: "Puma",
        season: "2024/25",
        price: 289.90,
        pixPrice: 275.41,
        images: JSON.stringify(["https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 8 }, { size: "M", stock: 12 }, { size: "G", stock: 9 }]),
        totalStock: 29,
        isNewArrival: true,
        isReadyToShip: true,
        soldCount: 45,
      },
      {
        name: "Camisa Portugal Home 2024 - Cristiano Ronaldo",
        slug: "camisa-portugal-home-2024-ronaldo",
        description: "Camisa oficial de Portugal com estampa #7 CR7.",
        categoryId: 1,
        nationalTeam: "Portugal",
        type: "player",
        brand: "Nike",
        season: "2024",
        price: 319.90,
        pixPrice: 303.91,
        images: JSON.stringify(["https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 6 }, { size: "M", stock: 14 }, { size: "G", stock: 10 }, { size: "GG", stock: 4 }]),
        totalStock: 34,
        isFeatured: true,
        isNewArrival: true,
        soldCount: 89,
      },
      {
        name: "Camisa Barcelona Home 2024/25",
        slug: "camisa-barcelona-home-2024",
        description: "A icônica camisa do Barça para temporada 2024/25.",
        categoryId: 2,
        club: "Barcelona",
        type: "fan",
        brand: "Nike",
        season: "2024/25",
        price: 299.90,
        pixPrice: 284.91,
        images: JSON.stringify(["https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 9 }, { size: "M", stock: 16 }, { size: "G", stock: 11 }]),
        totalStock: 36,
        isBestSeller: true,
        soldCount: 112,
      },
      {
        name: "Camisa Brasil Retrô 2002 - Ronaldo",
        slug: "camisa-brasil-retro-2002-ronaldo",
        description: "Camisa retrô do Brasil da Copa do Mundo 2002, com o lendário #9.",
        categoryId: 3,
        nationalTeam: "Brasil",
        type: "retro",
        brand: "Nike",
        season: "2002",
        price: 279.90,
        pixPrice: 265.91,
        images: JSON.stringify(["https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 4 }, { size: "M", stock: 7 }, { size: "G", stock: 5 }]),
        totalStock: 16,
        isFlashSale: true,
        salePercent: 15,
        soldCount: 78,
      },
      {
        name: "Camisa PSG Home 2024/25 - Mbappé",
        slug: "camisa-psg-home-2024-mbappe",
        description: "Camisa do PSG com a 7 do Mbappé, temporada 2024/25.",
        categoryId: 2,
        club: "PSG",
        type: "player",
        brand: "Nike",
        season: "2024/25",
        price: 329.90,
        pixPrice: 313.41,
        images: JSON.stringify(["https://images.unsplash.com/photo-1595078475328-1ab05d0a6a0e?w=600&h=800&fit=crop"]),
        sizes: JSON.stringify([{ size: "P", stock: 7 }, { size: "M", stock: 11 }, { size: "G", stock: 8 }, { size: "GG", stock: 2 }]),
        totalStock: 28,
        isFeatured: true,
        isNewArrival: true,
        isReadyToShip: true,
        soldCount: 56,
      },
    ];

    for (const p of products) {
      const existing = await db.select().from(schema.products).where(eq(schema.products.slug, p.slug));
      if (existing.length === 0) await db.insert(schema.products).values(p as any);
    }

    // Seed coupons
    const existingCoupon = await db.select().from(schema.coupons).where(eq(schema.coupons.code, "FTL10"));
    if (existingCoupon.length === 0) {
      await db.insert(schema.coupons).values([
        { code: "FTL10", type: "percent", value: 10, minOrderValue: 100, maxUsage: 100, isActive: true },
        { code: "BEMVINDO20", type: "percent", value: 20, minOrderValue: 200, maxUsage: 50, isActive: true },
        { code: "FRETE", type: "fixed", value: 25, minOrderValue: 150, maxUsage: 200, isActive: true },
      ]);
    }

    return c.json({ message: "Seed concluído com sucesso!" }, 200);
  });

export type AppType = typeof app;
export default app;
