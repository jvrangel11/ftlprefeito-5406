import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

// Bun carrega .env automaticamente da raiz do projeto (onde bun é invocado)
// Se rodar de packages/web, precisa do .env lá ou na raiz do workspace
const url = process.env.DATABASE_URL;
const authToken = process.env.DATABASE_AUTH_TOKEN;

if (!url) {
  throw new Error(
    "DATABASE_URL não definida. Certifique-se de rodar a partir da raiz do projeto ou que o .env está acessível."
  );
}

const client = createClient({ url, authToken });

export const db = drizzle(client, { schema });
