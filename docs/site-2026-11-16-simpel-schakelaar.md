# thijsmensink.nl: schakelaar "simpel / alles" (live sinds 16 nov 2026)

Stand: 16 november 2026, avond. Live gezet op verzoek van Thijs ("Dit is top, push"). Netlify-deploy 6afb5f7661d8a53a841c64c0.

**Bijgewerkt 17 nov 2026, ochtend:** de Mac-map is gelijk aan live (uitgepakt uit `raw/laatste-sync.zip`; `raw/source/page4.html` sha256 begint met 91b15c9c). Opnieuw gedeployd (Netlify-deploy 6afbf15dd0703bbbf1095ca1) met:
- `img/merkkit.jpg` en `img/fosje.jpg`: screenshots van merkkit.nl en fosje.com, via Chrome gemaakt op 17 nov. Alleen Boek van jou heeft nog geen beeld.
- de `inspiratie.json` van de Mac (75 items; de 15 nieuwe van maandag 16 nov stonden nog niet live).
- In `raw/source/` op de Mac staan nu ook `patch_simpel.py` en `patch_webgl.py`.

## Wat het is
- De huidige site blijft volledig bestaan. In de balk staat op de homepage een schakelaar met twee standen.
- **simpel** (standaard): alleen de claim en een muur van beelden met werk. Elke tegel is beeld of video, naam en een klein label, en linkt direct naar de site. Geen menu, geen uitleg.
- **alles**: de volledige homepage zoals die was, met menu en alle pagina's.
- De keuze wordt onthouden (localStorage `tm-mode`). Op andere pagina's (essays, over, enzovoort) is de schakelaar niet zichtbaar en staat het gewone menu er.
- Aanleiding: feedback dat de site groot en complex is, en Thijs wil zo min mogelijk tekst, liever beeld en video. Hij wil de huidige site niet kwijt.

## Claim
Op 16 nov 2026 gewijzigd op verzoek van Thijs: "Saving the world from boring brands" (was "boring ideas"). Zit in het script hieronder (stap 7) en in `build.py` en `prerender.py` (og- en metabeschrijving). Bij live zetten ook bijwerken: `claude/positionering.md`, het overdrachtsdocument voor essays en eventuele vermeldingen in de lab-tools.

## Tegels (const WALL in page4.html)
Sterrenstof, My Memory Lane (video), Merkkit, Fosje, AI Merk Spiegel, Boek van jou (binnenkort, geen link), de vijf lab-tools, Kemari (video) en Sticky Bandits (video).
Ontbreekt een beeld, dan staat de naam groot in het vak. Nog nodig: `img/merkkit.jpg`, `img/fosje.jpg`, `img/boek-van-jou.jpg` (liggend, minstens 1600 px breed). Zodra die in `img/` staan, verschijnen ze vanzelf.

## Stand van de bestanden
- Live gebouwd vanuit de Mac-bron van 10 nov (sha256 begint met 6a4262ad) plus het script hieronder. Resultaat `page4.html`: sha256 begint met 91b15c9c. Gecontroleerd: essays, lab en inspiratie (81 items) op live waren op 16 nov gelijk aan die bron, en bouw plus prerender van de 10-nov-bron gaven byte voor byte de deploy van 10 nov.
- Sessie-uitvoer: `simpel-switch/` (page4.html, build.py, prerender.py, patch_simpel.py) en `site-sync-simpel.zip` (alle html, sitemap, robots, _redirects en raw/source) voor de Mac.
- `thijsmensink-nl/index.html` in het project is de nieuwe geprerenderde home (simpele weergave).
- Voorbeeld-artifact (privé): https://claude.ai/artifact/VvVf9aDAGUmasUnJg1uDod
- De eerdere tekstlijst-versie (`claude/concepten/site-2026-11-16-simpel.html`) is vervallen.

## Nog te doen
1. Beeld voor Boek van jou (`img/boek-van-jou.jpg`, liggend) van Thijs.
2. WebGL: zie `claude/concepten/site-2026-11-16-webgl-muur.md`. Niet live.

## Script (patch_simpel.py)
```python
import re, sys
p='page4.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n, (c, a[:80])
    s=s.replace(a,b)

# 1. vroeg script: weergave onthouden
rep('''try{var t=localStorage.getItem("tm-theme");if(t==="dark"||t==="light")d.dataset.theme=t}catch(e){}''',
'''try{var t=localStorage.getItem("tm-theme");if(t==="dark"||t==="light")d.dataset.theme=t}catch(e){}
var md="simpel";try{if(localStorage.getItem("tm-mode")==="alles")md="alles"}catch(e){}
d.dataset.mode=md;if(/^\\/?(index\\.html)?$/.test(location.pathname)){d.dataset.h="home";if(md==="simpel")d.classList.add("simp-on")}''')

# 2. schakelaar in de balk
rep('''    <nav class="nav" id="nav" aria-label="Hoofdmenu">''',
'''    <div class="mode" id="mode" role="group" aria-label="Weergave">
      <button type="button" data-setmode="simpel" aria-pressed="true">simpel</button>
      <button type="button" data-setmode="alles" aria-pressed="false">alles</button>
    </div>
    <nav class="nav" id="nav" aria-label="Hoofdmenu">''')

# 3. home: simpel of alles
claim_old='''    <h1 class="claim">
      <span class="ln l1"><svg class="crest" viewBox="0 0 79 94" aria-hidden="true"><use href="#i-shield"/></svg><span>Saving the</span></span>
      <span class="ln l2"><span>world from</span></span>
      <span class="ln l3"><span><span class="boring" id="boring" tabindex="0" title="Nog een?">boring</span> ideas</span></span>
    </h1>'''
rep('''const V = {};
V.home = () => `
  <section class="shell hero">
'''+claim_old, '''const V = {};
const claimHTML = () => `<h1 class="claim">
      <span class="ln l1"><svg class="crest" viewBox="0 0 79 94" aria-hidden="true"><use href="#i-shield"/></svg><span>Saving the</span></span>
      <span class="ln l2"><span>world from</span></span>
      <span class="ln l3"><span><span class="boring" id="boring" tabindex="0" title="Nog een?">boring</span> ideas</span></span>
    </h1>`;
/* SIMPEL (16 nov 2026) — de korte versie van de homepage: alleen werk, in beeld. De schakelaar in de balk wisselt tussen "simpel" en "alles" (de volledige site).
   Volgorde = volgorde op de pagina. img = bestandsnaam in img/ zonder extensie; ontbreekt het beeld, dan staat de naam groot in het vak.
   vid = sleutel in video/ (stil fragment). url = extern, h = interne pagina, lab = slug uit LAB_RAW (neemt de url daar vandaan), soon = nog geen link. */
const WALL = [
  { n:"Sterrenstof™", l:"sterrenstof.ai", img:"sterrenstof", url:"https://sterrenstof.ai", big:true },
  { n:"My Memory Lane", l:"mymemorylane.nl", img:"my-memory-lane", vid:"my-memory-lane-loop", url:"https://www.mymemorylane.nl" },
  { n:"Merkkit", l:"merkkit.nl", img:"merkkit", url:"https://merkkit.nl" },
  { n:"Fosje", l:"fosje.com", img:"fosje", url:"https://fosje.com" },
  { n:"AI Merk Spiegel", l:"aimerkspiegel.nl", img:"ai-merk-spiegel", url:"https://aimerkspiegel.nl" },
  { n:"Boek van jou", l:"binnenkort", img:"boek-van-jou", soon:true },
  { n:"Wat kost 2027 mij?", l:"lab", img:"lab-wat-kost-2027", lab:"wat-kost-2027" },
  { n:"vanavond.", l:"lab", img:"lab-vanavond", lab:"vanavond" },
  { n:"Weet wat je eet", l:"lab", img:"essay-weet-wat-je-eet", lab:"weet-wat-je-eet" },
  { n:"Bijtelling op je EV", l:"lab", img:"essay-even-uitrekenen", lab:"bijtelling" },
  { n:"Salderings-calculator", l:"lab", img:"essay-iedereen-had-dezelfde-vraag", lab:"salderen" },
  { n:"Kemari®", l:"2020", img:"kemari", vid:"kemari-loop", h:"case-kemari" },
  { n:"Sticky Bandits", l:"2017", img:"sticky-bandits", vid:"sticky-bandits-loop", h:"case-sticky-bandits" },
];
const tileHTML = t => {
  const im = (t.vid && IMG[t.img + "-film"]) || IMG[t.img];
  const url = t.lab ? (LAB_RAW.find(x => x.slug === t.lab) || {}).url : t.url;
  const tag = t.soon ? "div" : "a";
  const href = t.soon ? "" : t.h ? ` href="#${t.h}" aria-label="${esc(t.n)}"` : ` href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(t.n)}, opent in een nieuw tabblad"`;
  return `<${tag} class="tile${t.big ? " big" : ""}${t.soon ? " soon" : ""}"${href}>
      <div class="tile-m">${t.vid && VID[t.vid] ? `<video class="work-vid" muted loop playsinline preload="none" aria-hidden="true"${im ? ` poster="${im}"` : ""} data-src="${VID[t.vid]}"></video>` : ""}${im ? `<img src="${im}" alt="" loading="lazy">` : `<div class="tile-ph"><span>${esc(t.n)}</span></div>`}</div>
      <div class="tile-c"><b>${esc(t.n)}</b><span>${esc(t.l)}</span>${t.soon ? "" : arrowNE}</div>
    </${tag}>`;
};
const simpHTML = () => `
  <section class="shell hero simp">
    ${claimHTML()}
    <div class="wall">${WALL.map(tileHTML).join("")}</div>
    <div class="simp-end"><button class="btn solid" type="button" data-setmode="alles">bekijk alles ${arrowNE}</button><a class="btn" href="mailto:info@thijsmensink.nl" data-mail>mail me</a></div>
  </section>`;
const getMode = () => document.documentElement.dataset.mode === "alles" ? "alles" : "simpel";
V.home = () => getMode() === "simpel" ? simpHTML() : homeFull();
const homeFull = () => `
  <section class="shell hero">
    ${claimHTML()}''')

# 4. render: weergave bijhouden
rep('''  app.innerHTML = `<div class="view">${html}</div>`;
  fixLinks(document);''','''  app.innerHTML = `<div class="view">${html}</div>`;
  document.documentElement.dataset.h = h; syncMode();
  fixLinks(document);''')
rep('''function render(){
  const h = curH();''','''function syncMode(){
  const d = document.documentElement, m = getMode();
  d.classList.toggle("simp-on", m === "simpel" && curH() === "home");
  document.querySelectorAll("#mode button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.setmode === m)));
}
function setMode(m){
  document.documentElement.dataset.mode = m === "alles" ? "alles" : "simpel";
  try { localStorage.setItem("tm-mode", getMode()); } catch (e) {}
  if (curH() === "home") render(); else syncMode();
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-setmode]"); if (b) setMode(b.dataset.setmode); });
function render(){
  const h = curH();''')

# 5. cursor "bekijk" ook op de tegels
rep('main a.card, main a.work, main a.es-row','main a.card, main a.work, main a.tile, main a.es-row')

# 6. stijl
css = '''
/* ===== simpel (16 nov 2026): schakelaar "simpel / alles" + de beeldmuur met werk. Stijl volgt "zacht". ===== */
.mode{display:none;margin-left:auto;padding:3px;border-radius:999px;background:var(--panel);font:400 .78rem var(--f-mono)}
:root[data-h="home"] .mode{display:inline-flex}
:root[data-h="home"] .nav{margin-left:0}
.mode button{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;color:var(--soft);transition:background .25s,color .25s}
.mode button:hover{color:var(--head)}
.mode button[aria-pressed="true"]{background:var(--head);color:var(--paper)}
.mode button:focus-visible{outline:2px solid var(--head);outline-offset:2px}
.simp-on .nav,.simp-on .menu-btn,.simp-on .foot .shell>.row{display:none}
.simp-on .foot .wmbig{margin-top:0}
.simp{padding-bottom:clamp(40px,6vw,90px)}
.wall{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(30px,3.2vw,48px) clamp(14px,1.6vw,24px);margin-top:clamp(28px,4vw,56px)}
.tile{display:block;min-width:0;color:var(--txt);text-decoration:none}
.tile-m{position:relative;overflow:hidden;aspect-ratio:16/10;border-radius:14px;background:var(--panel)}
.tile-m img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--ease)}
.tile-m img[src*="sterrenstof"]{object-position:50% 20%}
a.tile:hover .tile-m img{transform:scale(1.035)}
a.tile:focus-visible{outline:2px solid var(--head);outline-offset:6px;border-radius:14px}
.tile-ph{position:absolute;inset:0;display:grid;place-items:center;padding:8%;background:var(--blush);color:var(--head)}
.tile-ph span{font-weight:500;font-size:clamp(2rem,9vw,3.4rem);line-height:1;letter-spacing:-.04em;text-align:center}
.tile-c{display:flex;align-items:baseline;gap:10px;margin-top:12px}
.tile-c b{font-weight:500;font-size:1.15rem;letter-spacing:-.015em;color:var(--head)}
.tile-c span{min-width:0;font:400 .78rem var(--f-mono);color:var(--soft)}
.tile-c svg{flex:none;width:12px;height:12px;margin-left:auto;color:var(--head);transition:transform .35s var(--ease)}
a.tile:hover .tile-c svg{transform:translate(3px,-3px)}
.tile.soon .tile-ph{color:var(--soft)}
.simp-end{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:clamp(48px,6vw,90px)}
.simp-end .btn{min-width:0;cursor:pointer}
@media (min-width:700px){
  .wall{grid-template-columns:repeat(2,minmax(0,1fr))}
  .tile.big{grid-column:1/-1}
  .tile.big .tile-m{aspect-ratio:21/9}
  .tile-ph span{font-size:clamp(2rem,4vw,3.4rem)}
}
@media (min-width:1100px){
  .wall{grid-template-columns:repeat(3,minmax(0,1fr))}
  .simp .claim{display:flex;flex-wrap:wrap;gap:0 .24em;font-size:min(5.6vw,6.6rem)}
}
@media (max-width:520px){
  :root[data-h="home"] .top .shell{gap:10px}
  :root[data-h="home"] .brand .wm{width:96px}
  :root[data-h="home"] .menu-btn{margin-left:0}
  .mode button{padding:6px 10px}
}
</style>

<!--SPRITE-->'''
rep('''</style>

<!--SPRITE-->''', css)
# 7. claim (16 nov 2026): "boring ideas" wordt "boring brands", overal in de bron
s = s.replace('boring ideas','boring brands').replace('</span> ideas','</span> brands')
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s))
```
