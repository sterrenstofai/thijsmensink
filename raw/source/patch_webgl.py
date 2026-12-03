# WebGL-muur voor de weergave "simpel". Draai na patch_simpel.py, in de map met page4.html.
p='page4.html'; s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70])
    s=s.replace(a,b)

css = r'''
/* ===== webgl-muur (16 nov 2026): de tegels in "simpel" worden met WebGL getekend. Zonder WebGL blijven de gewone beelden staan. ===== */
.tile.gl .tile-m{overflow:visible;background:none}
.tile.gl .tile-m img,.tile.gl .tile-ph,.tile.gl .work-vid{opacity:0!important}
.tile-gl{position:absolute;left:-5%;top:-16%;width:110%;height:132%;pointer-events:none;z-index:2}
</style>

<!--SPRITE-->'''
rep('''</style>

<!--SPRITE-->''', css)

js = r'''/* WEBGL-MUUR (16 nov 2026) — de tegels in "simpel" worden met WebGL getekend: ze buigen mee met de scrollsnelheid, komen vloeibaar binnen
   en reageren op de muis (lens) of een tik (rimpel). Eén gedeelde WebGL-context tekent elke zichtbare tegel en kopieert het resultaat naar een
   eigen canvas in de tegel, zodat alles gewoon meescrolt. Geen WebGL of "minder beweging": dan blijven de gewone beelden staan. */
const WALLGL = (() => {
  const PADX = .05, PADY = .16, SEG = 28;
  const FORCE = !!window.__WALLGL_FORCE; /* alleen voor tests: ook tekenen op een trage (software) WebGL */
  let glc, gl, U = {}, tiles = [], raf = 0, lastY = 0, vel = 0, io, ro, dead = false, themeBound = false, slow = 0;
  const VS = `attribute vec2 p; uniform vec2 uScale; uniform float uVel, uBend, uRev; varying vec2 vUv;
void main(){ vUv = p; vec2 pos = (p * 2. - 1.) * uScale; float e = 1. - uRev;
  pos.y -= sin(p.x * 3.14159265) * uVel * uBend * .7;
  pos.x *= 1. - abs(uVel) * .025 * sin(p.y * 3.14159265);
  pos.y -= e * e * uBend * .3;
  gl_Position = vec4(pos, 0., 1.); }`;
  const FS = `precision highp float;
uniform sampler2D uTex; uniform vec2 uRes, uCover, uOff, uMouse, uPulseAt; uniform float uVel, uRev, uHover, uPulse, uTime, uRad; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
void main(){
  float asp = uRes.x / uRes.y; vec2 uv = vUv; float r = 1. - uRev;
  float nz = n(vUv * vec2(asp, 1.) * 3.5 + uTime * .15);
  vec2 d = uv - uMouse; d.x *= asp;
  float lens = smoothstep(.45, 0., length(d)) * uHover;
  uv -= (uv - uMouse) * lens * .16;
  vec2 dp = vUv - uPulseAt; dp.x *= asp; float dl = length(dp);
  float ring = smoothstep(.09, 0., abs(dl - uPulse * 1.4)) * (1. - uPulse) * step(.0005, uPulse);
  uv += (dp / max(dl, .0001)) * ring * .035 * vec2(1. / asp, 1.);
  uv += (vec2(nz, n(vUv * 5. + 7.)) - .5) * r * vec2(.10, .22);
  uv = (uv - .5) * (.94 - .03 * uHover) + .5;
  vec2 t = (uv - .5) * uCover + .5 + uOff;
  float sh = uVel * .014 + lens * .006 + ring * .012 + r * .01;
  vec3 col = vec3(texture2D(uTex, t + vec2(0., sh)).r, texture2D(uTex, t).g, texture2D(uTex, t - vec2(0., sh)).b);
  col += ring * .08;
  vec2 q = abs(vUv - .5) * uRes - (uRes * .5 - uRad);
  float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRad;
  float a = 1. - smoothstep(-1., 1., sd);
  a *= smoothstep(0., .14, uRev * 1.6 - .25 - ((1. - vUv.y) + (nz - .5) * .35));
  gl_FragColor = vec4(col * a, a); }`;
  function init(){
    try {
      glc = document.createElement("canvas");
      gl = glc.getContext("webgl", { alpha:true, premultipliedAlpha:true, antialias:true, failIfMajorPerformanceCaveat: !FORCE });
      if (!gl) return false;
      glc.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; tiles.forEach(fail); unmount(); });
      const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      ["uScale","uVel","uBend","uRev","uTex","uRes","uCover","uOff","uMouse","uPulseAt","uHover","uPulse","uTime","uRad"].forEach(k => U[k] = gl.getUniformLocation(pr, k));
      const v = [], ix = [], n = SEG + 1;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) v.push(x / SEG, y / SEG);
      for (let y = 0; y < SEG; y++) for (let x = 0; x < SEG; x++){ const a = y * n + x; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.uniform1i(U.uTex, 0);
      WALLGL.count = SEG * SEG * 6;
      return true;
    } catch (e) { gl = null; return false; }
  }
  const tex = src => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return x; };
  function fail(t){ if (t.failed) return; t.failed = true; t.el.classList.remove("gl"); t.cv.remove(); }
  function paintPh(t){
    const span = t.ph.querySelector("span"), cs = getComputedStyle(t.ph), W = 1200, w = Math.max(1, t.m.clientWidth), H = Math.round(W * t.m.clientHeight / w);
    const c = document.createElement("canvas"); c.width = W; c.height = Math.max(1, H); const x = c.getContext("2d"), fs = parseFloat(getComputedStyle(span).fontSize) * W / w;
    x.fillStyle = cs.backgroundColor; x.fillRect(0, 0, W, H); x.fillStyle = cs.color;
    x.font = `500 ${fs}px "Neue Montreal", system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; try { x.letterSpacing = (-.04 * fs) + "px"; } catch (e) {}
    x.fillText(span.textContent, W / 2, H / 2);
    if (t.tex) gl.deleteTexture(t.tex);
    t.tex = tex(c); t.iw = W; t.ih = c.height; t.ready = true; t.dirty = true;
  }
  function load(t){
    if (t.loading) return; t.loading = true;
    if (t.img){
      const im = new Image(); im.decoding = "async";
      im.onload = () => { if (!tiles.includes(t) || t.failed) return;
        try { let src = im; const want = Math.ceil(t.m.clientWidth * Math.min(devicePixelRatio || 1, 3) * 1.1);
          if (im.naturalWidth > want * 1.25){ const c = document.createElement("canvas"); c.width = want; c.height = Math.round(want * im.naturalHeight / im.naturalWidth); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); src = c; }
          t.tex = tex(src); t.iw = im.naturalWidth; t.ih = im.naturalHeight; t.ready = true; t.dirty = true;
        } catch (e) { fail(t); } };
      im.onerror = () => fail(t);
      im.src = t.img.currentSrc || t.img.src;
    } else if (t.ph) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (tiles.includes(t) && !t.failed) try { paintPh(t); } catch (e) { fail(t); } });
    else fail(t);
  }
  function layout(){
    const dpr = Math.min(devicePixelRatio || 1, 3); let mw = 1, mh = 1;
    tiles.forEach(t => { if (t.failed) return; const w = t.m.clientWidth, h = t.m.clientHeight; if (!w || !h) return;
      const cw0 = w * (1 + 2 * PADX), ch0 = h * (1 + 2 * PADY); let s = dpr; if (cw0 * ch0 * s * s > 3.2e6) s = Math.sqrt(3.2e6 / (cw0 * ch0));
      t.w = w; t.h = h; t.s = s; const cw = Math.round(cw0 * s), ch = Math.round(ch0 * s);
      if (t.cv.width !== cw || t.cv.height !== ch){ t.cv.width = cw; t.cv.height = ch; }
      t.dirty = true; mw = Math.max(mw, cw); mh = Math.max(mh, ch); });
    if (glc.width < mw || glc.height < mh){ glc.width = Math.max(glc.width, mw); glc.height = Math.max(glc.height, mh); }
  }
  function draw(t, now, video){
    const cw = t.cv.width, ch = t.cv.height; if (!cw || !ch || !t.w) return;
    gl.viewport(0, 0, cw, ch); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, video ? t.vtex : t.tex);
    const iw = video ? t.vid.videoWidth : t.iw, ih = video ? t.vid.videoHeight : t.ih, pa = t.w / t.h, ia = iw / ih;
    const cx = ia > pa ? pa / ia : 1, cy = ia > pa ? 1 : ia / pa, sy = 1 / (1 + 2 * PADY), e = 1 - Math.pow(1 - t.rev, 3);
    gl.uniform2f(U.uScale, 1 / (1 + 2 * PADX), sy); gl.uniform1f(U.uBend, 1 - sy); gl.uniform1f(U.uVel, vel); gl.uniform1f(U.uRev, e);
    gl.uniform2f(U.uRes, t.w * t.s, t.h * t.s); gl.uniform1f(U.uRad, 14 * t.s); gl.uniform2f(U.uCover, cx, cy); gl.uniform2f(U.uOff, 0, (1 - cy) * (.5 - t.pos));
    gl.uniform2f(U.uMouse, t.mx, t.my); gl.uniform1f(U.uHover, t.hov); gl.uniform2f(U.uPulseAt, t.px, t.py); gl.uniform1f(U.uPulse, t.pulse); gl.uniform1f(U.uTime, now / 1000);
    gl.drawElements(gl.TRIANGLES, WALLGL.count, gl.UNSIGNED_SHORT, 0);
    t.ctx.clearRect(0, 0, cw, ch); t.ctx.drawImage(glc, 0, glc.height - ch, cw, ch, 0, 0, cw, ch);
  }
  function frame(now){
    raf = requestAnimationFrame(frame);
    const y = scrollY, dy = y - lastY; lastY = y;
    vel += (Math.max(-1, Math.min(1, dy / 55)) - vel) * .14; if (Math.abs(vel) < .0008) vel = 0;
    const moving = vel !== 0, w0 = performance.now(); let k = 0, drew = 0;
    for (const t of tiles){
      if (t.failed || !t.vis || !t.ready) continue;
      if (!t.seen){ const r = t.m.getBoundingClientRect(); if (r.top < innerHeight * .94 && r.bottom > 0){ t.seen = true; t.t0 = now + (k++) * 110; } else continue; }
      let anim = false;
      if (t.rev < 1){ t.rev = Math.max(0, Math.min(1, (now - t.t0) / 1300)); anim = true; }
      if (t.hov !== t.hovT){ t.hov += (t.hovT - t.hov) * .12; if (Math.abs(t.hovT - t.hov) < .004) t.hov = t.hovT; anim = true; }
      if (t.hov > 0 && (Math.abs(t.tx - t.mx) > .0005 || Math.abs(t.ty - t.my) > .0005)){ t.mx += (t.tx - t.mx) * .16; t.my += (t.ty - t.my) * .16; anim = true; }
      if (t.pulse > 0){ t.pulse = (now - t.p0) / 900; if (t.pulse >= 1) t.pulse = 0; anim = true; }
      let video = false;
      if (t.vid && !t.vid.paused && t.vid.readyState >= 2 && t.vid.videoWidth){
        try { if (!t.vtex) t.vtex = tex(null); gl.bindTexture(gl.TEXTURE_2D, t.vtex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.vid); video = true; anim = true; } catch (e) { video = false; }
      }
      if (anim || moving || t.dirty || t.was){ try { draw(t, now, video); drew++; } catch (e) { fail(t); } t.dirty = false; }
      t.was = moving || video;
    }
    /* te traag op dit apparaat? dan terug naar de gewone beelden */
    if (drew && !FORCE){ slow = performance.now() - w0 > 26 ? slow + 1 : 0; if (slow > 14){ dead = true; tiles.forEach(fail); unmount(); } }
  }
  function unmount(){
    cancelAnimationFrame(raf); raf = 0; if (io) io.disconnect(); if (ro) ro.disconnect(); io = ro = null;
    if (gl) tiles.forEach(t => { if (t.tex) gl.deleteTexture(t.tex); if (t.vtex) gl.deleteTexture(t.vtex); });
    tiles = [];
  }
  function mount(){
    unmount();
    if (dead || reduce) return;
    const els = [...document.querySelectorAll(".wall .tile")]; if (!els.length) return;
    if (!gl && !init()){ dead = true; return; }
    tiles = els.map(el => {
      const m = el.querySelector(".tile-m"), img = m.querySelector("img"), cv = document.createElement("canvas");
      cv.className = "tile-gl"; cv.setAttribute("aria-hidden", "true"); m.appendChild(cv); el.classList.add("gl");
      const t = { el, m, img, vid: m.querySelector("video"), ph: m.querySelector(".tile-ph"), cv, ctx: cv.getContext("2d"), tex: null, vtex: null, ready: false, iw: 1, ih: 1,
        rev: 0, t0: 0, hov: 0, hovT: 0, mx: .5, my: .5, tx: .5, ty: .5, px: .5, py: .5, p0: 0, pulse: 0, vis: false, seen: false, dirty: true, was: false,
        pos: img && /sterrenstof/.test(img.getAttribute("src") || "") ? .2 : .5 };
      const at = e => { const r = m.getBoundingClientRect(); t.tx = (e.clientX - r.left) / r.width; t.ty = 1 - (e.clientY - r.top) / r.height; };
      el.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; at(e); t.mx = t.tx; t.my = t.ty; t.hovT = 1; });
      el.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; at(e); t.hovT = 1; });
      el.addEventListener("pointerleave", () => { t.hovT = 0; });
      el.addEventListener("pointerdown", e => { at(e); t.px = t.tx; t.py = t.ty; t.p0 = performance.now(); t.pulse = .001; });
      return t;
    });
    io = new IntersectionObserver(es => es.forEach(e => { const t = tiles.find(x => x.m === e.target); if (!t) return; t.vis = e.isIntersecting; if (t.vis){ t.dirty = true; load(t); } }), { rootMargin: "60% 0px" });
    tiles.forEach(t => io.observe(t.m));
    if ("ResizeObserver" in window){ ro = new ResizeObserver(layout); ro.observe(document.querySelector(".wall")); }
    layout(); lastY = scrollY; vel = 0; raf = requestAnimationFrame(frame);
    if (!themeBound){ themeBound = true; document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#theme-btn")) setTimeout(() => tiles.forEach(t => { if (t.ph && t.ready && !t.failed) try { paintPh(t); } catch (e) {} }), 80); }); addEventListener("resize", () => { if (tiles.length) layout(); }); }
  }
  return { mount, count: 0 };
})();
function syncMode(){'''
rep('function syncMode(){', js)
rep('bindWorkVideo(); bindLab();', 'bindWorkVideo(); WALLGL.mount(); bindLab();')
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s))
