import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const authed = (req) => {
  const pass = Netlify.env.get("ADMIN_PASSWORD") || "";
  const got = req.headers.get("x-admin-password") || "";
  const a = Buffer.from(pass), b = Buffer.from(got);
  return pass.length > 0 && a.length === b.length && timingSafeEqual(a, b);
};

const deny = async () => {
  await new Promise((r) => setTimeout(r, 1000)); // slow down password guessing
  return json({ error: "unauthorized" }, 401);
};

export default async (req) => {
  const store = getStore("seating");

  if (req.method === "GET") {
    const url = new URL(req.url);
    if (url.searchParams.get("sheet")) {
      if (!authed(req)) return await deny();
      const s = await store.get("sheet", { type: "text" });
      return json(s ? JSON.parse(s) : {});
    }
    const raw = await store.get("data", { type: "text" });
    const data = raw ? JSON.parse(raw) : {};
    const usn = url.searchParams.get("usn");
    if (!usn) return json({ count: Object.keys(data).length });
    const rec = data[usn.trim().toUpperCase()];
    return rec ? json(rec) : json({ error: "not found" }, 404);
  }

  if (req.method === "POST") {
    if (!authed(req)) return await deny();
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const data = body && body.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) return json({ error: "bad data" }, 400);
    await store.set("data", JSON.stringify(data));
    if (body.sheet && typeof body.sheet === "object") await store.set("sheet", JSON.stringify(body.sheet));
    return json({ ok: true, count: Object.keys(data).length });
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/seating" };
