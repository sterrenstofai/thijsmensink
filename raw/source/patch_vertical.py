# Carrousel op mobiel verticaal (naar exp.fiddle.digital op mobiel). Draai na patch_carousel.py, in de map met page4.html.
p='page4.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)

rep('const SEGX = 24, SEGY = 6, N = WALL.length;','const SEGX = 20, SEGY = 20, N = WALL.length;')
rep('let W = 0, H = 0, cw = 0, chh = 0, cardW = 0, cardH = 0, step = 0, R = 0, D = 0, cyc = 0, asp = 1;',
    'let W = 0, H = 0, cw = 0, chh = 0, cardW = 0, cardH = 0, step = 0, R = 0, D = 0, cyc = 0, asp = 1, vert = false, cxc = 0, claimH = 0; /* vert: op smalle schermen loopt de rij van boven naar beneden */')
rep('''  const VS = `attribute vec2 p; uniform vec2 uView, uSize; uniform float uS0, uY, uR, uD, uCy; varying vec2 vUv; varying float vS;
void main(){ float s = uS0 + (p.x - .5) * uSize.x; float a = s / uR; float X = uR * sin(a); float Z = uR * (1. - cos(a)); float k = uD / (uD - Z);
  float Y = (p.y - .5) * uSize.y + uY;
  gl_Position = vec4(X * k / (uView.x * .5), 1. - 2. * (uCy + Y * k) / uView.y, 0., 1.);
  vUv = vec2(p.x, 1. - p.y); vS = s / uView.x; }`;''',
'''  const VS = `attribute vec2 p; uniform vec2 uView, uSize; uniform float uS0, uY, uR, uD, uCy, uCx, uAxis; varying vec2 vUv; varying float vS;
void main(){ float al = mix(p.x, p.y, uAxis), cr = mix(p.y, p.x, uAxis);
  float s = uS0 + (al - .5) * mix(uSize.x, uSize.y, uAxis); float a = s / uR; float A = uR * sin(a); float Z = uR * (1. - cos(a)); float k = uD / (uD - Z);
  float C = (cr - .5) * mix(uSize.y, uSize.x, uAxis) + uY;
  vec2 px = uAxis < .5 ? vec2(uCx + A * k, uCy + C * k) : vec2(uCx + C * k, uCy + A * k);
  gl_Position = vec4(px.x / uView.x * 2. - 1., 1. - 2. * px.y / uView.y, 0., 1.);
  vUv = vec2(p.x, 1. - p.y); vS = s / mix(uView.x, uView.y, uAxis); }`;''')
rep('uniform sampler2D uTex; uniform vec2 uSize, uCover; uniform float uRad, uVel, uAlpha;','uniform sampler2D uTex; uniform vec2 uSize, uCover; uniform vec4 uBand; uniform float uRad, uVel, uAlpha, uAxis, uFade, uCh, uDpr;')
rep('''  vec3 col = vec3(smp(vUv + vec2(sh, 0.)).r, smp(vUv).g, smp(vUv - vec2(sh, 0.)).b);''','''  vec2 dir = uAxis < .5 ? vec2(sh, 0.) : vec2(0., sh);
  vec3 col = vec3(smp(vUv + dir).r, smp(vUv).g, smp(vUv - dir).b);''')
rep('''  float a = (1. - smoothstep(-.75, .75, sd)) * uAlpha; gl_FragColor = vec4(col * a, a); }`;''','''  float ys = (uCh - gl_FragCoord.y) / uDpr; /* hoogte op het scherm: onder de claim en boven de balk onderin vervagen de kaarten */
  float band = mix(.1, 1., smoothstep(uBand.x, uBand.y, ys) * (1. - smoothstep(uBand.z, uBand.w, ys)));
  float a = (1. - smoothstep(-.75, .75, sd)) * uAlpha * mix(1., band * (1. - smoothstep(.3, .56, abs(vS))), uFade); gl_FragColor = vec4(col * a, a); }`;''')
rep('"uTex","uCover","uRad"','"uCx","uAxis","uFade","uBand","uCh","uDpr","uTex","uCover","uRad"')
rep('''  function layout(){
    if (!host) return;
    const top = host.getBoundingClientRect().top + scrollY;''','''  const projV = s => { const a = Math.max(-1.45, Math.min(1.45, s / R)), Z = R * (1 - Math.cos(a)), k = D / (D - Z); return { y: cyc + R * Math.sin(a) * k, k }; };
  function layout(){
    if (!host) return;
    vert = document.documentElement.clientWidth < 700; host.classList.toggle("car-v", vert);
    const cl = document.querySelector(".simp .claim"); claimH = vert && cl ? cl.offsetHeight + 14 : 0; host.style.marginTop = vert ? -claimH + "px" : ""; /* op mobiel schuift de rij onder de claim door */
    const top = host.getBoundingClientRect().top + scrollY;''')
rep('''    asp = W < 700 ? .8 : 1;
    R = Math.max(W * .8, 640); D = R * 1.25;
    const room = H - 56 - 40, kE = proj(W * .5 - W / 2 + Math.min(W * .5, R * 1.1)).k; /* vergroting aan de schermrand */
    cardH = Math.min(room * (W < 700 ? .94 : .86) / Math.max(1, kE * 1.04), 520); cardW = cardH * asp;
    if (cardW > W * .7){ cardW = W * .7; cardH = cardW / asp; }
    step = cardW + Math.max(16, W * .02); cyc = 40 + room / 2;''','''    if (vert){
      asp = .68; R = Math.max(H * .95, 640); D = R * 1.25;
      const room = H - 56 - claimH; cardW = Math.min(W * .66, 300); cardH = cardW / asp;
      if (cardH > room * .68){ cardH = room * .68; cardW = cardH * asp; }
      step = cardH + Math.max(16, H * .028); cyc = claimH + room / 2 + 2; cxc = W / 2 + 14;
    } else {
      asp = 1; R = Math.max(W * .8, 640); D = R * 1.25;
      const room = H - 56 - 40, kE = proj(Math.min(W * .5, R * 1.1)).k; /* vergroting aan de schermrand */
      cardH = Math.min(room * .86 / Math.max(1, kE * 1.04), 520); cardW = cardH * asp;
      if (cardW > W * .7){ cardW = W * .7; cardH = cardW / asp; }
      step = cardW + Math.max(16, W * .02); cyc = 40 + room / 2; cxc = W / 2;
    }
    host.querySelectorAll(".car-vn,.car-vp").forEach(el => { el.style.top = cyc + "px"; });''')
rep('''    if (b) b.style.transform = `translateX(${i * 100}%)`;''','''    if (b) b.style.transform = `translateX(${i * 100}%)`;
    const vn = host.querySelector("#carV"), vp = host.querySelector("#carVP");
    if (vn) vn.textContent = items[i] ? items[i].d.n.replace(/[™®]/g, "") : ""; if (vp) vp.style.transform = `translateY(${i * 100}%)`;''')
rep('''gl.uniform1f(U.uCy, cyc); gl.uniform1f(U.uRad, 14);''','''gl.uniform1f(U.uCy, cyc); gl.uniform1f(U.uCx, cxc); gl.uniform1f(U.uAxis, vert ? 1 : 0); gl.uniform1f(U.uFade, vert ? 1 : 0); gl.uniform4f(U.uBand, claimH - 8, claimH + 30, H - 56 - 34, H - 44); gl.uniform1f(U.uCh, chh); gl.uniform1f(U.uDpr, chh / H); gl.uniform1f(U.uRad, 14);''')
rep('''      const t = items[i], d = wrap(i - pos), s0 = d * step, L = proj(s0 - cardW / 2), Rr = proj(s0 + cardW / 2);
      const vis = Math.abs(s0) / R < 1.3 && Rr.x > -30 && L.x < W + 30;''','''      const t = items[i], d = wrap(i - pos), s0 = d * step;
      const e = Math.max(0, Math.min(1, intro * 1.7 - Math.abs(d) * .16)), ee = 1 - Math.pow(1 - e, 3), yo = vert ? (1 - ee) * 40 : Math.sin(i * 2.4) * cardH * .035 + (1 - ee) * 70;
      let x, y, w, h, vis;
      if (vert){ const T = projV(s0 - cardH / 2), B = projV(s0 + cardH / 2), km = Math.max(T.k, B.k); vis = Math.abs(s0) / R < 1.3 && B.y > -30 && T.y < H + 30; w = cardW * km; x = cxc + yo * km - w / 2; y = T.y; h = B.y - T.y; }
      else { const L = proj(s0 - cardW / 2), Rr = proj(s0 + cardW / 2), km = Math.max(L.k, Rr.k); vis = Math.abs(s0) / R < 1.3 && Rr.x > -30 && L.x < W + 30; x = Math.min(L.x, Rr.x); w = Math.max(L.x, Rr.x) - x; y = cyc + (yo - cardH / 2) * km; h = cardH * km; }''')
rep('''      const e = Math.max(0, Math.min(1, intro * 1.7 - Math.abs(d) * .16)), ee = 1 - Math.pow(1 - e, 3), yo = Math.sin(i * 2.4) * cardH * .035 + (1 - ee) * 70;
      const kmax = Math.max(L.k, Rr.k), x = Math.min(L.x, Rr.x), y = cyc + (yo - cardH / 2) * kmax;
''','')
rep('''t.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; t.a.style.width = (Math.max(L.x, Rr.x) - x).toFixed(1) + "px"; t.a.style.height = (cardH * kmax).toFixed(1) + "px"; t.a.style.opacity = ee.toFixed(3);
      t.lab.style.opacity = Math.max(0, Math.min(1, Math.min(x, W - Math.max(L.x, Rr.x)) / 60 + 1)).toFixed(2);''',
'''t.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; t.a.style.width = w.toFixed(1) + "px"; t.a.style.height = h.toFixed(1) + "px"; t.a.style.opacity = ee.toFixed(3);
      t.lab.style.opacity = vert ? "0" : Math.max(0, Math.min(1, Math.min(x, W - (x + w)) / 60 + 1)).toFixed(2);''')
rep('''contain = t.d.fit === "contain" && !useVid;''','''contain = t.fit === "contain" && !useVid;''')
# proj levert voortaan de plek ten opzichte van het midden van het canvas (cxc)
rep('''return { x: W / 2 + R * Math.sin(a) * k, k }; };''','''return { x: cxc + R * Math.sin(a) * k, k }; };''')
# staande beelden voor mobiel
rep('''    const src = (t.d.vid && IMG[t.d.img + "-film"]) || IMG[t.d.img];''','''    const useV = vert && t.d.imgv && IMG[t.d.imgv]; t.fit = useV ? "cover" : t.d.fit; /* imgv = staand beeld voor de verticale rij op mobiel */
    const src = useV ? IMG[t.d.imgv] : (t.d.vid && IMG[t.d.img + "-film"]) || IMG[t.d.img];''')
rep('''    host = document.createElement("div"); host.className = "car";''','''    vert = document.documentElement.clientWidth < 700;
    host = document.createElement("div"); host.className = "car";''')
rep('''    host.appendChild(bar);''','''    host.appendChild(bar);
    host.insertAdjacentHTML("beforeend", `<div class="car-vn" id="carV" aria-hidden="true"></div><div class="car-vp" aria-hidden="true"><b id="carVP" style="height:${(100 / N).toFixed(3)}%"></b></div>`);''')
rep('''drag = { x: e.clientX, t: target, lx: e.clientX, v: 0 }; moved = 0; });''','''drag = { x: e.clientX, y: e.clientY, t: target, lx: e.clientX, ly: e.clientY, v: 0 }; moved = 0; });''')
rep('''host.addEventListener("wheel", e => { const dl = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;''','''host.addEventListener("wheel", e => { const dl = vert ? e.deltaY : Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;''')
rep('''const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 4 && host) host.classList.add("drag"); target = drag.t - dx / step; drag.v = e.clientX - drag.lx; drag.lx = e.clientX; });''',
    '''const dx = vert ? e.clientY - drag.y : e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 4 && host) host.classList.add("drag"); target = drag.t - dx / step; drag.v = vert ? e.clientY - drag.ly : e.clientX - drag.lx; drag.lx = e.clientX; drag.ly = e.clientY; });''')
rep('''if (e.key === "ArrowRight" || e.key === "ArrowLeft"){ target = Math.round(target) + (e.key === "ArrowRight" ? 1 : -1); idleAt = 0; } });''',
    '''const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: vert ? 1 : 0, ArrowUp: vert ? -1 : 0 }[e.key]; if (k){ target = Math.round(target) + k; idleAt = 0; if (vert) e.preventDefault(); } });''')
for name in ['sterrenstof','fosje']:
    a='img:"%s", fit:"contain", ' % name
    assert s.count(a)==1,(name,s.count(a))
    s=s.replace(a,'img:"%s", imgv:"%s-v", fit:"contain", ' % (name,name))
rep('''@media (max-width:1099px){ .car-on .simp .claim{display:flex;flex-wrap:wrap;gap:0 .24em;font-size:min(8.4vw,4.6rem)} .car-on .hero .claim{margin-top:clamp(14px,3vw,40px)} }''',
'''@media (max-width:1099px){ .car-on .simp .claim{display:flex;flex-wrap:wrap;gap:0 .24em;font-size:min(8.4vw,4.6rem)} .car-on .hero .claim{margin-top:clamp(14px,3vw,40px)} }
/* mobiel: de rij loopt van boven naar beneden, de naam staat gekanteld links, de voortgang rechts */
.car-on .simp .claim{position:relative;z-index:3}
.car-on .car.car-v{touch-action:none}
.car-v .cc-l,.car-v .car-prog i{display:none}
.car-vn,.car-vp{display:none}
.car-v .car-vn{display:block;position:absolute;left:max(12px,calc(var(--gutter) - 4px));top:50%;writing-mode:vertical-rl;transform:translateY(-50%) rotate(180deg);font-weight:500;font-size:1.45rem;line-height:1;letter-spacing:-.02em;color:var(--head);white-space:nowrap;pointer-events:none}
.car-v .car-vp{display:block;position:absolute;right:max(18px,var(--gutter));top:50%;width:1px;height:120px;transform:translateY(-50%);background:color-mix(in srgb,var(--soft) 55%,transparent);pointer-events:none}
.car-vp b{position:absolute;left:-1px;top:0;width:3px;border-radius:2px;background:var(--head);transition:transform .5s var(--ease)}''')
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s))
