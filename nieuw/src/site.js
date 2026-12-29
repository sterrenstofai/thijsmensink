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

/* lab, proef 01: een frame van lichte lijnen dat blijft drijven. Indrukken duwt het onder, loslaten en het komt terug. Een schets in code, geen model van de echte fiets. */
function proef(scope){ scope.querySelectorAll('[data-proef="drijf"]').forEach(st => { if (st.dataset.on) return; st.dataset.on = "1";
  const cv = st.querySelector("canvas"), g = cv.getContext("2d"); if (!g) return; const out = st.querySelector('[data-n="duw"]');
  let W = 0, H = 0, D = 1, vis = true, n = 0, deep = false;
  const b = { y:0, vy:0, a:0, va:0 }, P = { on:false, x:0 }, rip = [];
  const fit = () => { const r = st.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); };
  const wave = (x, t) => { let y = 7 * Math.sin(x * .011 + t * 1.1) + 4 * Math.sin(x * .027 - t * 1.7);
    for (const r of rip){ const age = t - r.t, d = Math.abs(x - r.x) - age * 260; if (age < 3) y += r.f * 26 * Math.exp(-age * 1.5) * Math.exp(-d * d / 9000) * Math.cos(d * .05); } return y; };
  /* de fiets als lijntekening, naar blad 1 (lage instap): maten in millimeters, achteras op 0,0 */
  const frame = (L, h, al) => { const k = L / 1938, X = x => (x - 620) * k, Y = y => (y + 330) * k; g.lineWidth = Math.max(1.2, L / 520);
    g.globalAlpha = al; g.strokeStyle = "#efece5"; g.shadowBlur = 0; g.beginPath();
    g.moveTo(X(345), Y(0)); g.arc(X(0), Y(0), 345 * k, 0, 6.2832); g.moveTo(X(1580), Y(0)); g.arc(X(1235), Y(0), 345 * k, 0, 6.2832);
    g.moveTo(X(0), Y(0)); g.lineTo(X(430), Y(-60)); g.moveTo(X(1235), Y(0)); g.lineTo(X(1010), Y(-430)); g.lineTo(X(820), Y(-770)); g.moveTo(X(730), Y(-790)); g.lineTo(X(880), Y(-760));
    g.moveTo(X(150), Y(-610)); g.lineTo(X(150), Y(-470)); g.stroke();
    g.strokeStyle = "#ff5216"; g.lineWidth = Math.max(4, L / 110); g.beginPath(); g.moveTo(X(120), Y(-640)); g.lineTo(X(360), Y(-628)); g.stroke();
    /* vijf lijnen van licht in het frame */
    const lw = Math.max(1.6, L / 330), lijnen = () => { for (let i = 0; i < 5; i++){ const o = (i - 2) * 26; g.beginPath(); g.moveTo(X(170), Y(-520 + o)); g.bezierCurveTo(X(330), Y(-500 + o), X(380), Y(-120 + o), X(620), Y(-120 + o)); g.bezierCurveTo(X(860), Y(-120 + o), X(860), Y(-470 + o), X(1000), Y(-500 + o)); g.stroke(); } };
    g.globalCompositeOperation = "lighter"; g.shadowColor = "#ff5216";
    g.globalAlpha = .3; g.lineWidth = lw * 3.4; g.shadowBlur = 40; lijnen();
    g.globalAlpha = 1; g.lineWidth = lw; g.shadowBlur = 18; lijnen();
    g.strokeStyle = "#ffd2b8"; g.globalAlpha = .85; g.lineWidth = lw * .45; g.shadowBlur = 0; lijnen();
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.shadowBlur = 0; };
  let last = 0;
  const draw = now => { const t = now / 1000, dt = Math.min(.033, last ? t - last : .016); last = t;
    const wl = H * .5, cx = W / 2, L = Math.min(W * .62, 700), h = L * .2, rest = -h * .1;
    if (!reduce){ const sub = b.y - rest + wave(cx, t) * -.6; let F = -46 * sub - 5.2 * b.vy, T = -30 * b.a - 4.5 * b.va;
      if (P.on){ F += 46 * h * 1.35; T += 22 * Math.max(-1, Math.min(1, (P.x - cx) / (L / 2))) * .5; }
      b.vy += F * dt; b.y += b.vy * dt; b.va += T * dt; b.a += b.va * dt;
      if (P.on && b.y > h * .55 && !deep){ deep = true; } }
    while (rip.length && t - rip[0].t > 3) rip.shift();
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round";
    const path = () => { g.beginPath(); g.moveTo(0, wl + wave(0, t)); for (let x = 12; x <= W + 12; x += 12) g.lineTo(x, wl + wave(x, t)); };
    const body = alpha => { g.save(); g.translate(cx, wl + b.y); g.rotate(b.a); frame(L, h, alpha); g.restore(); };
    /* het licht: een gloed om het frame, sterker als hij onder water gaat, en een weerschijn op het water */
    const puls = reduce ? 1 : .88 + .12 * Math.sin(t * 1.7), diep = Math.max(0, Math.min(1, (b.y - rest) / (h * 1.2)));
    const gloed = (y, r, a, sy) => { g.save(); g.translate(cx, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, "rgba(255,82,22," + a + ")"); q.addColorStop(.45, "rgba(255,82,22," + a * .32 + ")"); q.addColorStop(1, "rgba(255,82,22,0)"); g.fillStyle = q; g.globalCompositeOperation = "lighter"; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
    gloed(wl + b.y, L * .78, (.3 + .22 * diep) * puls, .8);
    /* boven water: helder */
    g.save(); path(); g.lineTo(W, 0); g.lineTo(0, 0); g.closePath(); g.clip(); body(1); g.restore();
    /* onder water: gedimd */
    g.save(); path(); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.clip(); gloed(wl + h * .5 + b.y * .5, L * .6, (.2 + .2 * diep) * puls, 1.9); body(.75);
    const band = g.createLinearGradient(cx - L * .6, 0, cx + L * .6, 0); band.addColorStop(0, "rgba(255,82,22,.16)"); band.addColorStop(.5, "rgba(255,140,90,1)"); band.addColorStop(1, "rgba(255,82,22,.16)");
    for (let i = 1; i < 16; i++){ const dy = i * i * 1.6 + i * 8; if (wl + dy > H) break; g.globalAlpha = .5 * Math.exp(-i * .16) * puls; g.strokeStyle = band; g.lineWidth = 1.2; g.beginPath();
      for (let x = 0; x <= W + 12; x += 12){ const y = wl + dy + wave(x + i * 40, t + i * .3) * (1 - i / 22); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.restore();
    g.globalAlpha = .9; g.strokeStyle = "#ff5216"; g.lineWidth = 1.5; path(); g.stroke(); g.globalAlpha = 1; };
  const loop = now => { requestAnimationFrame(loop); if (!vis || document.hidden || st.offsetParent === null) return; if (!W) fit(); draw(now); };
  const press = e => { P.on = true; P.x = e.clientX - st.getBoundingClientRect().left; st.classList.add("down"); rip.push({ x:P.x, t:performance.now() / 1000, f:.5 }); };
  const release = () => { if (!P.on) return; P.on = false; st.classList.remove("down"); rip.push({ x:W / 2, t:performance.now() / 1000, f:1 }); if (deep){ deep = false; n++; if (out) out.textContent = n; } };
  st.addEventListener("pointerdown", press); st.addEventListener("pointermove", e => { if (P.on) P.x = e.clientX - st.getBoundingClientRect().left; });
  ["pointerup", "pointercancel", "pointerleave"].forEach(k => st.addEventListener(k, release));
  st.addEventListener("contextmenu", e => e.preventDefault());
  addEventListener("resize", () => { fit(); if (reduce) draw(0); });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; })).observe(st);
  fit(); if (reduce){ b.y = -Math.min(W * .62, 700) * .02; draw(0); } else requestAnimationFrame(loop); }); }

/* lab: de film van Redder. Stil in een lus; met geluid als iemand daarom vraagt. Ook de tekenfilm in de strook laadt pas in beeld. */
function labfilm(scope){ const hero = scope.querySelector(".lab-hero"); if (!hero || hero.dataset.on) return; hero.dataset.on = "1";
  /* het idee: op een breed scherm staat het kaartje open tot iemand het sluit */
  const idee = scope.querySelector(".lab-idee"); if (idee){ let dicht = false; try { dicht = sessionStorage.getItem("lab-idee") === "0"; } catch (e) {}
    if (!dicht && matchMedia("(min-width:861px)").matches) setTimeout(() => { idee.open = true; }, 1400);
    idee.querySelector(".lab-idee-x").addEventListener("click", () => { idee.open = false; });
    idee.addEventListener("toggle", () => { try { sessionStorage.setItem("lab-idee", idee.open ? "1" : "0"); } catch (e) {} });
    addEventListener("keydown", e => { if (e.key === "Escape" && idee.open) idee.open = false; }); }
  /* teller: hoe lang het experiment loopt */
  const klok = hero.querySelector(".lab-klok"); if (klok){ const t0 = Date.parse(klok.dataset.sinds), p2 = n => String(n).padStart(2, "0");
    const tik = () => { if (!klok.isConnected) return clearInterval(iv); const nu = Date.now(), woord = hero.querySelector(".lab-woord"); if (woord) woord.textContent = nu < t0 ? "start over" : "loopt"; let s = Math.floor(Math.abs(nu - t0) / 1000); const d = Math.floor(s / 86400); s -= d * 86400;
      klok.textContent = d + " d " + p2(Math.floor(s / 3600)) + " u " + p2(Math.floor(s % 3600 / 60)) + " m" + (reduce ? "" : " " + p2(s % 60) + " s"); };
    const iv = setInterval(tik, reduce ? 60000 : 1000); tik(); }
  const v = hero.querySelector(".lab-film"), play = hero.querySelector(".lab-play"), stop = hero.querySelector(".lab-stop");
  const lus = () => { hero.classList.remove("kijk"); stop.hidden = true; v.pause(); v.src = v.dataset.src; v.loop = true; v.muted = true; v.controls = false; if (!reduce) v.play().catch(() => {}); };
  const kijk = () => { hero.classList.add("kijk"); stop.hidden = false; hero.scrollIntoView({ block:"start" }); v.loop = false; v.src = v.dataset.vol; v.muted = false; v.controls = true; v.play().catch(() => {}); };
  /* staat de film met geluid er (nog) niet, dan geen knop */
  fetch(v.dataset.vol, { method:"HEAD" }).then(r => { if (!r.ok || !/video/.test(r.headers.get("content-type") || "")) play.hidden = true; }).catch(() => { play.hidden = true; });
  play.addEventListener("click", kijk); stop.addEventListener("click", lus); v.addEventListener("ended", () => { if (hero.classList.contains("kijk")) lus(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && hero.classList.contains("kijk")) lus(); });
  if (!reduce){ v.src = v.dataset.src; v.play().catch(() => {}); }
  if ("IntersectionObserver" in window){ new IntersectionObserver(es => { const z = es[0].isIntersecting; if (!z){ if (hero.classList.contains("kijk")) lus(); v.pause(); } else if (!hero.classList.contains("kijk") && !reduce && v.src) v.play().catch(() => {}); }, { threshold:.15 }).observe(hero);
    scope.querySelectorAll("video.lab-vid").forEach(t => new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !reduce){ t.src = t.dataset.src; t.play().catch(() => {}); o.disconnect(); } }, { threshold:.3 }).observe(t)); } }

function init(scope){ if (TM.fx) TM.fx(scope); if (done.has(scope)) return; done.add(scope); reveal(scope); counts(scope); videos(scope); misc(scope); shots(scope); proef(scope); labfilm(scope); }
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
