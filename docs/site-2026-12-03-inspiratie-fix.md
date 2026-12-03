# thijsmensink.nl: inspiratiepagina loopt vast op iPhone (3 dec 2026)

Stand: 3 december 2026, nacht. Oplossing gebouwd en getest, **nog niet live**. Wacht op "zet live" van Thijs en op een bereikbare Mac.

## Melding
Thijs stuurde een schermafbeelding van Safari op iPhone: "Er heeft zich herhaaldelijk een probleem voorgedaan op https://thijsmensink.nl/inspiratie/". Dat is de melding die Safari geeft als de pagina meermaals is afgebroken, meestal door geheugengebrek.

## Waarschijnlijke oorzaak (niet op een iPhone kunnen bewijzen)
- De pagina toont alle inspiratie-items in één keer: 105 uit `inspiratie.json` (stand live 30 nov, allemaal met beeld) plus 21 uit de bron, samen ruim 120 tegels.
- De beelden komen op volle grootte van andere sites (awwwards, recent.design, marketingfacts, frankwatching), veel als grote png.
- Elke maandag komen er 15 bij. De pagina is dus langzaam over de grens gegroeid.

## Oplossing
1. Een beeld laadt pas als het bijna in beeld is en wordt weer losgelaten als het ver uit beeld is (`shotScan` in page4.html). In de test staan er op telefoonformaat hooguit 8 beelden tegelijk geladen, tegen ruim 100 eerder.
2. Beelden komen verkleind binnen via Netlify (`/.netlify/images`, 640 of 960 px breed; lichtbak 1400). Daarvoor is `netlify.toml` met `[images] remote_images` nodig in de hoofdmap van de site, dus ook in de Mac-map.
3. Lukt de verkleinde versie niet, dan volgt het origineel; lukt dat ook niet, dan wordt de tegel een tekstkaart (bestond al).
4. Nieuwe bron in `inspiratie.json`? Zet het domein in `SHOT_CDN` (page4.html) en in `netlify.toml`, anders laadt dat beeld op volle grootte.

## Getest
Testbrowser op telefoonformaat met een nagebootste verkleindienst: scrollen over de hele pagina, lichtbak, en het geval dat de verkleindienst faalt. Niet getest: een echte iPhone, en of Netlify de verkleinde beelden echt levert (kan pas na deploy).

## Toepassen
- Mijn kopie van `inspiratie.json` is van 17 nov (75 items); live staan er 105. Daarom eerst de Mac-map ophalen en daar bouwen, anders verdwijnen de items van 23 en 30 nov.
- Op `raw/source/page4.html` van de Mac (verwacht sha256 7040f81f...) `patch_inspiratie.py` draaien, `netlify.toml` in de hoofdmap zetten, bouwen, prerenderen, deployen, en na de deploy één verkleind beeld opvragen om te controleren dat Netlify het levert.
- Bestanden: sessie-uitvoer `inspiratie-fix/` (patch_inspiratie.py, netlify.toml, page4-met-fix.html).

## netlify.toml
```toml
# thijsmensink.nl is een statische site: deze map wordt in zijn geheel gepubliceerd (alles behalve raw/ hoort erin).
# [images]: Netlify mag de inspiratiebeelden van deze sites verkleinen. Zie shotUrl en SHOT_CDN in raw/source/page4.html.
[images]
  remote_images = [
    "https://assets\\.awwwards\\.com/.*",
    "https://cdn\\.recent\\.design/.*",
    "https://www\\.marketingfacts\\.nl/.*",
    "https://www\\.frankwatching\\.com/.*",
    "https://mobbin\\.com/.*"
  ]
```

## Script (patch_inspiratie.py)
```python
# Inspiratiepagina liet telefoons vastlopen (3 dec 2026). Draai in de map met page4.html, na patch_vertical.py.
p='page4.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90])
    s=s.replace(a,b)

# 1. beelden op het bord en in de strook: geen eigen src meer, de lader hieronder regelt het
rep('''<span class="mb-im has-img"${ar ? ` style="--ar:${ar}"` : ""}><img src="${esc(shotImg(s))}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>''',
    '''<span class="mb-im has-img"${ar ? ` style="--ar:${ar}"` : ""}><img src="${PIX}" data-shot-src="${esc(shotImg(s))}" alt="" decoding="async" referrerpolicy="no-referrer"></span>''')

# 2. de lader
rep('''const shotImg = s => IMG["shot-" + s.slug] || s.src || "";''','''const shotImg = s => IMG["shot-" + s.slug] || s.src || "";
/* INSPIRATIE-BEELDEN (3 dec 2026) — de pagina liet een telefoon vastlopen: ruim honderd grote beelden van andere sites stonden tegelijk in het geheugen.
   Nu laadt een beeld pas als het bijna in beeld is, verkleind via Netlify (netlify.toml, [images]), en wordt het weer losgelaten als het ver uit beeld is.
   Lukt de verkleinde versie niet, dan volgt het origineel; lukt dat ook niet, dan wordt het een tekstkaart (zie de error-afhandeling verderop).
   Nieuwe bron in inspiratie.json? Zet het domein in SHOT_CDN en in netlify.toml, anders laadt het origineel op volle grootte. */
const PIX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const SHOT_CDN = /^https:\\/\\/(assets\\.awwwards\\.com|cdn\\.recent\\.design|www\\.marketingfacts\\.nl|www\\.frankwatching\\.com|mobbin\\.com)\\//;
const shotUrl = (u, w) => SHOT_CDN.test(u) ? `/.netlify/images?url=${encodeURIComponent(u)}&w=${w}&q=72` : u;
const shotAttrs = (u, w) => { const c = shotUrl(u, w); return `src="${esc(c)}"${c !== u ? ` data-try="cdn" data-shot-src="${esc(u)}" data-on="1"` : ""}`; };
let shotT = 0;
function shotScan(){
  const ims = document.querySelectorAll(".mb-im img[data-shot-src]"); if (!ims.length) return;
  const vh = innerHeight, dpr = Math.min(devicePixelRatio || 1, 3);
  ims.forEach(im => { const r = im.parentElement.getBoundingClientRect(); if (!r.width && !r.height) return;
    if (r.bottom > -vh * .8 && r.top < vh * 1.8){ if (im.dataset.on !== "1"){ im.dataset.on = "1"; const u = im.dataset.shotSrc, c = shotUrl(u, r.width * dpr > 700 ? 960 : 640); im.dataset.try = c === u ? "orig" : "cdn"; im.src = c; } }
    else if ((r.bottom < -vh * 3 || r.top > vh * 4) && im.dataset.on === "1"){ im.dataset.on = "0"; im.dataset.try = ""; im.src = PIX; } });
}
const shotKick = () => { if (shotT) return; shotT = setTimeout(() => { shotT = 0; shotScan(); }, 120); };
addEventListener("scroll", shotKick, { passive: true }); addEventListener("resize", shotKick);''')

# 3. mislukt de verkleinde versie, probeer dan eerst het origineel
rep('''  const im = e.target; if (!(im instanceof HTMLImageElement)) return;
  const tile = im.closest(".mb-it"), inLb = im.closest("#lb-fig");''','''  const im = e.target; if (!(im instanceof HTMLImageElement)) return;
  if (im.dataset.try === "cdn"){ im.dataset.try = "orig"; im.src = im.dataset.shotSrc; return; }
  if (im.getAttribute("src") === PIX) return;
  const tile = im.closest(".mb-it"), inLb = im.closest("#lb-fig");''')

# 4. lichtbak en menu: ook verkleind
rep('''im ? `<img src="${esc(im)}" alt="${esc(s.title)}${s.by ? ", " + esc(s.by) : ""}" referrerpolicy="no-referrer">` : typeCard(s,i);''',
    '''im ? `<img ${shotAttrs(im, 1400)} alt="${esc(s.title)}${s.by ? ", " + esc(s.by) : ""}" referrerpolicy="no-referrer">` : typeCard(s,i);''')
rep('''<img src="${esc(shotImg(x))}" alt="" loading="lazy" referrerpolicy="no-referrer"></a>`).join(""); } };''',
    '''<img ${shotAttrs(shotImg(x), 320)} alt="" loading="lazy" referrerpolicy="no-referrer"></a>`).join(""); } };''')

# 5. scannen na elke opbouw, na filteren en na schudden
rep('''    document.querySelectorAll("#mb .mb-it").forEach(it => { it.hidden = b.dataset.f !== "alles" && it.dataset.cat !== b.dataset.f; });
  }));''','''    document.querySelectorAll("#mb .mb-it").forEach(it => { it.hidden = b.dataset.f !== "alles" && it.dataset.cat !== b.dataset.f; });
    shotKick();
  }));''')
rep('''    if (f !== "alles") mb.querySelectorAll(".mb-it").forEach(it => { it.hidden = it.dataset.cat !== f; });
  });''','''    if (f !== "alles") mb.querySelectorAll(".mb-it").forEach(it => { it.hidden = it.dataset.cat !== f; });
    shotScan();
  });''')
rep('''function bindShots(){
  const fs = document.querySelectorAll(".mb-f");''','''function bindShots(){
  shotScan(); setTimeout(shotScan, 400);
  const fs = document.querySelectorAll(".mb-f");''')
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s))
```
