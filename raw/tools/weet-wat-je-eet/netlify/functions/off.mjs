// Proxy naar Open Food Facts: vermijdt CORS/time-outs in de browser en cachet antwoorden op de CDN.
const UA = 'WeetWatJeEet/1.0 (https://weet-wat-je-eet.netlify.app)';
const DETAIL_FIELDS = 'code,product_name,product_name_nl,brands,ingredients_text_nl,ingredients_text,lang';
const HIT_FIELDS = 'code,product_name,product_name_nl,brands,unique_scans_n';
const OFF = 'https://world.openfoodfacts.org';

async function get(url, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: ctrl.signal });
    if (!r.ok) { const e = new Error('HTTP ' + r.status + ' bij ' + new URL(url).host); e.status = r.status; throw e; }
    return await r.json();
  } catch (e) {
    if (e.name === 'AbortError') { const x = new Error('time-out bij ' + new URL(url).host); x.status = 504; throw x; }
    throw e;
  } finally { clearTimeout(t); }
}
function str(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(str).filter(Boolean).join(', ');
  if (typeof v === 'object') return str(v.nl || v.main || v.en || Object.values(v).find(x => typeof x === 'string'));
  return String(v);
}
function norm(x) {
  const lang = str(x.lang);
  return {
    code: str(x.code),
    name: str(x.product_name_nl) || str(x.product_name),
    brand: str(x.brands).split(',')[0].trim(),
    ing: str(x.ingredients_text_nl) || (lang === 'nl' ? str(x.ingredients_text) : ''),
    ingAny: str(x.ingredients_text),
    scans: +x.unique_scans_n || 0,
  };
}
async function searchNew(term) {
  const mk = q => 'https://search.openfoodfacts.org/search?' + new URLSearchParams({ q, langs: 'nl,en', page_size: '40', fields: HIT_FIELDS });
  let d = await get(mk(`${term} AND countries_tags:"en:netherlands"`), 6000);
  let hits = d.hits || d.products || [];
  if (!hits.length) { d = await get(mk(term), 3000); hits = d.hits || d.products || []; }
  return hits.map(norm).filter(h => h.code && h.name);
}
async function searchOld(term) {
  const p = new URLSearchParams({ search_terms: term, search_simple: '1', action: 'process', json: '1', page_size: '40',
    sort_by: 'unique_scans_n', fields: DETAIL_FIELDS + ',unique_scans_n', tagtype_0: 'countries', tag_contains_0: 'contains', tag_0: 'netherlands' });
  const d = await get(`${OFF}/cgi/search.pl?${p}`, 8500);
  return (d.products || []).map(norm).filter(h => h.code && h.name);
}
const json = (body, status, cache) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cache ? 'public, max-age=300' : 'no-store',
    ...(cache ? { 'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=86400, stale-while-revalidate=604800' } : {}),
  },
});

export default async (req) => {
  const u = new URL(req.url);
  const term = (u.searchParams.get('search') || '').trim().slice(0, 80);
  const code = (u.searchParams.get('code') || '').trim();

  if (code) {
    if (!/^\d{4,14}$/.test(code)) return json({ error: 'Ongeldige barcode' }, 400, false);
    const errors = [];
    const t0 = Date.now();
    for (const host of [OFF, 'https://nl.openfoodfacts.org']) {
      const left = 9000 - (Date.now() - t0);
      if (left < 1500) break; // Netlify stopt een functie na ~10 s
      try {
        const d = await get(`${host}/api/v2/product/${code}.json?fields=${DETAIL_FIELDS}`, Math.min(7000, left));
        if (!d.product) return json({ error: 'niet gevonden' }, 404, true);
        const p = norm(d.product); p.code = p.code || code;
        return json({ product: p }, 200, true);
      } catch (e) {
        if (e.status === 404) return json({ error: 'niet gevonden' }, 404, true);
        errors.push(e.message);
      }
    }
    return json({ error: 'Open Food Facts niet bereikbaar', details: errors }, 502, false);
  }

  if (term) {
    const errors = [];
    const wrap = (name, p) => p.then(l => { if (!l.length) throw new Error(name + ': geen resultaten'); return l; })
                              .catch(e => { errors.push(name + ': ' + e.message); throw e; });
    try {
      const list = await Promise.any([wrap('nieuw', searchNew(term)), wrap('oud', searchOld(term))]);
      list.sort((a, b) => b.scans - a.scans);
      return json({ hits: list }, 200, true);
    } catch {
      const empty = errors.length && errors.every(m => m.includes('geen resultaten'));
      return empty ? json({ hits: [] }, 200, true) : json({ error: 'Open Food Facts niet bereikbaar', details: errors }, 502, false);
    }
  }
  return json({ error: 'Geef ?search= of ?code= mee' }, 400, false);
};

export const config = { path: '/api/off' };
