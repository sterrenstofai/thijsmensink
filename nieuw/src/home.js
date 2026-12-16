/* thijsmensink.nl: de homepage. De lijst met echte links is de pagina; het rad in WebGL (Three.js) is een laag eroverheen.
   Dit bestand is de bron. Na een wijziging: cd nieuw/tools && npm install && npm run build  (maakt home.bundle.js en fx.bundle.js). */
import { WebGLRenderer, PerspectiveCamera, Scene, Mesh, PlaneGeometry, ShaderMaterial, CanvasTexture, Vector2, Vector3, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, RepeatWrapping, ClampToEdgeWrapping, LinearFilter } from "three";
import { PAT } from "./patterns.js";

const WORK = [
  { p:0, n:"Sterrenstof™", l:"sterrenstof.ai", s:"Een creatief bureau voor het AI-tijdperk, gebouwd in Twente.", img:"sterrenstof", url:"https://sterrenstof.ai" },
  { p:1, n:"My Memory Lane", l:"mymemorylane.nl", s:"Een plek waar je verhalen, foto's en wensen bewaard blijven voor wie na je komt.", img:"my-memory-lane", url:"https://www.mymemorylane.nl" },
  { p:2, n:"Merkkit", l:"merkkit.nl", s:"", img:"merkkit", url:"https://merkkit.nl" },
  { p:3, n:"Fosje", l:"fosje.com", s:"", img:"fosje", url:"https://fosje.com" },
  { p:7, soon:1, n:"LunOS", l:"soon", s:"", img:"", url:"" },
  { p:8, soon:1, n:"Tijdmachine", l:"soon", s:"", img:"", url:"" },
  { p:4, n:"Boek van jou", l:"binnenkort", s:"", img:"", url:"" },
  { p:5, n:"Kemari®", l:"2020", s:"Sticky Bandits en Vazquez samen. Veertig specialisten, één ambitie.", img:"kemari", url:"/projecten/kemari" },
  { p:6, n:"Sticky Bandits", l:"2017", s:"Mijn eerste bureau. Vanuit Twente hielpen we internationale merken digitaal worden.", img:"sticky-bandits", url:"/projecten/sticky-bandits" },
];
const TM = window.TM, N = WORK.length, $ = id => document.getElementById(id), root = document.documentElement;
const esc = s => s.replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const src = w => TM.A + "img/home/" + w.img + ".jpg";

/* 1. De lijst met echte links: dit is de pagina. WebGL is een laag eroverheen. */
$("werk").innerHTML = WORK.map((w, i) => {
  const inner = `<span class="im">${w.img ? `<img src="${src(w)}" alt="" loading="lazy" decoding="async" width="1400" height="875">` : `<span class="ph">${esc(w.n)}</span>`}</span><b>${esc(w.n)}</b><small class="mono">${esc(w.l)}</small>`;
  return `<li>${w.url ? `<a href="${w.url}"${w.url[0] === "/" ? "" : ' target="_blank" rel="noopener"'} data-i="${i}">${inner}</a>` : `<div data-i="${i}" tabindex="0">${inner}</div>`}</li>`;
}).join("");

const VS = `
uniform vec2 uRes, uC, uS, uCell, uCS, uTilt;
uniform float uTh, uR, uAxis, uVel, uM, uOpen, uFly, uShadow;
varying vec2 vUv;
void main(){
  vec2 a = vec2(uv.x, 1. - uv.y); vUv = a;
  vec2 q = a - .5; if (uShadow > .5) q *= 1.3;
  vec2 l = q * uS;
  /* het rad: het vlak buigt mee om de as */
  float along = mix(l.y, l.x, uAxis), across = mix(l.x, l.y, uAxis);
  float bow = sin(mix(a.x, a.y, uAxis) * 3.14159);
  float ang = uTh + along / uR * (1. + abs(uVel) * .3) + bow * uVel * .16;
  float sa = sin(ang) * uR, ca = (cos(ang) - 1.) * uR;
  vec3 d = mix(vec3(uC.x + across, uC.y + sa, ca), vec3(uC.x + sa, uC.y + across, ca), uAxis);
  d.z += dot(l, uTilt) - bow * abs(uVel) * 40.;
  /* de index: plat in een raster, onderweg even de ruimte in */
  vec3 g = vec3(uCell + q * uCS, sin(uM * 3.14159) * uFly);
  vec3 p = mix(d, g, uM);
  /* openen: het vlak vult het scherm */
  p = mix(p, vec3(uRes * .5 + q * uRes, 0.), uOpen);
  if (uShadow > .5){ p.y += mix(uS.y, uCS.y, uM) * .07; p.z -= 30.; }
  gl_Position = projectionMatrix * viewMatrix * vec4(p.x - uRes.x * .5, uRes.y * .5 - p.y, p.z, 1.);
}`;
const FS = `
#define HAS_DERIV
precision highp float;
uniform int uPat; uniform float uSoon, uShadow, uOpen;
uniform sampler2D uT; uniform vec2 uSz, uMo; uniform vec3 uPaper;
uniform float uVel, uAxis, uFocus, uHover, uReveal, uTime, uPx, uRad;
varying vec2 vUv;
${PAT}
void main(){
  if (uShadow > .5){
    float ds = box((vUv - .5) * uSz * 1.3, uSz * .5, 14.);
    float sa = (1. - smoothstep(-uSz.y * .1, uSz.y * .16, ds)) * .26 * uFocus * uReveal * (1. - uOpen);
    gl_FragColor = vec4(0., 0., 0., sa); return;
  }
  vec2 uv = vUv;
  /* de pen: het beeld bolt op onder de cursor */
  vec2 d = uv - uMo; d.x *= uSz.x / uSz.y;
  float h = smoothstep(.42, 0., length(d)) * uHover;
  uv -= (uv - uMo) * h * .16;
  uv += vec2(sin(uv.y * 26. + uTime * 2.2), cos(uv.x * 22. + uTime * 1.9)) * .0022 * h;
  uv = (uv - .5) * (1. - .05 * uFocus) + .5;
  if (uPx > 0.){ vec2 n = vec2(uPx, max(1., floor(uPx * uSz.y / uSz.x + .5))); uv = (floor(uv * n) + .5) / n; }
  float asp = uSz.x / uSz.y;
  vec2 pp = (uv - .5) * vec2(asp, -1.) * 1.25;
  pp += mix(vec2(0., 1.), vec2(1., 0.), uAxis) * uVel * .12;        /* het patroon schuift mee met de beweging */
  vec3 c = pat(uPat, pp, uTime, asp);
  if (uSoon > .5){                                                  /* een band met SOON dwars door het beeld */
    vec2 q = rot(.2) * pp; float m = aa(abs(q.y) - .1);
    float ink = texture2D(uT, vec2(fract(q.x * 1.25 + uTime * .08), clamp(.5 - q.y / .2, 0., 1.))).a;
    c = mix(c, mix(vec3(1., .84, 0.), vec3(.04), ink), m);
  }
  float g = dot(c, vec3(.299, .587, .114));
  c = mix(mix(vec3(g), uPaper, .5), c, uFocus);
  /* een zweem licht over het gebogen vlak */
  c += (vUv.y - .5) * -.05 * (1. - uOpen);
  float r = box((vUv - .5) * uSz, uSz * .5, uRad);
  float e = max(fwidth(r), 1e-4);
  float al = 1. - smoothstep(-e, e, r);
  al *= step(1. - vUv.y, uReveal);
  gl_FragColor = vec4(c * al, al);
}`;

(() => {
/* 2. WebGL alleen als het kan en mag */
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv = $("gl");
if (reduce) return;
let R3;
try { R3 = new WebGLRenderer({ canvas:cv, alpha:true, antialias:true, premultipliedAlpha:true, powerPreference:"high-performance" }); } catch (e) { return; }
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const live = () => root.classList.contains("home") && root.classList.contains("gl");
let dead = false;
const fail = () => { dead = true; root.classList.remove("gl", "fine", "ixon", "opening"); TM.homeOn = null; };
R3.debug.onShaderError = (gl, prog, v, f) => { console.warn(gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v)); fail(); };
cv.addEventListener("webglcontextlost", e => { e.preventDefault(); fail(); });
TM.homeOn = on => { root.classList.toggle("gl", on); root.classList.toggle("fine", on && fine); openK = 0; opening = 0; root.classList.remove("opening"); if (on) size(); else if (ixT) setIx(false); };
root.classList.add("gl"); if (fine) root.classList.add("fine");
R3.setClearColor(0, 0);

const scene = new Scene(), cam = new PerspectiveCamera(42, 1, 10, 9000);
const geo = new PlaneGeometry(1, 1, 26, 26);
const blank = new CanvasTexture(document.createElement("canvas"));
const mk = (w, shadow) => { const m = new ShaderMaterial({ vertexShader:VS, fragmentShader:FS, transparent:true, depthTest:false, depthWrite:false, blending:CustomBlending, blendSrc:OneFactor, blendDst:OneMinusSrcAlphaFactor, blendSrcAlpha:OneFactor, blendDstAlpha:OneMinusSrcAlphaFactor,
  uniforms:{ uRes:{ value:new Vector2() }, uC:{ value:new Vector2() }, uS:{ value:new Vector2() }, uCell:{ value:new Vector2() }, uCS:{ value:new Vector2() }, uTilt:{ value:new Vector2() }, uSz:{ value:new Vector2() }, uMo:{ value:new Vector2(.5, .5) }, uPaper:{ value:new Vector3() },
    uTh:{ value:0 }, uR:{ value:1 }, uAxis:{ value:0 }, uVel:{ value:0 }, uM:{ value:0 }, uOpen:{ value:0 }, uFly:{ value:0 }, uShadow:{ value:shadow }, uPat:{ value:w.p }, uSoon:{ value:0 }, uT:{ value:blank },
    uFocus:{ value:0 }, uHover:{ value:0 }, uReveal:{ value:0 }, uTime:{ value:0 }, uPx:{ value:0 }, uRad:{ value:12 } } });
  const mesh = new Mesh(geo, m); mesh.frustumCulled = false; scene.add(mesh); return mesh; };
const items = WORK.map((w, i) => ({ w, sharp:0, sh:mk(w, 1), me:mk(w, 0), fly:(i % 2 ? 1 : -1) * (120 + (i * 53) % 140) }));

/* het woord SOON als textuur, voor wat nog komt */
let soonTex = null;
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#000"; x.font = '700 168px "Neue Montreal", "Helvetica Neue", Arial, sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; try { x.letterSpacing = "-4px"; } catch (e) {}
  x.fillText("SOON", 256, 136); x.fillText("SOON", 768, 136); x.beginPath(); x.arc(0, 128, 16, 0, 7); x.arc(512, 128, 16, 0, 7); x.arc(1024, 128, 16, 0, 7); x.fill();
  soonTex = new CanvasTexture(c); soonTex.wrapS = RepeatWrapping; soonTex.wrapT = ClampToEdgeWrapping; soonTex.minFilter = soonTex.magFilter = LinearFilter; soonTex.generateMipmaps = false; soonTex.flipY = false;
  items.forEach(it => { if (it.w.soon){ it.me.material.uniforms.uT.value = soonTex; it.me.material.uniforms.uSoon.value = 1; } }); });

/* toestand */
let W = 0, H = 0, dpr = 1, horiz = false, pw = 0, ph = 0, step = 0, cx = 0, cy = 0, ix = 0, ixT = 0, cells = [], camZ = 1, RAD = 1;
let again = false; try { again = sessionStorage.getItem("tm-in") === "1"; sessionStorage.setItem("tm-in", "1"); } catch (e) {}
let pos = again ? -1.6 : -6.4, target = 0, vel = 0, lastIn = 0, cur = -1, hover = 0, hoverT = 0, mx = .5, my = .5, t0 = performance.now(), reveal = 0, px = 0, py = 0, pxT = 0, pyT = 0, tx = 0, ty = 0;
let opening = 0, openK = 0, openT = 0, openI = 0;
function size(){ dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; horiz = W <= 860;
  R3.setPixelRatio(dpr); R3.setSize(W, H, false);
  cam.aspect = W / H; camZ = H / 2 / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix();
  if (horiz){ const top = 74 + W * .132 * 2.9, bot = H - 216, bh = Math.max(120, bot - top); cx = W / 2; cy = top + bh / 2; pw = W * .8; ph = Math.min(bh * .94, pw * 1.02); step = pw + 12; }
  else { const bw = W * .58; cx = W * .71; cy = H / 2; pw = Math.min(bw * .8, H * .6 * 1.6); ph = pw / 1.6; step = ph + 26; }
  RAD = step * N / (Math.PI * 2);                                    /* het rad is precies rond: negen vlakken, 40 graden per stuk */
  /* index: alle werk in een raster */
  const cols = horiz ? 3 : 5, rows = Math.ceil(N / cols), padX = horiz ? 18 : Math.max(18, Math.min(40, W * .028)), top = horiz ? 78 : 104, bot = horiz ? 64 : 76, gap = horiz ? 10 : 18, lab = 30, ar = horiz ? 1.2 : 1.6;
  let tw = (W - 2 * padX - gap * (cols - 1)) / cols, th = tw / ar; const avail = H - top - bot;
  if (rows * (th + lab + gap) - gap > avail){ th = (avail + gap) / rows - lab - gap; tw = th * ar; }
  const gw = cols * tw + (cols - 1) * gap, x0 = (W - gw) / 2, y0 = top + (avail - (rows * (th + lab + gap) - gap)) / 2;
  cells = WORK.map((w, i) => ({ x:x0 + (i % cols) * (tw + gap) + tw / 2, y:y0 + Math.floor(i / cols) * (th + lab + gap) + th / 2, w:tw, h:th }));
  ixBtns.forEach((b, i) => { const c = cells[i]; b.style.cssText = `left:${c.x - c.w / 2}px;top:${c.y - c.h / 2}px;width:${c.w}px;height:${c.h + lab}px`; }); }
/* index: echte knoppen boven op de tegels */
const ixEl = $("ix"); ixEl.innerHTML = WORK.map((w, i) => `<button type="button" data-i="${i}" tabindex="-1"><span>${esc(w.n)}</span></button>`).join("");
const ixBtns = [...ixEl.children], ixB = $("ixb"), curEl = $("cur");
const wrap = d => ((d % N) + N * 1.5) % N - N / 2, mod = i => ((i % N) + N) % N;
function setIx(on, to){ ixT = on ? 1 : 0; root.classList.toggle("ixon", on); ixB.innerHTML = on ? "sluit <b>×</b>" : "<b>index</b>"; ixB.setAttribute("aria-pressed", on);
  ixBtns.forEach(b => b.tabIndex = on ? 0 : -1); hoverT = 0; curEl.classList.remove("on", "big");
  if (to != null){ target = Math.round(target) + wrap(to - mod(Math.round(target))); pos = target; } if (on) ixBtns[mod(Math.round(pos))].focus({ preventScroll:true }); else ixB.focus({ preventScroll:true }); if (TM.snd) TM.snd(on ? 3 : 4); }
ixB.addEventListener("click", () => setIx(!ixT));
ixEl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setIx(false, +b.dataset.i); });
addEventListener("resize", () => { if (live()) size(); }); size();

/* tekst links wisselt mee */
const info = $("info"); let swapT = 0; info.classList.add("out");
function show(i){ cur = i; const w = WORK[i]; info.classList.add("out"); clearTimeout(swapT);
  swapT = setTimeout(() => { $("i-idx").textContent = String(i + 1).padStart(2, "0") + " / " + N; $("i-lbl").textContent = "· " + w.l; $("i-name").textContent = w.n; $("i-sub").textContent = w.s;
    const go = $("i-go"); if (w.url){ go.href = w.url; if (w.url[0] === "/"){ go.removeAttribute("target"); go.removeAttribute("rel"); } else { go.target = "_blank"; go.rel = "noopener"; } go.hidden = false; go.setAttribute("aria-label", "Bekijk " + w.n); } else go.hidden = true; info.classList.remove("out"); }, 130); }

/* openen: het patroon vult het scherm, dan pas de pagina. Alleen voor eigen pagina's; een andere site opent meteen in een nieuw tabblad. */
const go = $("i-go");
function openCur(){ const i = mod(Math.round(pos)), w = WORK[i]; if (!w.url) return;
  if (w.url[0] !== "/" ){ go.click(); return; }
  if (opening) return; opening = 1; openI = i; openT = performance.now(); root.classList.add("opening"); hoverT = 0; curEl.classList.remove("on", "big"); if (TM.snd) TM.snd(2); }
go.addEventListener("click", e => { if (dead || !live() || opening === 2 || go.target === "_blank") return; e.preventDefault(); openCur(); });
addEventListener("pageshow", e => { if (e.persisted){ opening = 0; openK = 0; root.classList.remove("opening"); } });

/* bediening: wiel, slepen, toetsen, focus */
const nudge = () => { lastIn = performance.now(); };
addEventListener("wheel", e => { if (!live()) return; if (ixT || opening){ e.preventDefault(); return; } const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; target += Math.max(-1.2, Math.min(1.2, d * .0028)); nudge(); e.preventDefault(); }, { passive:false });
let drag = null;
cv.addEventListener("pointerdown", e => { if (opening) return; drag = { x:e.clientX, y:e.clientY, t:target, moved:0, v:0, lt:performance.now(), lp:horiz ? e.clientX : e.clientY }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); const qx = e.clientX - r.left, qy = e.clientY - r.top;
  mx = (qx - (cx - pw / 2)) / pw; my = (qy - (cy - ph / 2)) / ph; hoverT = (mx > 0 && mx < 1 && my > 0 && my < 1 && !drag && !opening) ? 1 : 0;
  pxT = qx / W - .5; pyT = qy / H - .5;
  curEl.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; curEl.classList.add("on"); curEl.classList.toggle("big", hoverT === 1 && !!WORK[mod(Math.round(pos))].url);
  if (!drag) return; const p = horiz ? e.clientX : e.clientY, d = p - (horiz ? drag.x : drag.y); drag.moved = Math.max(drag.moved, Math.abs(d));
  const now = performance.now(); drag.v = (p - drag.lp) / Math.max(1, now - drag.lt); drag.lp = p; drag.lt = now; target = drag.t - d / step; nudge(); });
const up = e => { if (!drag) return; const d = drag; drag = null;
  if (d.moved < 6){ const r = cv.getBoundingClientRect(), p = (horiz ? e.clientX - r.left - cx : e.clientY - r.top - cy) / (step * .92), k = Math.round(p);
    if (k === 0){ if (Math.abs((horiz ? e.clientY - r.top - cy : e.clientX - r.left - cx)) < (horiz ? ph : pw) / 2) openCur(); }
    else target = Math.round(target) + k; }
  else target = Math.round(target - d.v * 220 / step * 1.0); lastIn = 0; };
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
cv.addEventListener("pointerleave", () => { hoverT = 0; pxT = pyT = 0; curEl.classList.remove("on", "big"); });
addEventListener("keydown", e => { if (!live() || opening) return; if (e.key === "Escape"){ if (ixT) setIx(false); return; }
  if (ixT || (e.target.closest && e.target.closest("nav"))) return;
  if (e.key === "ArrowDown" || e.key === "ArrowRight"){ target = Math.round(target) + 1; e.preventDefault(); }
  if (e.key === "ArrowUp" || e.key === "ArrowLeft"){ target = Math.round(target) - 1; e.preventDefault(); } });
$("werk").addEventListener("focusin", e => { const el = e.target.closest("[data-i]"); if (!el || ixT) return; const i = +el.dataset.i; target = Math.round(target) + wrap(i - mod(Math.round(target))); });

const hex = n => { const v = getComputedStyle(root).getPropertyValue(n).trim().replace("#", ""); return [0, 2, 4].map(k => parseInt(v.substr(k, 2), 16) / 255); };
let paper = hex("--paper"); TM.onPal.push(() => { paper = hex("--paper"); });
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
let lastC = 0;
function frame(now){
  requestAnimationFrame(frame); if (dead || !live() || document.hidden) return;
  if (!drag && now - lastIn > 160) target += (Math.round(target) - target) * .12;
  const d = target - pos; pos += d * .1; vel += (Math.max(-1, Math.min(1, d * .9)) - vel) * .18;
  hover += (hoverT - hover) * .1; reveal += (1 - reveal) * .05;
  const c = mod(Math.round(pos)); if (c !== lastC){ lastC = c; if (TM.snd && Math.abs(d) < 3) TM.snd(1, WORK[c].p); }
  if (c !== cur && Math.abs(d) < 1.2) show(c);
  ix += (ixT - ix) * .075; if (Math.abs(ixT - ix) < .001) ix = ixT;
  if (opening === 1){ openK = Math.min(1, (now - openT) / 720); if (openK >= 1){ opening = 2; try { sessionStorage.setItem("tm-open", JSON.stringify({ p:WORK[openI].p, t:(now - t0) / 1000, at:Date.now() })); } catch (e) {} go.click(); if (TM.SPA){ opening = 0; } } }
  const ok = ease(openK), calm = (1 - ix) * (1 - ok);
  /* de camera kijkt een beetje mee met de muis */
  px += (pxT * calm - px) * .06; py += (pyT * calm - py) * .06;
  /* het verdwijnpunt ligt op de as van het rad, niet in het midden van het scherm: zo blijft het rad recht */
  const ox = cx - W / 2, oy = H / 2 - cy;
  cam.position.set(ox - px * 110, oy + py * 70, camZ); cam.projectionMatrix.elements[8] = -ox / (W / 2); cam.projectionMatrix.elements[9] = -oy / (H / 2);
  tx += ((mx - .5) * hover - tx) * .08; ty += ((my - .5) * hover - ty) * .08;
  const t = (now - t0) / 1000, dth = Math.PI * 2 / N;
  for (let i = 0; i < N; i++){ const it = items[i], dd = wrap(i - pos), th = dd * dth, g = cells[i], isOpen = opening && i === openI;
    let m = Math.max(0, Math.min(1, ix * 1.6 - (i / N) * .6)); m = m * m * (3 - 2 * m);
    const vis = m > 0 || Math.abs(th) < 1.5 || isOpen; it.me.visible = vis; it.sh.visible = vis && !isOpen; if (!vis) continue;
    const f = Math.max(0, 1 - Math.abs(dd)), fo = f * f * (3 - 2 * f), o = isOpen ? ok : 0;
    it.sharp += ((Math.abs(dd) < .5 || ixT ? 1 : 0) - it.sharp) * .07;
    const s = it.sharp, back = Math.max(0, Math.min(1, (1.5 - Math.abs(th)) * 4));
    for (const me of [it.sh, it.me]){ const u = me.material.uniforms;
      u.uRes.value.set(W, H); u.uC.value.set(cx, cy); u.uS.value.set(pw, ph); u.uCell.value.set(g.x, g.y); u.uCS.value.set(g.w, g.h);
      u.uTh.value = th; u.uR.value = RAD; u.uAxis.value = horiz ? 1 : 0; u.uVel.value = vel * (1 - m) * (1 - o); u.uM.value = m; u.uOpen.value = o; u.uFly.value = it.fly;
      u.uTilt.value.set(-tx * .3 * fo, -ty * .3 * fo);
      const sw = pw + (g.w - pw) * m, sh = ph + (g.h - ph) * m; u.uSz.value.set(sw + (W - sw) * o, sh + (H - sh) * o);
      u.uPaper.value.set(paper[0], paper[1], paper[2]); u.uMo.value.set(mx, my); u.uTime.value = t;
      u.uFocus.value = Math.max(fo + (1 - fo) * m, o); u.uHover.value = ix || opening ? 0 : hover * (Math.abs(dd) < .5 ? 1 : 0);
      u.uReveal.value = reveal * Math.max(back, m); u.uPx.value = s > .96 ? 0 : s > .75 ? 96 : s > .5 ? 44 : s > .25 ? 20 : 10; u.uRad.value = 12 * (1 - o); }
    const z = isOpen ? 900 : -Math.abs(dd) * 10; it.sh.renderOrder = z; it.me.renderOrder = z + 1; }
  R3.render(scene, cam);
}
requestAnimationFrame(frame);
window.__proto = { setIx, get pos(){ return pos; }, set target(v){ target = v; }, get target(){ return target; }, get opening(){ return opening; } };
})();
