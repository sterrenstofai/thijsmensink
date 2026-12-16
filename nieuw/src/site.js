/* thijsmensink.nl: gedeelde code voor alle pagina's. De kleur zelf wordt al in de <head> gezet (zie build.py), zodat de pagina niet verspringt. */
(() => {
const TM = window.TM, root = document.documentElement, A = TM.A;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
TM.esc = esc;

/* kleur: knoppen wisselen naar de volgende */
const paintPal = () => $$("[data-pal]").forEach(b => { b.innerHTML = "kleur · <b>" + TM.PALS[TM.pal].n + "</b>"; });
TM.onPal.push(paintPal); paintPal();
document.addEventListener("click", e => { if (e.target.closest("[data-pal]")) TM.setPal(TM.pal + 1); });

/* menu op telefoon */
const menuB = $("#menub");
const setMenu = on => { root.classList.toggle("menu", on); menuB.setAttribute("aria-expanded", on); menuB.firstChild.textContent = on ? "sluit" : "menu"; };
menuB.addEventListener("click", () => setMenu(!root.classList.contains("menu")));
addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("menu")) setMenu(false); });
TM.setMenu = setMenu;

/* kop: weg bij omlaag scrollen, terug bij omhoog */
const top = $(".top"); let ly = 0;
addEventListener("scroll", () => { const y = scrollY; top.classList.toggle("solid", y > 40); top.classList.toggle("away", y > 300 && y > ly); ly = y; }, { passive:true });

/* verschijnen bij scrollen, één keer */
const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin:"0px 0px -8% 0px", threshold:.08 }) : null;
function reveal(scope){ scope.querySelectorAll(".rv,.rvi").forEach((el, i) => { if (!io){ el.classList.add("in"); return; } io.observe(el); }); }

/* tellers */
function counts(scope){ if (reduce || !("IntersectionObserver" in window)) return;
  const show = (el, n) => { el.textContent = el.dataset.fmt === "mln" ? (n / 1e6).toLocaleString("nl-NL", { minimumFractionDigits:1, maximumFractionDigits:1 }) + " mln" : Math.round(n).toLocaleString("nl-NL"); };
  const o = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; o.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, t0 = performance.now(), D = 1600;
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); show(el, to * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); }), { threshold:.4 });
  scope.querySelectorAll("[data-count]").forEach(el => o.observe(el)); }

/* stille films in de werkkaarten: pas laden als ze in beeld zijn */
function videos(scope){ if (reduce || !("IntersectionObserver" in window)) return;
  const o = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
    if (e.isIntersecting){ if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p) p.then(() => v.classList.add("on"), () => {}); } else v.pause(); }), { threshold:.35 });
  scope.querySelectorAll("video.work-vid").forEach(v => o.observe(v)); }

function misc(scope){
  const ab = scope.querySelector("#arch-btn");
  if (ab) ab.addEventListener("click", () => { const a = scope.querySelector("#arch"); a.hidden = !a.hidden; ab.setAttribute("aria-expanded", !a.hidden); ab.firstChild.textContent = a.hidden ? "bekijk archief " : "verberg archief "; });
  const cb = scope.querySelector("#copy-mail");
  if (cb) cb.addEventListener("click", () => {
    const done = () => { cb.textContent = "gekopieerd"; setTimeout(() => cb.textContent = "kopieer e-mailadres", 1800); };
    const sel = () => { const r = document.createRange(); r.selectNodeContents(scope.querySelector("#mailaddr")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    try { navigator.clipboard.writeText("info@thijsmensink.nl").then(done, sel); } catch (e) { sel(); } });
  const f = scope.querySelector("#book-form");
  if (f){ const done = () => { const ok = document.createElement("p"); ok.className = "bkf-ok"; ok.textContent = "Je staat op de lijst. Zodra The world of tomorrow uit is, hoor je het als eerste."; f.replaceWith(ok); };
    let joined = false; try { joined = localStorage.getItem("tm-book") === "1"; } catch (e) {}
    if (joined) done(); else f.addEventListener("submit", ev => { ev.preventDefault(); const b = f.querySelector("button"); b.disabled = true; b.textContent = "even geduld";
      fetch("/", { method:"POST", headers:{ "Content-Type":"application/x-www-form-urlencoded" }, body:new URLSearchParams(new FormData(f)).toString() })
        .then(r => { if (!r.ok) throw new Error(r.status); try { localStorage.setItem("tm-book", "1"); } catch (e) {} done(); })
        .catch(() => { b.disabled = false; b.textContent = "zet me op de lijst"; let n = f.querySelector(".bkf-err"); if (!n){ n = document.createElement("p"); n.className = "bkf-note bkf-err"; n.setAttribute("role", "alert"); f.after(n); } n.innerHTML = 'Dat lukte niet. Mail <strong>info@thijsmensink.nl</strong> met "boek", dan zet ik je erop.'; }); }); }
  if (scope.querySelector("#sal") && window.bindSalder) window.bindSalder();
}

/* inspiratie: beelden pas laden als ze bijna in beeld zijn, verkleind via Netlify, en weer loslaten als ze ver weg zijn (anders loopt een iPhone vast) */
const PIX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const SHOT_CDN = /^https:\/\/(assets\.awwwards\.com|cdn\.recent\.design|www\.marketingfacts\.nl|www\.frankwatching\.com|mobbin\.com)\//;
const shotUrl = (u, w) => SHOT_CDN.test(u) && !TM.SPA ? `/.netlify/images?url=${encodeURIComponent(u)}&w=${w}&q=72` : u;
let shotT = 0, SHOTS = null;
function shotScan(){ const ims = $$(".mb-im img[data-shot-src]"); if (!ims.length) return; const vh = innerHeight, dpr = Math.min(devicePixelRatio || 1, 3);
  ims.forEach(im => { const r = im.parentElement.getBoundingClientRect(); if (!r.width && !r.height) return;
    if (r.bottom > -vh * .8 && r.top < vh * 1.8){ if (im.dataset.on !== "1"){ im.dataset.on = "1"; const u = im.dataset.shotSrc, c = shotUrl(u, r.width * dpr > 700 ? 960 : 640); im.dataset.try = c === u ? "orig" : "cdn"; im.src = c; } }
    else if ((r.bottom < -vh * 3 || r.top > vh * 4) && im.dataset.on === "1"){ im.dataset.on = "0"; im.dataset.try = ""; im.src = PIX; } }); }
const shotKick = () => { if (shotT) return; shotT = setTimeout(() => { shotT = 0; shotScan(); }, 120); };
const TYPE_C = ["fill", "deep", "blush"];
const typeCard = (s, i, ar) => `<span class="mb-type" data-c="${TYPE_C[i % 3]}"${ar ? ` style="--ar:${ar}"` : ""}><span class="mb-q">${esc(s.title)}</span><span class="mb-src">${esc(s.by || "")}${s.site ? " · " + esc(s.site) : ""}</span></span>`;
function shots(scope){ const mb = scope.querySelector("#mb"); if (!mb) return;
  addEventListener("scroll", shotKick, { passive:true }); addEventListener("resize", shotKick);
  const shuffle = () => { const its = [...mb.children]; for (let i = its.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [its[i], its[j]] = [its[j], its[i]]; } its.forEach(it => mb.appendChild(it)); shotKick(); };
  shuffle(); shotScan(); setTimeout(shotScan, 400);
  const fs = [...scope.querySelectorAll(".mb-f[data-f]")];
  fs.forEach(b => b.addEventListener("click", () => { fs.forEach(x => x.setAttribute("aria-pressed", x === b)); mb.querySelectorAll(".mb-it").forEach(it => { it.hidden = b.dataset.f !== "alles" && it.dataset.cat !== b.dataset.f; }); shotKick(); }));
  scope.querySelector("#mb-shuffle").addEventListener("click", shuffle);
  fetch(A + "inspiratie.json").then(r => r.json()).then(d => { SHOTS = d; }).catch(() => {});
  /* beeld van de bron niet beschikbaar? eerst het origineel, dan een tekstkaart */
  document.addEventListener("error", e => { const im = e.target; if (!(im instanceof HTMLImageElement) || !im.dataset.shotSrc) return;
    if (im.dataset.try === "cdn"){ im.dataset.try = "orig"; im.src = im.dataset.shotSrc; return; }
    if (im.getAttribute("src") === PIX) return;
    const tile = im.closest(".mb-it"), box = im.closest(".mb-im"); if (!box) return;
    const i = tile ? +tile.dataset.shot : lbI, t = tile || lbCur; if (!t) return;
    const s = { title:t.dataset.t, by:t.dataset.by, site:t.dataset.site };
    box.outerHTML = typeCard(s, i, tile ? box.style.getPropertyValue("--ar").trim() : ""); }, true);
  /* venster met maker en link */
  const lb = $("#lb"); let lbCur = null, lbI = 0;
  const set = () => [...mb.querySelectorAll(".mb-it:not([hidden])")];
  function show(btn){ lbCur = btn; lbI = +btn.dataset.shot; const d = btn.dataset, s = SHOTS && SHOTS.find(x => x.slug === d.slug) || {};
    const src = d.src;
    $("#lb-fig").innerHTML = src && !btn.querySelector(".mb-type") ? `<span class="mb-im" style="aspect-ratio:auto"><img src="${esc(shotUrl(src, 1400))}" data-try="${shotUrl(src, 1400) === src ? "orig" : "cdn"}" data-shot-src="${esc(src)}" data-on="1" alt="${esc(d.t)}${d.by ? ", " + esc(d.by) : ""}" referrerpolicy="no-referrer"></span>` : typeCard({ title:d.t, by:d.by, site:d.site }, lbI);
    $("#lb-cat").textContent = "." + d.cat; $("#lb-t").textContent = d.t; $("#lb-note").textContent = s.note || d.note || "";
    $("#lb-meta").innerHTML = [d.by && `<span>${esc(d.by)}</span>`, d.site && `<span>via ${esc(d.site)}</span>`, d.url && `<a href="${esc(d.url)}" target="_blank" rel="noopener">bekijk op ${esc(d.site || "de bron")} ↗</a>`].filter(Boolean).join(""); }
  const step = k => { const l = set(); if (l.length < 2) return; show(l[(l.indexOf(lbCur) + k + l.length) % l.length]); };
  mb.addEventListener("click", e => { const b = e.target.closest(".mb-it"); if (!b) return; show(b); if (!lb.open) lb.showModal ? lb.showModal() : lb.setAttribute("open", ""); });
  $("#lb-prev").addEventListener("click", () => step(-1)); $("#lb-next").addEventListener("click", () => step(1));
  $("#lb-x").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
}

const done = new WeakSet();
function init(scope){ if (TM.fx) TM.fx(scope); if (done.has(scope)) return; done.add(scope); reveal(scope); counts(scope); videos(scope); misc(scope); shots(scope); }
TM.init = init;

if (!TM.SPA){ init(document); return; }

/* ---- alleen in het voorbeeld (één bestand): pagina's wisselen zonder te laden ---- */
const views = $$("[data-r]"), byR = Object.fromEntries(views.map(v => [v.dataset.r, v]));
const toHash = r => r === "/" ? "" : r.slice(1).replace(/\//g, "--"), fromHash = () => { const h = location.hash.slice(1); return h ? "/" + h.replace(/--/g, "/") : "/"; };
let curR = null;
function go(r, push){ if (!byR[r]) r = "/"; if (r === curR) return; curR = r; const v = byR[r];
  const swap = () => { views.forEach(x => x.hidden = x !== v); root.classList.toggle("home", r === "/"); if (TM.homeOn) TM.homeOn(r === "/"); setMenu(false);
    document.title = v.dataset.title; $$(".top nav a").forEach(a => { const on = a.getAttribute("href") !== "/" && r.startsWith(a.getAttribute("href")); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    scrollTo(0, 0); top.classList.remove("away", "solid"); init(v); shotKick(); };
  if (document.startViewTransition && !reduce) document.startViewTransition(swap); else swap();
  if (push) try { location.hash = toHash(r); } catch (e) {} }
document.addEventListener("click", e => { const a = e.target.closest("a[href]"); if (!a) return; const h = a.getAttribute("href"); if (h[0] !== "/" || a.target === "_blank") return; e.preventDefault(); go(h.replace(/\/$/, "") || "/", true); });
addEventListener("hashchange", () => go(fromHash(), false));
go(fromHash(), false);
})();
