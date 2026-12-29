#!/usr/bin/env python3
"""Bouwt de nieuwe vorm van thijsmensink.nl.

Inhoud komt uit de bestaande, geprerenderde pagina's in de hoofdmap van de repository
(teksten blijven dus letterlijk gelijk). Vorm komt uit nieuw/src/.

  python3 nieuw/build.py            -> nieuw/dist/  (losse pagina per URL, klaar voor Netlify)
  python3 nieuw/build.py --preview  -> ook nieuw/preview/index.html (alles in één bestand, voor een voorbeeld)

Nodig: beautifulsoup4.
"""
import base64, html, json, re, shutil, sys
from pathlib import Path
from bs4 import BeautifulSoup

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = HERE / "src"
DIST = HERE / "dist"
PREV = HERE / "preview"

PALS = [
    dict(n="zacht",  dark=0, paper="#fafafa", txt="#2b2725", head="#191615", soft="#6f6a66", line="#e7e6e3", fill="#d63a2f", on="#ffffff"),
    dict(n="nacht",  dark=1, paper="#121110", txt="#e9e6e2", head="#f6f4f1", soft="#a39e99", line="#2a2826", fill="#e8493d", on="#ffffff"),
    dict(n="kobalt", dark=1, paper="#2340ff", txt="#eef0ff", head="#ffffff", soft="#c3ccff", line="#3b55ff", fill="#ffd83d", on="#191615"),
    dict(n="lila",   dark=0, paper="#e3dcfb", txt="#2a2440", head="#1c1633", soft="#6a6385", line="#d2c9f1", fill="#ff4a2b", on="#ffffff"),
    dict(n="crème",  dark=0, paper="#f2e9d9", txt="#464646", head="#2b2a29", soft="#766f66", line="#e4d9c6", fill="#f87472", on="#2b2a29"),
    dict(n="perzik", dark=0, paper="#febe98", txt="#464646", head="#2b2624", soft="#6e5445", line="#f3ab82", fill="#d8443f", on="#ffffff"),
    dict(n="roos",   dark=0, paper="#df7f83", txt="#3a2224", head="#2a1719", soft="#6a383c", line="#d17076", fill="#f2e9d9", on="#2a1719"),
    dict(n="bos",    dark=1, paper="#14261d", txt="#e4eadc", head="#eef2e6", soft="#9db3a4", line="#24392e", fill="#d7ff4f", on="#14261d"),
]

PAL_JS = """(function(){var P=%s,r=document.documentElement,TM=window.TM={PALS:P,A:"%s",SPA:%s,onPal:[],pal:0};r.classList.add("js");try{if(sessionStorage.getItem("tm-cur")==="1"&&!matchMedia("(prefers-reduced-motion:reduce)").matches)r.classList.add("arrive")}catch(e){}
TM.setPal=function(i){i=((i%%P.length)+P.length)%%P.length;TM.pal=i;var p=P[i];r.dataset.theme=p.dark?"dark":"light";r.style.colorScheme=p.dark?"dark":"light";
["paper","txt","head","soft","line","fill","on"].forEach(function(k){r.style.setProperty("--"+k,p[k])});
var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=p.paper;
try{sessionStorage.setItem("pal",i);localStorage.setItem("palLast",i)}catch(e){}TM.onPal.forEach(function(f){f(i)})};
/* elk bezoek een andere kleur; binnen één bezoek blijft hij gelijk */
var i=null;try{var q=/[?&]kleur=(\\d)/.exec(location.search);if(q)i=+q[1];else{var s=sessionStorage.getItem("pal");if(s!==null)i=+s}}catch(e){}
if(i===null){var l=null;try{l=localStorage.getItem("palLast")}catch(e){}i=Math.floor(Math.random()*P.length);if(l!==null&&i===+l)i=(i+1)%%P.length}
TM.setPal(i)})();"""

LEGACY_HASH = """(function(){var h=location.hash.slice(1);if(!h)return;var m=/^(essay|case)-(.+)$/.exec(h),t=m?(m[1]==="essay"?"/essays/":"/projecten/")+m[2]+"/":(/^(projecten|lab|essays|over|spreker|boek|inspiratie|contact)$/.test(h)?"/"+h+"/":null);if(t)location.replace(t)})();"""

NAV = [("projecten", "werk"), ("lab", "lab"), ("essays", "essays"), ("over", "over"), ("spreker", "spreker"), ("boek", "boek"), ("inspiratie", "inspiratie")]
RATIOS = ["3/4", "1/1", "16/10", "2/3", "4/5", "5/4", "9/14", "1/1", "4/3", "3/4", "16/9", "4/5"]
TYPE_C = ["fill", "deep", "blush"]
PIX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
esc = lambda s: html.escape(str(s or ""), quote=True)


def routes():
    out = ["/"]
    for p in sorted(ROOT.glob("*/index.html")) + sorted(ROOT.glob("*/*/index.html")):
        rel = p.parent.relative_to(ROOT).as_posix()
        if rel.split("/")[0] in ("nieuw", "raw", "docs", "Claude outputs", "_site"):
            continue
        out.append("/" + rel)
    return out


def header(route):
    links = "".join(f'<a href="/{h}"{" aria-current=\"page\"" if route.startswith("/" + h) else ""}>{t}</a>' for h, t in NAV)
    return f'''<header class="top">
  <a class="brand" href="/" aria-label="Thijs Mensink, home"><svg class="sh" viewBox="0 0 79 94"><use href="#i-shield"/></svg><svg class="wm" viewBox="0 0 288 49"><use href="#i-wordmark"/></svg></a>
  <nav class="mono" aria-label="Hoofdmenu">{links}<a class="m-only" href="/contact">contact</a></nav>
  <a class="cta mono" href="/contact">contact ↗</a>
  <button class="menu-b mono" type="button" id="menub" aria-expanded="false">menu<i></i></button>
</header>'''


FOOTER = '''<footer class="end"><div class="end-in">
  <p class="end-motto" data-patfill>Kan niet,<br>bestaat niet!</p>
  <div class="end-row">
    <nav aria-label="Voet">''' + "".join(f'<a href="/{h}">{t}</a>' for h, t in NAV) + '''<a href="/contact">contact</a></nav>
    <a href="mailto:info@thijsmensink.nl">info@thijsmensink.nl</a>
    <button type="button" data-snd aria-pressed="false">geluid</button>
    <button type="button" data-pal aria-label="Volgende kleur">kleur</button>
  </div>
</div></footer>'''


def inspiratie_tiles():
    shots = json.loads((ROOT / "inspiratie.json").read_text())
    out = []
    for i, s in enumerate(shots):
        ar = RATIOS[i % len(RATIOS)]
        rot = (1 if i % 2 else -1) * (0.4 + (i % 3) * 0.3)
        label = esc(s["title"]) + (", " + esc(s["by"]) if s.get("by") else "") + (", via " + esc(s["site"]) if s.get("site") else "")
        data = f'data-shot="{i}" data-cat="{esc(s["cat"])}" data-slug="{esc(s["slug"])}" data-t="{esc(s["title"])}" data-by="{esc(s.get("by"))}" data-site="{esc(s.get("site"))}" data-url="{esc(s.get("url"))}" data-src="{esc(s.get("src"))}"'
        if s.get("src"):
            vis = f'<span class="mb-im" style="--ar:{ar}"><img src="{PIX}" data-shot-src="{esc(s["src"])}" alt="" decoding="async" referrerpolicy="no-referrer"></span>'
            cap = f'<span class="mb-t">{esc(s["title"])}</span>'
        else:
            w, h = map(int, ar.split("/"))
            tall = ar if w / h <= 1 else ("1/1" if len(s["title"]) < 42 else "3/4")
            vis = f'<span class="mb-type" data-c="{TYPE_C[i % 3]}" style="--ar:{tall}"><span class="mb-q">{esc(s["title"])}</span><span class="mb-src">{esc(s.get("by"))}{" · " + esc(s["site"]) if s.get("site") else ""}</span></span>'
            cap = ""
        out.append(f'<button class="mb-it" type="button" {data} style="--rot:{rot:.1f}deg" aria-label="{label}">{vis}<span class="mb-cap"><span class="mb-cat">.{esc(s["cat"])}</span>{cap}<span class="mb-by">{esc(s.get("by"))}{" · via " + esc(s["site"]) if s.get("site") else ""}</span></span></button>')
    cats = {}
    for s in shots:
        cats[s["cat"]] = cats.get(s["cat"], 0) + 1
    filt = f'<button class="mb-f" type="button" data-f="alles" aria-pressed="true">alles<sup>{len(shots)}</sup></button>' + "".join(
        f'<button class="mb-f" type="button" data-f="{c}" aria-pressed="false">{c}<sup>{cats[c]}</sup></button>' for c in ("design", "marketing", "strategie") if c in cats
    ) + '<button class="mb-f mb-shuffle" type="button" id="mb-shuffle">shuffle ↻</button>'
    return filt, "".join(out)


LIGHTBOX = '''<dialog class="lb" id="lb" aria-label="Inspiratie"><div class="lb-in">
  <div class="lb-fig" id="lb-fig"></div>
  <div class="lb-side"><span class="lbl" id="lb-cat" style="margin:0"></span><h2 id="lb-t"></h2><p id="lb-note"></p><div class="lb-meta" id="lb-meta"></div>
    <div class="lb-nav"><button type="button" id="lb-prev">← vorige</button><button type="button" id="lb-next">volgende →</button><button type="button" id="lb-x">sluit ×</button></div></div>
</div></dialog>'''


def view(route):
    """Haalt de inhoud en de kop-gegevens van één bestaande pagina op."""
    page = BeautifulSoup((ROOT / route.strip("/") / "index.html").read_text(), "html.parser")
    head = page.head
    meta = dict(title=head.title.string.strip() if head.title else "Thijs Mensink", tags=[])
    for t in head.find_all(["meta", "link"]):
        key = t.get("name") or t.get("property") or " ".join(t.get("rel", []))
        if key in ("description", "og:title", "og:description", "og:url", "og:type", "og:locale", "og:image", "twitter:card", "twitter:image", "canonical", "icon", "robots"):
            meta["tags"].append(str(t))
    if route == "/":
        return meta, None
    if route == "/lab":
        # Het lab is sinds 29 dec het echte lab (uitvindingen). De vijf tools van de oude labpagina staan nu bij essays.
        meta["tags"] = [re.sub(r'content="Het lab van Thijs Mensink:[^"]*"', f'content="{LAB_DESC}"', t) for t in meta["tags"]]
        return meta, (SRC / "lab-body.html").read_text()
    v = page.select_one("main#app .view")
    for el in v.find_all(True):
        cls = [c for c in el.get("class", []) if c != "in"]
        if cls: el["class"] = cls
        elif el.has_attr("class"): del el["class"]
        st = el.get("style")
        if st and "transition-delay" in st:
            st = re.sub(r"transition-delay:\s*[^;]+;?\s*", "", st).strip()
            if st: el["style"] = st
            else: del el["style"]
    for h1 in v.select(".pj-head h1, .page-head h1"):
        inner = h1.decode_contents(); h1.clear(); h1.append(BeautifulSoup(f"<span>{inner}</span>", "html.parser"))
    if route == "/inspiratie":
        filt, tiles = inspiratie_tiles()
        f = v.select_one(".mb-filters"); f.clear(); f.append(BeautifulSoup(filt, "html.parser"))
        m = v.select_one("#mb"); m.clear(); m.append(BeautifulSoup(tiles, "html.parser"))
        m.insert_after(BeautifulSoup(LIGHTBOX, "html.parser"))
    if route == "/essays":
        lab = BeautifulSoup((ROOT / "lab/index.html").read_text(), "html.parser")
        tools = '<div class="lbl rv">.tools</div>' + str(lab.select_one(".lab-tot")) + str(lab.select_one(".lab-list")).replace("exp. ", "tool ") + '<div style="height:clamp(64px,8vw,120px)"></div>'
        v.select_one(".cross").insert_before(BeautifulSoup(tools, "html.parser"))
    out = v.decode_contents()
    if route in BANDS:
        out = f'<div class="shell pat-wrap"><div class="pat-band" data-pat="{BANDS[route][0]}" style="--pb:{BANDS[route][1]}"></div></div>' + out
    out = re.sub(r'''(["'(=]\s*)(img|video)/''', r"\1{{A}}\2/", out)
    return meta, out


LAB_DESC = "Lab van Thijs Mensink. Uitvindingen die theoretisch kunnen en praktisch mogen. Van kleding tot vervoer tot energie."

# De cases die op de homepage een patroon hebben, krijgen dat patroon als omslag (nummer van het patroon, kleur als er geen WebGL is).
BANDS = {"/projecten/sterrenstof": (0, "#000000"), "/projecten/my-memory-lane": (1, "#121848"), "/projecten/kemari": (5, "#6e28ff"), "/projecten/sticky-bandits": (6, "#101246")}

NOT_FOUND = '<section class="shell nf"><h1 data-patfill>404</h1><p>Kan niet, bestaat niet!</p><p style="font-size:1rem;letter-spacing:0;font-weight:400"><a href="/">terug naar het werk</a></p></section>'


def home_body():
    b = (SRC / "home-body.html").read_text()
    b = b[b.index('<canvas id="gl"'):]
    b = b.replace('id="theme" aria-label="Volgende kleur">kleur</button>', 'data-pal aria-label="Volgende kleur">kleur</button>')
    assert "data-pal" in b
    return b


def css(A, inline_fonts=False):
    c = (SRC / "home.css").read_text() + (SRC / "pages.css").read_text() + (SRC / "legacy.css").read_text()
    if inline_fonts:
        for w in ("Regular", "Medium"):
            d = base64.b64encode((ROOT / "fonts" / f"NeueMontreal-{w}.woff2").read_bytes()).decode()
            c = c.replace(f'url("{{{{A}}}}fonts/NeueMontreal-{w}.woff2")', f'url("data:font/woff2;base64,{d}")')
    return c.replace("{{A}}", A)


def sprite():
    s = (ROOT / "raw/source/sprite.svg").read_text()
    s = re.sub(r"<metadata>.*?</metadata>", "", s, flags=re.S)
    return s if "<svg" in s[:200] else f'<svg width="0" height="0" style="position:absolute" aria-hidden="true">{s}</svg>'


def copy_assets(dst, with_big_video):
    for d in ("img", "fonts"):
        shutil.copytree(ROOT / d, dst / d, dirs_exist_ok=True)
    shutil.copytree(HERE / "assets/img/home", dst / "img/home", dirs_exist_ok=True)
    (dst / "video").mkdir(exist_ok=True)
    for f in (ROOT / "video").glob("*.mp4"):
        if with_big_video or f.stat().st_size < 3_000_000:
            shutil.copy2(f, dst / "video" / f.name)
    shutil.copy2(ROOT / "inspiratie.json", dst / "inspiratie.json")


def build_site():
    if DIST.exists(): shutil.rmtree(DIST)
    (DIST / "assets").mkdir(parents=True)
    (DIST / "assets/site.css").write_text(css("/"))
    (DIST / "assets/site.js").write_text((SRC / "legacy-sal.js").read_text() + "\n" + (SRC / "site.js").read_text())
    (DIST / "assets/fx.js").write_text((SRC / "fx.bundle.js").read_text())
    (DIST / "assets/home.js").write_text(re.sub(r'url:"(/projecten/[a-z-]+)"', r'url:"\1/"', (SRC / "home.bundle.js").read_text()))
    copy_assets(DIST, True)
    for f in ("robots.txt", "sitemap.xml"):
        shutil.copy2(ROOT / f, DIST / f)
    # Geen vangnet meer naar de homepage: een adres dat niet bestaat krijgt de eigen 404-pagina (404.html).
    pal = PAL_JS % (json.dumps(PALS, ensure_ascii=False, separators=(",", ":")), "/", "false")
    for r in routes() + ["/404"]:
        if r == "/404":
            meta, body = dict(title="404 · Thijs Mensink", tags=['<meta name="robots" content="noindex">']), NOT_FOUND
        else:
            meta, body = view(r)
        home = r == "/"
        main = home_body() if home else f'<main class="pg" id="app">{body.replace("{{A}}", "/")}</main>'
        page = f'''<!doctype html>
<html lang="nl"{' class="home"' if home else ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(meta["title"])}</title>
{chr(10).join(meta["tags"])}
<meta name="theme-color" content="#fafafa">
<link rel="preload" href="/fonts/NeueMontreal-Medium.woff2" as="font" type="font/woff2" crossorigin>
<script>{pal}{LEGACY_HASH if home else ""}</script>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="skip" href="#{'werk' if home else 'app'}">naar de inhoud</a>
{sprite()}
{header(r)}
{main}
{FOOTER}
<script src="/assets/fx.js" defer></script><script src="/assets/site.js" defer></script>{'<script src="/assets/home.js" defer></script>' if home else ''}
</body>
</html>
'''
        # Netlify stuurt /over door naar /over/. Interne links wijzen daarom direct naar de versie met schuine streep:
        # zonder omweg, en de paginawissel blijft vloeiend.
        page = re.sub(r'(<a\b[^>]*?href=")(?:https://thijsmensink\.nl)?(/[a-z0-9/-]*[a-z0-9])(")', r'\1\2/\3', page)
        out = DIST / "404.html" if r == "/404" else DIST / r.strip("/") / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)
    print("dist:", len(routes()), "pagina's")


def build_preview():
    if PREV.exists(): shutil.rmtree(PREV)
    PREV.mkdir()
    copy_assets(PREV, False)
    shutil.rmtree(PREV / "fonts")
    pal = PAL_JS % (json.dumps(PALS, ensure_ascii=False, separators=(",", ":")), "", "true")
    views = []
    for r in routes():
        meta, body = view(r)
        if r == "/":
            views.append(f'<div data-r="/" data-title="{esc(meta["title"])}">{home_body()}</div>')
        else:
            views.append(f'<main class="pg" data-r="{r}" data-title="{esc(meta["title"])}" hidden>{body.replace("{{A}}", "")}</main>')
    c = css("", True).replace("--line:#2a2826;--fill:#e8493d}", "--line:#2a2826;--fill:#e8493d;color-scheme:dark}")
    page = f'''<title>Thijsmensink.nl nieuwe vorm</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
{c}
</style>
<script>{pal}</script>
<a class="skip" href="#werk">naar de inhoud</a>
{sprite()}
{header("/")}
{"".join(views)}
{FOOTER}
<script>
{(SRC / "legacy-sal.js").read_text()}
</script>
<script>
{(SRC / "fx.bundle.js").read_text()}
</script>
<script>
{(SRC / "home.bundle.js").read_text()}
</script>
<script>
{(SRC / "site.js").read_text()}
</script>
'''
    (PREV / "index.html").write_text(page)
    print("preview:", round(len(page) / 1024), "kB")


if __name__ == "__main__":
    build_site()
    if "--preview" in sys.argv:
        build_preview()
