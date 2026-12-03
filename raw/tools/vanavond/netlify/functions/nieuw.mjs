// API voor de app: wat is er recent toegevoegd aan de gekozen diensten.
import { getStore } from "@netlify/blobs";
import { STORE } from "../lib/shared.mjs";

export default async (req) => {
  const url = new URL(req.url);
  const store = getStore({ name: STORE });

  if (url.pathname === "/api/providers") {
    const p = await store.get("providers", { type: "json" });
    return Response.json({ list: (p && p.list) || [] }, { headers: { "cache-control": "public, max-age=600" } });
  }

  const ids = (url.searchParams.get("providers") || "").split(",").map(Number).filter(Boolean).slice(0, 40);
  const t = url.searchParams.get("type");
  const types = t === "tv" || t === "movie" ? [t] : ["tv", "movie"];
  const days = Math.min(45, Math.max(1, Number(url.searchParams.get("days")) || 7));
  const from = Date.now() - days * 864e5;

  const index = (await store.get("index", { type: "json" })) || { pairs: {} };
  const keys = ids.flatMap(pid => types.map(type => ({ pid, k: `${pid}-${type}` })));
  let ready = 0, since = null;
  for (const { k } of keys) {
    const m = index.pairs[k];
    if (!m) continue;
    if (m.crawls >= 2) ready++;
    if (m.since) since = since === null ? m.since : Math.min(since, m.since);
  }

  const map = new Map();
  await Promise.all(keys.map(async ({ pid, k }) => {
    const adds = (await store.get(`adds/${k}`, { type: "json" })) || [];
    for (const a of adds) {
      if (a.at < from) continue;
      const key = `${a.type}-${a.id}`;
      let x = map.get(key);
      if (!x) { x = { ...a, providers: [] }; map.set(key, x); }
      if (!x.providers.includes(pid)) x.providers.push(pid);
      if (a.at > x.at) x.at = a.at;
    }
  }));

  return Response.json(
    { items: [...map.values()], status: { requested: keys.length, ready, since, run: index.run || null } },
    { headers: { "cache-control": "public, max-age=300" } },
  );
};

export const config = { path: ["/api/nieuw", "/api/providers"] };
