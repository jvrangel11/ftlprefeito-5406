import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc, sql } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

// NOTA: a criação do pagamento no Mercado Pago acontece em /api/payments/process
// (Orders API). Aqui só persistimos o pedido local — a Orders API exige o token
// do cartão, que só existe depois que o Brick roda no frontend.


// ── Helper ───────────────────────────────────────────────────────────────────
function generateOrderNumber() {
  const ts  = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `FTL-${ts}-${rnd}`;
}

// ── Routes ───────────────────────────────────────────────────────────────────
export const ordersRoute = new Hono()
  .use("*", authMiddleware)

  // ── POST /api/orders ──────────────────────────────────────────────────────
  .post("/", async (c) => {
    const body = await c.req.json();
    const user = c.get("user") as any;

    const {
      items,
      shippingAddress,
      paymentMethod,
      couponCode,
      shippingCost = 0,
      guestEmail,
      guestPhone,
    } = body;

    if (!items || items.length === 0)
      return c.json({ message: "Carrinho vazio" }, 400);

    // ── 1. Validate products + build order items ──────────────────────────
    let subtotal = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const [product] = await db
        .select()
        .from(schema.products)
        .where(eq(schema.products.id, item.productId));

      if (!product)
        return c.json({ message: `Produto ${item.productId} não encontrado` }, 404);

      const sizes  = JSON.parse(product.sizes  || "[]");
      const sizeObj = sizes.find((s: any) => s.size === item.size);
      if (!sizeObj || sizeObj.stock < item.quantity)
        return c.json({ message: `Tamanho ${item.size} indisponível para ${product.name}` }, 400);

      const images    = JSON.parse(product.images || "[]");
      const unitPrice = paymentMethod === "pix" && product.pixPrice
        ? product.pixPrice
        : product.price;

      subtotal += unitPrice * item.quantity;

      orderItemsData.push({
        productId:    product.id,
        productName:  product.name,
        productImage: images[0] ?? null,
        size:         item.size,
        quantity:     item.quantity,
        unitPrice,
        total:        unitPrice * item.quantity,
        sizes,
        sizeObj,
      });
    }

    // ── 2. Coupon ─────────────────────────────────────────────────────────
    let discount  = 0;
    let couponId: number | null = null;
    if (couponCode) {
      const [coupon] = await db
        .select()
        .from(schema.coupons)
        .where(eq(schema.coupons.code, couponCode.toUpperCase()));
      if (coupon && coupon.isActive) {
        const now      = new Date();
        const expired  = coupon.expiresAt && coupon.expiresAt < now;
        const overUsed = coupon.maxUsage && coupon.usageCount >= coupon.maxUsage;
        if (!expired && !overUsed && subtotal >= (coupon.minOrderValue ?? 0)) {
          discount  = coupon.type === "percent"
            ? subtotal * (coupon.value / 100)
            : coupon.value;
          couponId = coupon.id;
        }
      }
    }

    const total       = Math.max(0, subtotal + shippingCost - discount);
    const orderNumber = generateOrderNumber();
    const payerEmail  = shippingAddress?.email ?? guestEmail ?? user?.email ?? "comprador@ftlwear.com.br";

    // ── 3. Persist order ──────────────────────────────────────────────────
    const [order] = await db
      .insert(schema.orders)
      .values({
        orderNumber,
        userId:              user?.id ?? null,
        status:              "pending",
        paymentMethod,
        paymentStatus:       "pending",
        subtotal,
        shippingCost,
        discount,
        total,
        couponCode:          couponCode?.toUpperCase() ?? null,
        couponId,
        shippingName:        shippingAddress?.name,
        shippingStreet:      shippingAddress?.street,
        shippingNumber:      shippingAddress?.number,
        shippingComplement:  shippingAddress?.complement,
        shippingNeighborhood: shippingAddress?.neighborhood,
        shippingCity:        shippingAddress?.city,
        shippingState:       shippingAddress?.state,
        shippingZip:         shippingAddress?.zip,
        shippingPhone:       shippingAddress?.phone ?? guestPhone,
        shippingEmail:       payerEmail,
      })
      .returning();

    // ── 4. Order items + stock ────────────────────────────────────────────
    for (const item of orderItemsData) {
      await db.insert(schema.orderItems).values({
        orderId:      order.id,
        productId:    item.productId,
        productName:  item.productName,
        productImage: item.productImage,
        size:         item.size,
        quantity:     item.quantity,
        unitPrice:    item.unitPrice,
        total:        item.total,
      });

      const updatedSizes = item.sizes.map((s: any) =>
        s.size === item.size ? { ...s, stock: s.stock - item.quantity } : s
      );
      const newTotal = updatedSizes.reduce((acc: number, s: any) => acc + s.stock, 0);

      await db
        .update(schema.products)
        .set({
          sizes:      JSON.stringify(updatedSizes),
          totalStock: newTotal,
          soldCount:  sql`sold_count + ${item.quantity}`,
        })
        .where(eq(schema.products.id, item.productId));

      await db.insert(schema.inventoryLog).values({
        productId: item.productId,
        size:      item.size,
        change:    -item.quantity,
        reason:    "sale",
        orderId:   order.id,
      });
    }

    if (couponId)
      await db
        .update(schema.coupons)
        .set({ usageCount: sql`usage_count + 1` })
        .where(eq(schema.coupons.id, couponId));

    const items2 = await db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, order.id));

    return c.json(
      {
        order,
        items: items2,
      },
      201,
    );
  })

  // ── GET /api/orders/my ───────────────────────────────────────────────────
  .get("/my", requireAuth, async (c) => {
    const user   = c.get("user") as any;
    const orders = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.userId, user.id))
      .orderBy(desc(schema.orders.createdAt));
    return c.json({ orders }, 200);
  })

  // ── GET /api/orders/:id ──────────────────────────────────────────────────
  .get("/:id", requireAuth, async (c) => {
    const user    = c.get("user") as any;
    const orderId = parseInt(c.req.param("id"));
    const [order] = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, orderId));
    if (!order) return c.json({ message: "Pedido não encontrado" }, 404);
    if (order.userId !== user.id && user.role !== "admin")
      return c.json({ message: "Acesso negado" }, 403);
    const items = await db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, orderId));
    return c.json({ order, items }, 200);
  });
