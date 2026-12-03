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
