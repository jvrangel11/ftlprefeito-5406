import { Hono } from "hono";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { authMiddleware, requireAdmin } from "../middleware/auth";

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT ?? "https://t3.storage.dev",
  region: "auto",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
  forcePathStyle: true,
});

const BUCKET = process.env.S3_BUCKET ?? "";

export const uploadRoute = new Hono()
  .use("*", authMiddleware)
  .use("*", requireAdmin)

  // POST /api/upload/image  — multipart form with field "file"
  .post("/image", async (c) => {
    try {
      const formData = await c.req.formData();
      const file = formData.get("file") as File | null;

      if (!file) return c.json({ message: "Nenhum arquivo enviado" }, 400);

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const allowed = ["jpg", "jpeg", "png", "webp", "gif"];
      if (!allowed.includes(ext)) return c.json({ message: "Formato inválido" }, 400);
      if (file.size > 5 * 1024 * 1024) return c.json({ message: "Arquivo muito grande (máx 5MB)" }, 400);

      const key = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const buffer = await file.arrayBuffer();

      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: new Uint8Array(buffer),
        ContentType: file.type || `image/${ext}`,
        ACL: "public-read" as any,
      }));

      // Build public URL
      const endpoint = (process.env.S3_ENDPOINT ?? "https://t3.storage.dev").replace(/\/$/, "");
      const url = `${endpoint}/${BUCKET}/${key}`;

      return c.json({ url }, 200);
    } catch (e: any) {
      console.error("[upload] error:", e);
      return c.json({ message: e?.message ?? "Erro no upload" }, 500);
    }
  });
