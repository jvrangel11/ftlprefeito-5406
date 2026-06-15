import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const couponRoute = new Hono()
  .post("/validate", async (c) => {
    const { code, orderValue } = await c.req.json();
    if (!code) return c.json({ valid: false, message: "Código inválido" }, 200);

    const [coupon] = await db.select().from(schema.coupons).where(eq(schema.coupons.code, code.toUpperCase()));

    if (!coupon || !coupon.isActive) return c.json({ valid: false, message: "Cupom inválido ou inativo" }, 200);

    const now = new Date();
    if (coupon.expiresAt && coupon.expiresAt < now) return c.json({ valid: false, message: "Cupom expirado" }, 200);
    if (coupon.maxUsage && coupon.usageCount >= coupon.maxUsage) return c.json({ valid: false, message: "Cupom esgotado" }, 200);
    if (coupon.minOrderValue && orderValue < coupon.minOrderValue) {
      return c.json({ valid: false, message: `Pedido mínimo de R$ ${coupon.minOrderValue.toFixed(2)}` }, 200);
    }

    const discount = coupon.type === "percent"
      ? orderValue * (coupon.value / 100)
      : coupon.value;

    return c.json({ valid: true, coupon, discount }, 200);
  });
