import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
// require keeps CJS interop; the bundled ESM import of this package breaks at boot
const { MercadoPagoConfig, Order } = require("mercadopago");

const mp = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! });
const mpOrder = new Order(mp);

// Orders API: status = processed | action_required | pending | canceled | refunded | failed
function mapStatus(status: string, statusDetail: string) {
  if (status === "processed" || statusDetail === "accredited") return "paid";
  if (status === "action_required" || status === "pending" || status === "at_terminal")
    return "pending";
  if (status === "refunded") return "refunded";
  return "failed";
}

export const webhooksRoute = new Hono()
  // ── POST /api/webhooks/mercadopago ────────────────────────────────────────
  .post("/mercadopago", async (c) => {
    try {
      const body = (await c.req.json()) as any;
      console.log("[MP Webhook]", JSON.stringify(body).slice(0, 400));

      // Orders API notifica { type: "order", data: { id: "ORD..." } }
      // (mantemos compatibilidade com "payment" antigo, cujo id não resolve mais)
      const topic = body.type ?? body.topic ?? "";
      const id = String(body.data?.id ?? body.resource ?? "");

      if (!id) return c.json({ ok: true });

      let order: any = null;
      if (topic === "order" || id.startsWith("ORD")) {
        order = await mpOrder.get({ id });
      } else {
        // notificação de payment: localizar a order pelo external_reference se vier
        console.log(`[MP Webhook] topic '${topic}' ignorado (id ${id})`);
        return c.json({ ok: true });
      }

      const payment = order?.transactions?.payments?.[0] ?? {};
      const externalRef = order?.external_reference ?? "";
      const status = order?.status ?? payment?.status ?? "";
      const statusDetail = order?.status_detail ?? payment?.status_detail ?? "";
      const paymentStatus = mapStatus(status, statusDetail);

      if (externalRef) {
        await db
          .update(schema.orders)
          .set({
            paymentStatus,
            paymentId: String(payment?.id ?? order?.id ?? ""),
            ...(paymentStatus === "paid" ? { status: "paid" } : {}),
          })
          .where(eq(schema.orders.orderNumber, externalRef));

        console.log(`[MP Webhook] Order ${externalRef} → ${paymentStatus}`);
      }

      return c.json({ ok: true });
    } catch (err: any) {
      console.error("[MP Webhook error]", err?.message ?? err);
      return c.json({ ok: false }, 500);
    }
  });
