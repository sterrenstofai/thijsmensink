"""Prerender elke route naar een eigen index.html (voor Google, Bing en linkpreviews).
Gebruik: python3 prerender.py   (verwacht de build in /mnt/user-data/outputs/thijsmensink.nl en een SPA-server op :8775)
Schrijft naar /home/claude/dist (alleen html, sitemap, robots, _redirects)."""
import re, json, html, pathlib, shutil, subprocess, time
from playwright.sync_api import sync_playwright

SRC = pathlib.Path('/mnt/user-data/outputs/thijsmensink.nl')
DIST = pathlib.Path('/home/claude/dist')
BASE = 'https://thijsmensink.nl'
PORT = 8775
tpl = (SRC / 'index.html').read_text()
EMPTY = '<main id="app" tabindex="-1"></main>'
assert EMPTY in tpl

DESC = {
    'home': 'Thijs Mensink, creative entrepreneur. Eerst digitaal, nu AI. Saving the world from boring brands.',
    'projecten': 'Wat Thijs Mensink bouwt: merken, producten en AI-ideeën die opvallen in een wereld van saaie ideeën.',
    'lab': 'Het lab van Thijs Mensink: gratis tools die vragen beantwoorden die iedereen heeft. Meer dan 9 miljoen keer gebruikt.',
    'essays': 'Wat Thijs Mensink denkt over merken, AI en ondernemen.',
    'over': 'Over Thijs Mensink: oprichter van Sticky Bandits en Sterrenstof, bedenker van merken en AI-tools.',
    'spreker': 'Thijs Mensink als spreker over merken, AI en onderscheidend vermogen.',
    'boek': 'The world of tomorrow: het boek van Thijs Mensink.',
    'inspiratie': 'Inspiratie van Thijs Mensink: design, marketing en strategie die opvalt.',
    'contact': 'Contact met Thijs Mensink.',
}

def path_of(h):
    if h == 'home': return '/'
    if h.startswith('case-'): return '/projecten/' + h[5:]
    if h.startswith('essay-'): return '/essays/' + h[6:]
    return '/' + h

def clean(t, n=158):
    t = re.sub(r'\s+', ' ', t).strip()
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0].rstrip(',;:') + '…'

def set_meta(page_html, title, desc, url, img):
    t = html.escape(title, quote=True); d = html.escape(desc, quote=True)
    page_html = re.sub(r'<title>.*?</title>', f'<title>{t}</title>', page_html, 1, flags=re.S)
    page_html = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">', page_html, 1)
    page_html = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">', page_html, 1)
    page_html = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">', page_html, 1)
    page_html = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', page_html, 1)
    extra = (f'<link rel="canonical" href="{url}">\n<meta property="og:type" content="website">\n'
             f'<meta property="og:locale" content="nl_NL">\n<meta property="og:image" content="{img}">\n'
             f'<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="{img}">\n')
    return page_html.replace('</head>', extra + '</head>', 1)

def main():
    if DIST.exists(): shutil.rmtree(DIST)
    DIST.mkdir(parents=True)
    urls = []
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1440, 'height': 900})
        ctx.add_init_script("sessionStorage.setItem('tm-loaded','1')")
        pg = ctx.new_page()
        pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(1500)
        cases = pg.evaluate('CASES.map(c => c.slug)')
        essays = pg.evaluate('ESSAYS.filter(e => !e.hidden).map(e => e.slug)')
        listed = set(pg.evaluate('sorted.map(e => e.slug)'))
        has_shots = pg.evaluate('shotList().length > 0')
        routes = ['home', 'projecten', 'lab', 'essays', 'over', 'spreker', 'boek', 'contact'] + (['inspiratie'] if has_shots else []) \
                 + ['case-' + s for s in cases] + ['essay-' + s for s in essays]
        for h in routes:
            path = path_of(h)
            pg.goto(f'http://localhost:{PORT}{path}'); pg.wait_for_timeout(1400)
            inner = pg.evaluate("(document.querySelectorAll('#app .car').forEach(e => e.remove()), document.querySelector('#app').innerHTML)")  # de carrousel wordt door JS opgebouwd; in de statische HTML blijft de muur met tegels staan
            title = pg.title()
            desc = DESC.get(h)
            img = f'{BASE}/img/og-default.jpg'
            if h.startswith('essay-') or h.startswith('case-'):
                paras = pg.evaluate("[...document.querySelectorAll('#app p')].map(p => p.innerText).filter(t => t.length > 80)")
                desc = clean(paras[0]) if paras else DESC['home']
                src = pg.evaluate("(document.querySelector('#app .es-hero img, #app .case-hero img, #app .cover img, #app img') || {}).getAttribute ? document.querySelector('#app .es-hero img, #app .case-hero img, #app .cover img, #app img').getAttribute('src') : ''")
                if src and not src.startswith('data:') and src.startswith(('img/', '/img/')):
                    img = f"{BASE}/{src.lstrip('/')}"
            url = BASE + (path if path == '/' else path)
            out = tpl.replace(EMPTY, f'<main id="app" tabindex="-1">{inner}</main>')
            out = set_meta(out, title, desc or DESC['home'], url, img)
            target = DIST / 'index.html' if path == '/' else DIST / path.lstrip('/') / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True); target.write_text(out)
            if not h.startswith('essay-') or h[6:] in listed: urls.append(url)
            print('ok', path, '|', title, '|', (desc or '')[:60])
        b.close()
    today = time.strftime('%Y-%m-%d')
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         ''.join(f'  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n' for u in urls) + '</urlset>\n'
    (DIST / 'sitemap.xml').write_text(sm)
    (DIST / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n')
    (DIST / '_redirects').write_text('/*  /index.html  200\n')
    print(len(urls), 'pagina\'s')

main()
