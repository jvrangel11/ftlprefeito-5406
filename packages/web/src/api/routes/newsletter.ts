import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const newsletterRoute = new Hono()
  .post("/subscribe", async (c) => {
    const { email, name } = await c.req.json();
    if (!email) return c.json({ message: "Email obrigatório" }, 400);

    const existing = await db.select().from(schema.newsletter).where(eq(schema.newsletter.email, email.toLowerCase()));
    if (existing.length > 0) return c.json({ message: "Email já cadastrado" }, 200);

    await db.insert(schema.newsletter).values({ email: email.toLowerCase(), name });
    return c.json({ message: "Inscrito com sucesso!" }, 201);
  });
