import { Hono } from "hono";
import { authMiddleware, requireAdmin } from "../middleware/auth";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

// CWD when running via PM2 from packages/web = packages/web
const BASE = import.meta.dir
  ? join(import.meta.dir, "../../..") // src/api/routes -> packages/web
  : process.cwd();

const PUBLIC_DIR  = join(BASE, "public/uploads");
const DIST_DIR    = join(BASE, "dist/uploads");

function ensureDir(dir: string) {
  try { mkdirSync(dir, { recursive: true }); } catch {}
}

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

      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const buffer = new Uint8Array(await file.arrayBuffer());

      // Write to public/ (dev) and dist/ (prod) — whichever exist
      ensureDir(PUBLIC_DIR);
      writeFileSync(join(PUBLIC_DIR, filename), buffer);
      if (existsSync(join(BASE, "dist"))) {
        ensureDir(DIST_DIR);
        writeFileSync(join(DIST_DIR, filename), buffer);
      }

      return c.json({ url: `/uploads/${filename}` }, 200);
    } catch (e: any) {
      console.error("[upload] error:", e);
      return c.json({ message: e?.message ?? "Erro no upload" }, 500);
    }
  });
