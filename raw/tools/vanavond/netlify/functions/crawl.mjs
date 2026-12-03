// Houdt per streamingdienst bij welke titels er in NL in het abonnement zitten,
// en legt vast wanneer een titel erbij komt. Draait elke 20 minuten en werkt
// telkens de oudste dienst/soort-combinaties bij, binnen het tijdsbudget.
import { getStore } from "@netlify/blobs";
import { STORE, TMDB, SKIP } from "../lib/shared.mjs";

const BUDGET_MS = 23000;      // scheduled functions mogen 30s
const MIN_LEFT_MS = 7000;     // start geen nieuwe combinatie met minder tijd
const STALE_MS = 6 * 3600e3;  // elke combinatie ongeveer 4x per dag
const GRACE_MS = 14 * 864e5;  // weg en binnen 14 dagen terug telt niet als nieuw
const FORGET_MS = 60 * 864e5;
const KEEP_ADDS_MS = 45 * 864e5;
const BASELINE_CRAWLS = 2;    // eerste twee rondes zijn nulmeting
const CONC = 10;

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function tmdb(path, params = {}) {
  const u = new URL(TMDB + path);
  u.searchParams.set("api_key", Netlify.env.get("TMDB_KEY"));
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(u);
    if (r.status === 429 || r.status >= 500) { await sleep(600 * (attempt + 1)); continue; }
    if (!r.ok) throw new Error(`TMDB ${r.status} ${path}`);
    return r.json();
  }
  throw new Error(`TMDB bleef weigeren ${path}`);
}

async function loadProviders(store) {
  const cached = await store.get("providers", { type: "json" });
  if (cached && cached.list && cached.list.length && Date.now() - cached.at < 24 * 3600e3) return cached.list;
  const [tv, mv] = await Promise.all([
    tmdb("/watch/providers/tv", { watch_region: "NL", language: "nl-NL" }),
    tmdb("/watch/providers/movie", { watch_region: "NL", language: "nl-NL" }),
  ]);
  const map = new Map();
  for (const p of [...(tv.results || []), ...(mv.results || [])]) {
    if (SKIP.test(p.provider_name) || !p.logo_path) continue;
    const prio = p.display_priorities && p.display_priorities.NL != null ? p.display_priorities.NL : (p.display_priority ?? 999);
    const prev = map.get(p.provider_id);
    if (!prev || prio < prev.prio) map.set(p.provider_id, { id: p.provider_id, name: p.provider_name, logo: p.logo_path, prio });
  }
  const list = [...map.values()].sort((a, b) => a.prio - b.prio).slice(0, 30);
  await store.setJSON("providers", { at: Date.now(), list });
  return list;
}

async function crawlPair(pid, type, deadline) {
  const base = {
    watch_region: "NL", with_watch_providers: pid, with_watch_monetization_types: "flatrate",
    sort_by: "popularity.desc", include_adult: "false", language: "nl-NL",
  };
  const first = await tmdb(`/discover/${type}`, { ...base, page: 1 });
  const pages = Math.min(first.total_pages || 1, 500);
  const results = [...(first.results || [])];
  const todo = [];
  for (let p = 2; p <= pages; p++) todo.push(p);
  let i = 0, failed = null;
  await Promise.all(Array.from({ length: Math.min(CONC, todo.length) }, async () => {
    while (i < todo.length && !failed) {
      if (Date.now() > deadline) { failed = new Error("budget"); break; }
      const p = todo[i++];
      try {
        const r = await tmdb(`/discover/${type}`, { ...base, page: p });
        results.push(...(r.results || []));
      } catch (e) { failed = e; }
    }
  }));
  if (failed) throw failed; // een onvolledige ronde slaan we nooit op
  return results;
}

function slim(it, type, at) {
  return {
    id: it.id, type, at,
    title: it.name || it.title || "",
    poster: it.poster_path || null, backdrop: it.backdrop_path || null,
    date: it.first_air_date || it.release_date || "",
    genres: it.genre_ids || [], vote: it.vote_average || 0, votes: it.vote_count || 0, pop: it.popularity || 0,
  };
}

async function processPair(store, pr, deadline, meta) {
  const now = Date.now();
  const state = (await store.get(`pair/${pr.k}`, { type: "json" })) || { seen: {} };
  const results = await crawlPair(pr.pid, pr.type, deadline);
  const uniq = new Map();
  for (const it of results) uniq.set(it.id, it);

  const prev = meta.count || 0;
  if (meta.crawls >= 1 && prev > 50 && uniq.size < prev * 0.85) {
    console.log(`${pr.k}: verdachte daling ${prev} -> ${uniq.size}, ronde overgeslagen`);
    return false;
  }

  const fresh = [];
  for (const [id, it] of uniq) {
    const last = state.seen[id];
    if (meta.crawls >= BASELINE_CRAWLS && (!last || now - last > GRACE_MS)) fresh.push(it);
    state.seen[id] = now;
  }
  for (const id in state.seen) if (now - state.seen[id] > FORGET_MS) delete state.seen[id];

  const suspicious = fresh.length > Math.max(60, uniq.size * 0.15);
  if (suspicious) console.log(`${pr.k}: ${fresh.length} nieuw lijkt een datastoring, niet vastgelegd`);
  if (fresh.length && !suspicious) {
    const adds = (await store.get(`adds/${pr.k}`, { type: "json" })) || [];
    for (const it of fresh) adds.push(slim(it, pr.type, now));
    await store.setJSON(`adds/${pr.k}`, adds.filter(a => now - a.at < KEEP_ADDS_MS).slice(-800));
  }
  await store.setJSON(`pair/${pr.k}`, state);

  meta.crawls = (meta.crawls || 0) + 1;
  meta.count = uniq.size;
  meta.since = meta.since || now;
  console.log(`${pr.k}: ${uniq.size} titels, ${suspicious ? 0 : fresh.length} nieuw (ronde ${meta.crawls})`);
  return true;
}

export default async () => {
  const deadline = Date.now() + BUDGET_MS;
  const store = getStore({ name: STORE, consistency: "strong" });
  const providers = await loadProviders(store);
  const index = (await store.get("index", { type: "json" })) || { pairs: {} };
  const pairs = [];
  for (const p of providers) for (const type of ["movie", "tv"]) pairs.push({ pid: p.id, type, k: `${p.id}-${type}` });
  const lastAt = pr => (index.pairs[pr.k] && index.pairs[pr.k].at) || 0;
  pairs.sort((a, b) => lastAt(a) - lastAt(b));

  let done = 0;
  for (const pr of pairs) {
    if (Date.now() - lastAt(pr) < STALE_MS) break;
    if (deadline - Date.now() < MIN_LEFT_MS) break;
    const meta = index.pairs[pr.k] || { crawls: 0 };
    try {
      await processPair(store, pr, deadline, meta);
      meta.at = Date.now();
      index.pairs[pr.k] = meta;
      done++;
    } catch (e) {
      console.log(`${pr.k}: ${e.message}`);
      if (e.message === "budget") break;
    }
  }
  index.run = Date.now();
  await store.setJSON("index", index);
  console.log(`klaar: ${done} combinaties bijgewerkt`);
};

export const config = { schedule: "*/20 * * * *" };
