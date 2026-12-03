# thijsmensink.nl: gebogen carrousel voor de weergave "simpel" (live sinds 17 nov 2026)

Stand: 17 november 2026. Live gezet op verzoek van Thijs ("zet live"), Netlify-deploy 6afbf5cf8e2d38716b9d5295. De Mac-map is bijgewerkt: `raw/source/page4.html` sha256 begint met 50605ff0, en `raw/source/prerender.py` haalt de carrousel uit de statische HTML zodat daar de muur met tegels blijft staan. Vervangt het eerdere WebGL-voorstel (`site-2026-11-16-webgl-muur.md`, de muur die meebuigt bij scrollen); dat is niet live gegaan.

## Wat het is
Naar exp.fiddle.digital (op 17 nov via Chrome bekeken): het werk hangt als rij kaarten op de binnenkant van een cilinder. Alles past op één scherm.
- Schuiven: slepen, vegen, scrollen (muiswiel of trackpad) of de pijltjestoetsen. Na loslaten klikt de rij op de dichtstbijzijnde kaart. De rij loopt rond.
- Kaarten aan de rand buigen naar je toe en worden iets groter; tijdens het schuiven splitsen de kleuren licht.
- Boven elke kaart de naam en een klein label. Klik of tik opent de site (Kemari en Sticky Bandits: de eigen projectpagina).
- Onderin: "bekijk alles" (schakelt naar de volledige site), de positie (01 / 13) en "mail me". De voettekst en de themaknop zijn in deze weergave niet zichtbaar.
- De drie video's spelen als hun kaart in het midden staat.
- Kaarten zijn vierkant op desktop en staand (4:5) op mobiel. Beelden met tekst (Sterrenstof, Merkkit, Fosje, AI Merk Spiegel) passen in hun geheel in de kaart; de rand van het beeld loopt door tot de kaartrand. Staande of vierkante beelden van Thijs zouden mooier zijn.

## Hoe het werkt
- `const CAR` in page4.html, aangeroepen in `render()`. Eén WebGL-canvas (geen bibliotheek) tekent de kaarten; daarboven liggen gewone links voor klikken, tabben en schermlezers.
- De muur met tegels blijft in de HTML staan (ook in de prerender) en is de terugval bij: geen WebGL, alleen trage WebGL, "minder beweging" in het systeem, of steeds minder dan 20 beelden per seconde.
- Getekend wordt alleen als er iets beweegt of een video speelt.

## Mobiel verticaal (live sinds 17 nov 2026, 08:10)
Thijs: op desktop is de horizontale rij goed, op mobiel moet hij verticaal zijn zoals exp.fiddle.digital op mobiel (bekeken via een smal iframe in Chrome).
- Onder 700 px breed loopt de rij van boven naar beneden: één staande kaart in het midden, de kaart erboven en eronder buigen weg en vervagen.
- De naam van de kaart staat gekanteld links, een dunne voortgangslijn rechts. De claim ligt over de bovenste, vervaagde kaart.
- Vegen omhoog en omlaag schuift de rij (`touch-action:none` op de carrousel), tikken opent de site.
- Staande beelden voor mobiel: `img/sterrenstof-v.jpg` en `img/fosje-v.jpg` (mobiele screenshots van 390 px breed, dus niet haarscherp). In WALL het veld `imgv`. Merkkit staat geen iframe toe, daar blijft het liggende beeld met doorgetrokken rand.
- Live gezet op verzoek van Thijs ("Live"), Netlify-deploy 6afbfd3c72d03da10915e417. Live-bron `page4.html`: sha256 begint met 7040f81f (= vorige bron 50605ff0 + `patch_vertical.py`).
- De Mac-map is op 17 nov om 15:00 bijgewerkt en gelijk aan live: `raw/source/page4.html` sha256 begint met 7040f81f, `img/fosje-v.jpg` en `img/sterrenstof-v.jpg` staan erin, en `raw/source/patch_vertical.py` staat er ter referentie.
- Niet gecontroleerd in een echte browser na deze deploy (Chrome niet bereikbaar); wel de deploy-map vooraf in de testbrowser, en Netlify meldt de deploy als actueel.

## "Saai tot je kijkt" (voorstel 17 nov, avond, nog niet live)
Thijs vroeg om een kritische blik: toffer, innovatiever, en betere beelden (kleine video's of animaties werken beter). Wat erbij is gekomen:
- **Aandacht.** Alleen de kaart in het midden, of de kaart onder de muis, is scherp en in kleur. De rest is grijs en licht onscherp; de kleur vloeit erin zodra een kaart aandacht krijgt. Sluit aan op de claim: saai tot je kijkt.
- **Levend beeld.** De kaart met aandacht ademt (langzaam in- en uitzoomen), stroomt heel licht en kantelt mee met de muis; er trekt een glans overheen.
- **Getekende kaarten.** Salderings-calculator, Bijtelling en Boek van jou hebben geen foto meer maar een in code getekende, bewegende kaart: het bedrag telt op, de rode pen streept het oude bedrag door. Bedragen zijn de eigen uitkomsten van Thijs uit LAB_RAW (€ 1.441 naar € 1.990; € 24.762 tegen € 31.463) en het gebruik (7,2 en 2,4 mln).
- **Muis.** Het zwevende label zegt "sleep" boven de rij en "bekijk" boven een kaart.
- **Techniek.** De rij tekent nu doorlopend (in rust op halve snelheid). Houdt een apparaat het niet bij, dan zakt eerst de resolutie en pas daarna valt de pagina terug op de muur met tegels.
- Script: `simpel-switch/patch_alive.py`; resultaat `simpel-switch/page4-levend-voorstel.html`. Toepassen op de live-bron (sha256 begint met 7040f81f).
- Nog niet gedaan: echte schermopnames van de sites als video (kan via Chrome als de Mac aan staat) en korte AI-loops van de drie lab-foto's (kost tegoed bij Higgsfield; wacht op akkoord).

## Getest
- Testbrowser met software-WebGL: opbouw, slepen, pijltjes, klikken (nieuw tabblad), wisselen simpel/alles, desktop en telefoonbreedte.
- Live in Chrome op de Mac van Thijs (17 nov): carrousel actief, 120 beelden per seconde, past op één scherm.
- Niet getest: een echte telefoon (Thijs heeft het voorbeeld zelf bekeken), en de terugval bij trage beelden is in geen test afgegaan.

## Bestanden
- Bron: `raw/source/page4.html` op de Mac (bevat `const CAR`). `raw/source/patch_carousel.py` is het script waarmee de vorige live-bron (91b15c9c) is omgezet; het staat hieronder ter referentie.
- `patch_webgl.py` (de buigende muur) is niet gebruikt en kan weg.
- Nog open: beeld voor Boek van jou (`img/boek-van-jou.jpg`), en liefst staande of vierkante beelden voor Sterrenstof, Merkkit, Fosje en AI Merk Spiegel.

## Script (patch_carousel.py)
```python
# Gebogen carrousel voor de weergave "simpel" (naar exp.fiddle.digital). Draai na patch_simpel.py, in de map met page4.html.
p='page4.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70])
    s=s.replace(a,b)

css = r'''
/* ===== carrousel (17 nov 2026): "simpel" als gebogen rij kaarten in WebGL, op één scherm. Zonder WebGL blijft de muur met tegels staan. ===== */
.car{display:none}
html.car-on{overflow-x:clip}
.car-on .wall,.car-on .simp-end,.car-on .foot{display:none}
.car-on .simp{padding-bottom:0}
.car-on .car{display:block;position:relative;width:100vw;margin-left:calc(50% - 50vw);margin-top:clamp(8px,1.4vw,20px);overflow:hidden;touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none}
.car.drag{cursor:grabbing}
.car canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.car-links{position:absolute;inset:0}
.cc{position:absolute;left:0;top:0;display:block;color:var(--txt);text-decoration:none;border-radius:14px;-webkit-user-drag:none;-webkit-tap-highlight-color:transparent}
a.cc:focus-visible{outline:2px solid var(--head);outline-offset:4px}
.cc-l{position:absolute;left:2px;right:2px;bottom:calc(100% + 9px);display:flex;align-items:baseline;gap:8px;white-space:nowrap;overflow:hidden}
.cc-l b{font-weight:500;font-size:.98rem;letter-spacing:-.012em;color:var(--head);overflow:hidden;text-overflow:ellipsis}
.cc-l span{font:400 .78rem var(--f-mono);color:var(--soft)}
.car-bar{position:absolute;left:0;right:0;bottom:0;height:56px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding-inline:var(--gutter);font:400 .78rem var(--f-mono);color:var(--soft)}
.car-b{all:unset;cursor:pointer;color:var(--head);padding:8px 0;background:linear-gradient(currentColor,currentColor) 0 calc(100% - 6px)/0 1px no-repeat;transition:background-size .3s var(--ease)}
.car-b:hover{background-size:100% 1px}
.car-b:focus-visible{outline:2px solid var(--head);outline-offset:3px}
.car-prog{display:flex;align-items:center;gap:12px;font-variant-numeric:tabular-nums}
.car-prog i{position:relative;display:block;width:clamp(72px,16vw,180px);height:1px;background:color-mix(in srgb,var(--soft) 55%,transparent)}
.car-prog i b{position:absolute;left:0;top:-1px;height:3px;border-radius:2px;background:var(--head);transition:transform .5s var(--ease)}
@media (max-width:1099px){ .car-on .simp .claim{display:flex;flex-wrap:wrap;gap:0 .24em;font-size:min(8.4vw,4.6rem)} .car-on .hero .claim{margin-top:clamp(14px,3vw,40px)} }
</style>

<!--SPRITE-->'''
rep('''</style>

<!--SPRITE-->''', css)

js = r'''/* CARROUSEL (17 nov 2026) — "simpel" als gebogen rij kaarten, naar exp.fiddle.digital: het werk hangt op de binnenkant van een cilinder, je schuift
   opzij (slepen, vegen, scrollen of pijltjes) en de kaarten aan de rand buigen naar je toe. Eén WebGL-canvas tekent de kaarten; daarboven liggen gewone
   links, zodat klikken, tabben en schermlezers blijven werken. Geen (snelle) WebGL of "minder beweging": dan blijft de muur met tegels staan. */
const CAR = (() => {
  const FORCE = !!window.__WALLGL_FORCE; /* alleen voor tests: ook tekenen op software-WebGL */
  const SEGX = 24, SEGY = 6, N = WALL.length;
  let cv, gl, U = {}, host, links, items = [], raf = 0, dead = false, slow = 0, bound = false;
  let W = 0, H = 0, cw = 0, chh = 0, cardW = 0, cardH = 0, step = 0, R = 0, D = 0, cyc = 0, asp = 1;
  let pos = 0, target = 0, prev = 0, vel = 0, drag = null, moved = 0, idleAt = 0, t0 = 0, cur = -1, dirty = true;
  const VS = `attribute vec2 p; uniform vec2 uView, uSize; uniform float uS0, uY, uR, uD, uCy; varying vec2 vUv; varying float vS;
void main(){ float s = uS0 + (p.x - .5) * uSize.x; float a = s / uR; float X = uR * sin(a); float Z = uR * (1. - cos(a)); float k = uD / (uD - Z);
  float Y = (p.y - .5) * uSize.y + uY;
  gl_Position = vec4(X * k / (uView.x * .5), 1. - 2. * (uCy + Y * k) / uView.y, 0., 1.);
  vUv = vec2(p.x, 1. - p.y); vS = s / uView.x; }`;
  const FS = `precision highp float;
uniform sampler2D uTex; uniform vec2 uSize, uCover; uniform float uRad, uVel, uAlpha; varying vec2 vUv; varying float vS;
vec3 smp(vec2 t){ return texture2D(uTex, clamp((t - .5) * uCover + .5, .002, .998)).rgb; } /* past een beeld niet, dan loopt de rand door */
void main(){ float sh = uVel * .026 + vS * abs(vS) * .012;
  vec3 col = vec3(smp(vUv + vec2(sh, 0.)).r, smp(vUv).g, smp(vUv - vec2(sh, 0.)).b);
  vec2 q = abs(vUv - .5) * uSize - (uSize * .5 - uRad); float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRad;
  float a = (1. - smoothstep(-.75, .75, sd)) * uAlpha; gl_FragColor = vec4(col * a, a); }`;
  function init(){
    try {
      cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true");
      gl = cv.getContext("webgl", { alpha:true, premultipliedAlpha:true, antialias:true, failIfMajorPerformanceCaveat: !FORCE });
      if (!gl) return false;
      cv.addEventListener("webglcontextlost", e => { e.preventDefault(); giveUp(); });
      const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      ["uView","uSize","uS0","uY","uR","uD","uCy","uTex","uCover","uRad","uVel","uAlpha"].forEach(k => U[k] = gl.getUniformLocation(pr, k));
      const v = [], ix = [], nx = SEGX + 1;
      for (let y = 0; y <= SEGY; y++) for (let x = 0; x <= SEGX; x++) v.push(x / SEGX, y / SEGY);
      for (let y = 0; y < SEGY; y++) for (let x = 0; x < SEGX; x++){ const a = y * nx + x; ix.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0); gl.uniform1i(U.uTex, 0);
      return true;
    } catch (e) { gl = null; return false; }
  }
  const tex = src => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return x; };
  function giveUp(){ dead = true; unmount(); document.documentElement.classList.remove("car-on"); }
  function paintPh(t){
    const cs = getComputedStyle(document.documentElement), Wp = 900, Hp = Math.round(Wp / asp), c = document.createElement("canvas"); c.width = Wp; c.height = Hp;
    const x = c.getContext("2d"), bg = cs.getPropertyValue("--blush").trim() || "#e9e7e4", fs = Wp * .12;
    x.fillStyle = bg; x.fillRect(0, 0, Wp, Hp); x.fillStyle = cs.getPropertyValue("--soft").trim() || "#6f6a66";
    x.font = `500 ${fs}px "Neue Montreal", system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; try { x.letterSpacing = (-.04 * fs) + "px"; } catch (e) {}
    x.fillText(t.d.n, Wp / 2, Hp / 2);
    if (t.tex) gl.deleteTexture(t.tex); t.tex = tex(c); t.iw = Wp; t.ih = Hp; t.ready = true; t.phAsp = asp; dirty = true;
  }
  function load(t){
    const src = (t.d.vid && IMG[t.d.img + "-film"]) || IMG[t.d.img];
    if (!src){ (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (items.includes(t)) try { paintPh(t); } catch (e) {} }); t.ph = true; return; }
    const im = new Image(); im.decoding = "async";
    im.onload = () => { if (!items.includes(t)) return;
      try { const want = Math.min(im.naturalWidth, 1200), c = document.createElement("canvas"); c.width = want; c.height = Math.round(want * im.naturalHeight / im.naturalWidth);
        const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height);
        t.tex = tex(c); t.iw = im.naturalWidth; t.ih = im.naturalHeight; t.ready = true; dirty = true;
      } catch (e) {} };
    im.src = src;
    if (t.d.vid && VID[t.d.vid]){ const v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "none"; t.vid = v; t.vsrc = VID[t.d.vid]; }
  }
  const proj = s => { const a = Math.max(-1.45, Math.min(1.45, s / R)), Z = R * (1 - Math.cos(a)), k = D / (D - Z); return { x: W / 2 + R * Math.sin(a) * k, k }; };
  const wrap = d => ((d % N) + N * 1.5) % N - N / 2;
  function layout(){
    if (!host) return;
    const top = host.getBoundingClientRect().top + scrollY; H = Math.max(380, Math.round(innerHeight - top)); host.style.height = H + "px"; W = host.clientWidth;
    const dpr = Math.min(devicePixelRatio || 1, 2.5); cw = Math.round(W * dpr); chh = Math.round(H * dpr);
    if (cv.width !== cw || cv.height !== chh){ cv.width = cw; cv.height = chh; }
    asp = W < 700 ? .8 : 1;
    R = Math.max(W * .8, 640); D = R * 1.25;
    const room = H - 56 - 40, kE = proj(W * .5 - W / 2 + Math.min(W * .5, R * 1.1)).k; /* vergroting aan de schermrand */
    cardH = Math.min(room * (W < 700 ? .94 : .86) / Math.max(1, kE * 1.04), 520); cardW = cardH * asp;
    if (cardW > W * .7){ cardW = W * .7; cardH = cardW / asp; }
    step = cardW + Math.max(16, W * .02); cyc = 40 + room / 2;
    items.forEach(t => { if (t.ph && t.ready && t.phAsp !== asp) try { paintPh(t); } catch (e) {} });
    dirty = true;
  }
  function setCur(i){
    if (i === cur) return; cur = i;
    const n = host.querySelector("#carN"), b = host.querySelector("#carP");
    if (n) n.textContent = String(i + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
    if (b) b.style.transform = `translateX(${i * 100}%)`;
  }
  function frame(now){
    raf = requestAnimationFrame(frame);
    if (!drag && idleAt && now > idleAt){ target = Math.round(target); idleAt = 0; }
    pos += (target - pos) * (drag ? .4 : .11); if (Math.abs(target - pos) < .0004) pos = target;
    vel += ((pos - prev) - vel) * .3; prev = pos; if (Math.abs(vel) < .0003) vel = 0;
    const intro = Math.min(1, (now - t0) / 1500);
    let playing = false; items.forEach(t => { if (t.vid && !t.vid.paused) playing = true; });
    if (!(dirty || vel !== 0 || pos !== target || intro < 1 || playing || frame.last !== intro)){ frame.prevDraw = 0; return; }
    frame.last = intro; dirty = false;
    gl.viewport(0, 0, cw, chh); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, W, H); gl.uniform2f(U.uSize, cardW, cardH); gl.uniform1f(U.uR, R); gl.uniform1f(U.uD, D); gl.uniform1f(U.uCy, cyc); gl.uniform1f(U.uRad, 14); gl.uniform1f(U.uVel, Math.max(-1, Math.min(1, vel * 2.2)));
    for (let i = 0; i < N; i++){
      const t = items[i], d = wrap(i - pos), s0 = d * step, L = proj(s0 - cardW / 2), Rr = proj(s0 + cardW / 2);
      const vis = Math.abs(s0) / R < 1.3 && Rr.x > -30 && L.x < W + 30;
      if (t.vid){ const near = Math.abs(d) < .6;
        if (near && t.vid.paused){ if (!t.vid.src) t.vid.src = t.vsrc; const pl = t.vid.play(); if (pl) pl.catch(() => {}); }
        else if (!near && !t.vid.paused) t.vid.pause(); }
      if (!vis || !t.ready){ if (t.shown !== false){ t.a.style.display = "none"; t.shown = false; } if (!vis) continue; }
      const e = Math.max(0, Math.min(1, intro * 1.7 - Math.abs(d) * .16)), ee = 1 - Math.pow(1 - e, 3), yo = Math.sin(i * 2.4) * cardH * .035 + (1 - ee) * 70;
      const kmax = Math.max(L.k, Rr.k), x = Math.min(L.x, Rr.x), y = cyc + (yo - cardH / 2) * kmax;
      if (t.shown !== true){ t.a.style.display = ""; t.shown = true; }
      t.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; t.a.style.width = (Math.max(L.x, Rr.x) - x).toFixed(1) + "px"; t.a.style.height = (cardH * kmax).toFixed(1) + "px"; t.a.style.opacity = ee.toFixed(3);
      t.lab.style.opacity = Math.max(0, Math.min(1, Math.min(x, W - Math.max(L.x, Rr.x)) / 60 + 1)).toFixed(2);
      if (!t.ready) continue;
      let useVid = false;
      if (t.vid && !t.vid.paused && t.vid.readyState >= 2 && t.vid.videoWidth){ try { if (!t.vtex) t.vtex = tex(null); gl.bindTexture(gl.TEXTURE_2D, t.vtex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.vid); useVid = true; } catch (er) {} }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, useVid ? t.vtex : t.tex);
      const ia = useVid ? t.vid.videoWidth / t.vid.videoHeight : t.iw / t.ih, contain = t.d.fit === "contain" && !useVid;
      let cx = 1, cyv = 1; if (contain){ if (ia > asp) cyv = ia / asp; else cx = asp / ia; } else { if (ia > asp) cx = asp / ia; else cyv = ia / asp; }
      gl.uniform2f(U.uCover, cx, cyv); gl.uniform1f(U.uS0, s0); gl.uniform1f(U.uY, yo); gl.uniform1f(U.uAlpha, ee);
      gl.drawElements(gl.TRIANGLES, SEGX * SEGY * 6, gl.UNSIGNED_SHORT, 0);
    }
    setCur(((Math.round(pos) % N) + N) % N);
    if (!FORCE && frame.prevDraw){ const dt = now - frame.prevDraw; if (dt < 400){ slow = dt > 50 ? slow + 1 : Math.max(0, slow - 2); if (slow > 10){ giveUp(); return; } } } /* steeds minder dan 20 beelden per seconde: terug naar de muur */
    frame.prevDraw = now;
  }
  const nudge = () => { idleAt = performance.now() + 160; };
  function unmount(){
    cancelAnimationFrame(raf); raf = 0; drag = null;
    items.forEach(t => { if (gl){ if (t.tex) gl.deleteTexture(t.tex); if (t.vtex) gl.deleteTexture(t.vtex); } if (t.vid){ try { t.vid.pause(); t.vid.removeAttribute("src"); t.vid.load(); } catch (e) {} } });
    items = []; if (host && host.parentNode) host.remove(); host = null;
  }
  function mount(){
    unmount(); const d = document.documentElement; d.classList.remove("car-on");
    if (dead || reduce) return;
    const wall = document.querySelector(".simp .wall"); if (!wall) return;
    if (!gl && !init()){ dead = true; return; }
    host = document.createElement("div"); host.className = "car"; host.setAttribute("role", "region"); host.setAttribute("aria-label", "Werk, schuif opzij voor meer");
    links = document.createElement("div"); links.className = "car-links";
    host.appendChild(cv); host.appendChild(links);
    items = WALL.map(w => {
      const url = w.lab ? (LAB_RAW.find(x => x.slug === w.lab) || {}).url : w.url, a = document.createElement(w.soon ? "div" : "a");
      a.className = "cc"; a.draggable = false;
      if (!w.soon){ if (w.h){ a.href = pathOf(w.h); a.setAttribute("aria-label", w.n); } else { a.href = url; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", w.n + ", opent in een nieuw tabblad"); } }
      a.innerHTML = `<span class="cc-l"><b>${esc(w.n)}</b><span>${esc(w.l)}</span></span>`; a.style.display = "none"; links.appendChild(a);
      const t = { d: w, a, lab: a.firstChild, tex: null, vtex: null, ready: false, iw: 1, ih: 1, bg: null, shown: false };
      a.addEventListener("focus", () => { const i = items.indexOf(t); if (i >= 0){ target = pos + wrap(i - pos); idleAt = 0; } });
      load(t); return t;
    });
    const bar = document.createElement("div"); bar.className = "car-bar";
    bar.innerHTML = `<button type="button" class="car-b" data-setmode="alles">bekijk alles ↗</button><div class="car-prog"><span id="carN">01 / ${String(N).padStart(2, "0")}</span><i><b id="carP" style="width:${(100 / N).toFixed(3)}%"></b></i></div><a class="car-b" href="mailto:info@thijsmensink.nl" data-mail>mail me</a>`;
    host.appendChild(bar);
    wall.parentNode.insertBefore(host, wall.nextSibling); d.classList.add("car-on");
    host.addEventListener("pointerdown", e => { if (e.button || e.target.closest(".car-bar")) return; drag = { x: e.clientX, t: target, lx: e.clientX, v: 0 }; moved = 0; });
    host.addEventListener("click", e => { if (moved > 6){ e.preventDefault(); e.stopPropagation(); } }, true);
    host.addEventListener("dragstart", e => e.preventDefault());
    host.addEventListener("wheel", e => { const dl = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; e.preventDefault(); target += dl * (e.deltaMode ? 16 : 1) / step * .9; nudge(); }, { passive: false });
    if (!bound){ bound = true;
      addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 4 && host) host.classList.add("drag"); target = drag.t - dx / step; drag.v = e.clientX - drag.lx; drag.lx = e.clientX; });
      const end = () => { if (!drag) return; target -= drag.v / step * 6; drag = null; if (host) host.classList.remove("drag"); nudge(); };
      addEventListener("pointerup", end); addEventListener("pointercancel", end);
      addEventListener("keydown", e => { if (!host || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "ArrowRight" || e.key === "ArrowLeft"){ target = Math.round(target) + (e.key === "ArrowRight" ? 1 : -1); idleAt = 0; } });
      addEventListener("resize", () => { if (host) layout(); });
      document.addEventListener("click", e => { if (host && e.target.closest && e.target.closest("#theme-btn")) setTimeout(() => items.forEach(t => { if (t.ph && t.ready) try { paintPh(t); } catch (er) {} }), 80); });
    }
    pos = prev = -1.6; target = 0; vel = 0; cur = -1; t0 = performance.now(); idleAt = 0; frame.last = -1; frame.prevDraw = 0; slow = 0;
    layout(); setCur(0); raf = requestAnimationFrame(frame);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (host) layout(); });
  }
  return { mount };
})();
function syncMode(){'''
rep('function syncMode(){', js)
rep('bindWorkVideo(); bindLab();', 'bindWorkVideo(); CAR.mount(); bindLab();')
# welke beelden passen in hun geheel in de kaart (schermbeelden en beelden met tekst)
for lab, name in [('sterrenstof.ai','sterrenstof'),('merkkit.nl','merkkit'),('fosje.com','fosje'),('aimerkspiegel.nl','ai-merk-spiegel')]:
    a = 'l:"%s", img:"%s", ' % (lab, name)
    assert s.count(a)==1,(name,s.count(a))
    s = s.replace(a, a + 'fit:"contain", ')
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s))
```
