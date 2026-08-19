import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
// require keeps CJS interop; the bundled ESM import of this package breaks at boot
const { MercadoPagoConfig, Order } = require("mercadopago");
import { authMiddleware } from "../middleware/auth";

const mp = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! });
const mpOrder = new Order(mp);

const money = (n: number) => n.toFixed(2);

export const paymentsRoute = new Hono()
  .use("*", authMiddleware)

  // POST /api/payments/process — chamado pelo Brick ao submeter (Orders API)
  .post("/process", async (c) => {
    const body = (await c.req.json()) as {
      formData: any;
      orderNumber: string;
      paymentMethod: string;
    };

    const { formData = {}, orderNumber, paymentMethod } = body;

    try {
      const [order] = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.orderNumber, orderNumber));

      if (!order) return c.json({ message: "Pedido não encontrado" }, 404);

      const isPix =
        paymentMethod === "pix" || formData?.payment_method_id === "pix";

      const payerEmail =
        formData?.payer?.email ??
        order.shippingEmail ??
        "comprador@ftlwear.com.br";

      const amount = money(order.total);

      const payment_method: any = isPix
        ? { id: "pix", type: "bank_transfer" }
        : {
            id: formData.payment_method_id,
            type: "credit_card",
            token: formData.token,
            installments: Number(formData.installments ?? 1),
          };

      const payer: any = { email: payerEmail };
      if (formData?.payer?.identification?.number) {
        payer.identification = {
          type: formData.payer.identification.type ?? "CPF",
          number: String(formData.payer.identification.number).replace(/\D/g, ""),
        };
      }

      const mpBody: any = {
        type: "online",
        processing_mode: "automatic",
        total_amount: amount,
        external_reference: orderNumber,
        payer,
        transactions: {
          payments: [{ amount, payment_method }],
        },
      };

      const result = await mpOrder.create({
        body: mpBody,
        requestOptions: { idempotencyKey: `${orderNumber}-${Date.now()}` },
      });

      const mpPayment = result?.transactions?.payments?.[0] ?? {};
      const status = result?.status ?? mpPayment?.status ?? "pending";
      const statusDetail = result?.status_detail ?? mpPayment?.status_detail ?? "";
      const paymentId = String(mpPayment?.id ?? result?.id ?? "");

      const paymentStatus =
        status === "processed" || statusDetail === "accredited"
          ? "paid"
          : status === "action_required" || status === "pending" || status === "at_terminal"
          ? "pending"
          : "failed";

      // PIX: extrair QR code
      const pixData =
        mpPayment?.payment_method?.qr_code ||
        mpPayment?.payment_method?.qr_code_base64 ||
        mpPayment?.point_of_interaction?.transaction_data
          ? {
              qr_code:
                mpPayment?.payment_method?.qr_code ??
                mpPayment?.point_of_interaction?.transaction_data?.qr_code ??
                null,
              qr_code_base64:
                mpPayment?.payment_method?.qr_code_base64 ??
                mpPayment?.point_of_interaction?.transaction_data?.qr_code_base64 ??
                null,
              ticket_url:
                mpPayment?.payment_method?.ticket_url ??
                mpPayment?.point_of_interaction?.transaction_data?.ticket_url ??
                null,
            }
          : null;

      await db
        .update(schema.orders)
        .set({
          paymentId,
          paymentStatus,
          ...(paymentStatus === "paid" ? { status: "paid" } : {}),
          ...(pixData?.qr_code ? { pixCode: pixData.qr_code } : {}),
          ...(pixData?.qr_code_base64 ? { pixQrCode: pixData.qr_code_base64 } : {}),
        })
        .where(eq(schema.orders.orderNumber, orderNumber));

      console.log(
        `[MP Order] ${orderNumber} → order=${result?.id} payment=${paymentId} status=${status}/${statusDetail}`,
      );

      return c.json({
        status,
        paymentStatus,
        paymentId,
        orderId: result?.id ?? null,
        statusDetail,
        pix: pixData,
      });
    } catch (err: any) {
      const raw = err?.cause ?? err?.message ?? err;
      let detail: string;
      try {
        detail = typeof raw === "string" ? raw : JSON.stringify(raw);
      } catch {
        detail = String(raw);
      }
      console.error("[MP Process error]", detail);
      return c.json({ message: "Erro ao processar pagamento", detail }, 500);
    }
  });
