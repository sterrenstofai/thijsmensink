/* thijsmensink.nl: de homepage met film. Eén werk schermvullend; scrollen, vegen, pijltjes of de kleine beelden wisselen.
   De lijst met echte links in de pagina (#werk) blijft de pagina zonder JavaScript. Geen bibliotheken, geen bundel. */
(function(){
const TM = window.TM, root = document.documentElement, $ = id => document.getElementById(id), st = $("hf"); if (!st) return;
const A = TM.A, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches, staand = matchMedia("(max-aspect-ratio:1/1)").matches;
const W = [
  { n:"Redder", l:"lab · uitvinding 01", s:"De fiets die alles in een ander licht zet.", v:"video/redder-lus.mp4", p:"img/redder/film.jpg", url:"/lab/" },
  { n:"My Memory Lane", l:"mymemorylane.nl", s:"Een plek waar je verhalen, foto's en wensen bewaard blijven voor wie na je komt.", v:"video/my-memory-lane-loop.mp4", p:"img/my-memory-lane-film.jpg", url:"https://www.mymemorylane.nl" },
  { n:"Merkkit", l:"merkkit.nl", s:"", v:"video/merkkit-lus.mp4", p:"img/merkkit-film.jpg", op:"44%", url:"https://merkkit.nl" },
  { n:"Fosje", l:"fosje.com", s:"", v:"video/fosje-lus.mp4", p:"img/fosje-film.jpg", vm:"video/fosje-lus-staand.mp4", pm:"img/fosje-film-staand.jpg", licht:true, url:"https://fosje.com" },
  { n:"Kemari®", l:"2020", s:"Sticky Bandits en Vazquez samen. Veertig specialisten, één ambitie.", v:"video/kemari-loop.mp4", p:"img/kemari.jpg", url:"/projecten/kemari/" },
  { n:"Sticky Bandits", l:"2017", s:"Mijn eerste bureau. Vanuit Twente hielpen we internationale merken digitaal worden.", v:"video/sticky-bandits-loop.mp4", p:"img/sticky-bandits-film.jpg", url:"/projecten/sticky-bandits/" },
];
W.forEach(w => { if (staand && w.vm){ w.v = w.vm; w.p = w.pm; } });
const figs = W.map(w => { const f = document.createElement("figure"), v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "none"; v.poster = A + w.p; v.dataset.src = A + w.v; if (w.op) v.style.setProperty("--op", w.op); f.appendChild(v); st.appendChild(f); return f; });
const knoppen = W.map((w, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", w.n); b.style.backgroundImage = `url("${A + w.p}")`; b.addEventListener("click", () => ga(i)); $("hf-lijst").appendChild(b); return b; });
const h = $("hf-h"), a = $("hf-a"), s = $("hf-s");
let cur = -1, slot = 0, aan = false;
function ga(i){ i = (i + W.length) % W.length; if (i === cur || Date.now() < slot) return; slot = Date.now() + 700; const oud = cur; cur = i; const w = W[i];
  figs.forEach((f, k) => { f.classList.toggle("on", k === i); f.classList.toggle("uit", k === oud); const v = f.firstChild;
    if (k === i){ if (!v.src) v.src = v.dataset.src; if (!reduce && aan) v.play().catch(() => {}); } else if (k !== oud) v.pause(); });
  setTimeout(() => figs.forEach((f, k) => { if (k !== cur){ f.classList.remove("uit"); f.firstChild.pause(); } }), 950);
  knoppen.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i); });
  root.classList.toggle("licht", !!w.licht && aan);
  h.classList.add("weg"); s.classList.add("weg"); a.firstChild.textContent = w.n; a.href = w.url; if (w.url[0] === "/"){ a.removeAttribute("target"); a.removeAttribute("rel"); } else { a.target = "_blank"; a.rel = "noopener"; }
  s.textContent = w.s; $("hf-nr").textContent = String(i + 1).padStart(2, "0") + " / " + String(W.length).padStart(2, "0") + " · " + w.l;
  requestAnimationFrame(() => requestAnimationFrame(() => { h.classList.remove("weg"); s.classList.remove("weg"); }));
  if (oud >= 0 && TM.snd) TM.snd(1); }
const zet = on => { aan = on; root.classList.toggle("film", on); root.classList.toggle("licht", on && cur >= 0 && !!W[cur].licht);
  const v = cur >= 0 && figs[cur].firstChild; if (v){ if (on && !reduce) v.play().catch(() => {}); else v.pause(); } };
TM.homeOn = zet;
/* het beeld zelf is ook de link */
st.addEventListener("click", () => { if (cur >= 0) a.click(); });
let acc = 0; addEventListener("wheel", e => { if (!aan || root.classList.contains("menu")) return; acc += e.deltaY; if (Math.abs(acc) > 60){ ga(cur + Math.sign(acc)); acc = 0; } }, { passive:true });
addEventListener("keydown", e => { if (!aan || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)){ e.preventDefault(); ga(cur + 1); } if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)){ e.preventDefault(); ga(cur - 1); } });
let ty = null, tx0 = 0; addEventListener("touchstart", e => { if (!aan || e.target.closest(".top,.hf-lijst")){ ty = null; return; } ty = e.touches[0].clientY; tx0 = e.touches[0].clientX; }, { passive:true });
addEventListener("touchend", e => { if (ty === null || !aan) return; const dy = e.changedTouches[0].clientY - ty, dx = e.changedTouches[0].clientX - tx0, d = Math.abs(dy) > Math.abs(dx) ? dy : dx; if (Math.abs(d) > 40) ga(cur + (d < 0 ? 1 : -1)); ty = null; }, { passive:true });
document.addEventListener("visibilitychange", () => { const v = cur >= 0 && figs[cur].firstChild; if (!v || !aan || reduce) return; document.hidden ? v.pause() : v.play().catch(() => {}); });
if (!TM.SPA) zet(true);
ga(0);
})();
