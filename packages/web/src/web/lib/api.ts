import { hc } from "hono/client";
import type { AppType } from "../../api";
import { getToken } from "./auth";

const client = hc<AppType>("/", {
  headers: () => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
});

export const api = client.api;

// ─── Plain fetch helper for non-RPC calls ────────────────────────────────────
function authHeaders(): Record<string, string> {
  const token = getToken();
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

export const apiFetch = {
  get: (url: string) => fetch(url, { headers: authHeaders() }),
  post: (url: string, body?: unknown) => fetch(url, { method: "POST", headers: authHeaders(), body: body ? JSON.stringify(body) : undefined }),
  put: (url: string, body?: unknown) => fetch(url, { method: "PUT", headers: authHeaders(), body: body ? JSON.stringify(body) : undefined }),
  patch: (url: string, body?: unknown) => fetch(url, { method: "PATCH", headers: authHeaders(), body: body ? JSON.stringify(body) : undefined }),
  delete: (url: string) => fetch(url, { method: "DELETE", headers: authHeaders() }),
};
