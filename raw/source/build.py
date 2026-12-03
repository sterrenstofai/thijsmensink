import re, pathlib, urllib.parse
here = pathlib.Path(__file__).parent
import sys
page = (here/(sys.argv[1] if len(sys.argv)>1 else 'page.html')).read_text()
sprite = (here/'sprite.svg').read_text()
page = page.replace('<!--SPRITE-->', sprite)
# artifact fragment (skeleton added by publisher)
import base64, json, shutil
imgs = sorted([*(here/'img').glob('*.jpg'), *(here/'img').glob('*.webp'), *(here/'img').glob('*.png'), *(here/'img').glob('*.svg')]) if (here/'img').exists() else []
MIME = {'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}
data_map = {p.stem: 'data:' + MIME[p.suffix] + ';base64,' + base64.b64encode(p.read_bytes()).decode() for p in imgs}
path_map = {p.stem: 'img/' + p.name for p in imgs}
ART_PAGE = page
vids = sorted((here/'video').glob('*.mp4')) if (here/'video').exists() else []
vid_map = {p.stem: 'video/' + p.name for p in vids}
page = page.replace('/*IMGMAP*/{}', json.dumps(path_map)).replace('/*VIDMAP*/{}', json.dumps(vid_map))
# Netlify: full document + optional self-hosted brand fonts in /fonts
fonts = sorted((here/'fonts').glob('*.woff2'))
def ff(src):
    rules=[]
    for p in fonts:
        st=p.stem.split('-')[1]
        w={'Light':300,'LightItalic':300,'Regular':400,'Italic':400,'Medium':500,'MediumItalic':500,'Bold':700}[st]
        it='italic' if 'Italic' in st else 'normal'
        rules.append('@font-face{font-family:"Neue Montreal";src:url("%s") format("woff2");font-weight:%d;font-style:%s;font-display:swap}' % (src(p), w, it))
    return '<style>\n' + '\n'.join(rules) + '\n</style>'
fontface = ff(lambda p: 'fonts/' + p.name)
fontface_art = ff(lambda p: 'data:font/woff2;base64,' + base64.b64encode(p.read_bytes()).decode())
(here/'artifact.html').write_text(ART_PAGE.replace('<!--FONTFACE-->',fontface_art).replace('/*IMGMAP*/{}', json.dumps(data_map)))
shield = re.search(r'<symbol id="i-shield"[^>]*>(.*?)</symbol>', sprite, re.S).group(1).replace('currentColor','#FF4343')
fav = 'data:image/svg+xml,' + urllib.parse.quote(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 79 94">{shield}</svg>')
head_extra = f'''<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta property="og:title" content="Thijs Mensink">
<meta property="og:description" content="Saving the world from boring brands. Creative entrepreneur. Van digitaal naar AI.">
<meta property="og:url" content="https://thijsmensink.nl">
<meta name="theme-color" content="#fafafa">
<link rel="icon" href="{fav}">
'''
full = '<!doctype html>\n<html lang="nl">\n<head>\n' + head_extra + page.replace('<!--FONTFACE-->', fontface)
# move everything up to first <header into head/body split
idx = full.index('<svg xmlns="http://www.w3.org/2000/svg" width="0"')
full = full[:idx] + '</head>\n<body>\n' + full[idx:] + '\n</body>\n</html>\n'
out = pathlib.Path('/mnt/user-data/outputs/thijsmensink.nl'); out.mkdir(parents=True, exist_ok=True)
(out/'img').mkdir(exist_ok=True)
for p in imgs: shutil.copy(p, out/'img'/p.name)
(out/'video').mkdir(exist_ok=True)
for p in vids: shutil.copy(p, out/'video'/p.name)
(out/'fonts').mkdir(exist_ok=True)
for p in fonts: shutil.copy(p, out/'fonts'/p.name)
(out/'index.html').write_text(full)
print('ok', len(full))
