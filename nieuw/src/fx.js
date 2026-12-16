/* thijsmensink.nl: beweging op alle pagina's. Patroon als omslag van een case, patroon in grote letters, letters die opkomen, de pen (cursor), geluid.
   Alles hier is extra: zonder WebGL, zonder JavaScript of met "minder beweging" blijft de pagina gewoon werken.
   Bron; na een wijziging: cd nieuw/tools && npm run build */
import { PAT } from "./patterns.js";

const TM = window.TM || (window.TM = {}), root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const $$ = (s, el) => [...(el || document).querySelectorAll(s)];

/* ---------- geluid: staat uit tot iemand het aanzet ---------- */
let ac = null, sndOn = false; try { sndOn = localStorage.getItem("tm-snd") === "1"; } catch (e) {}
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
const tone = (f0, f1, dur, vol, type, at) => { const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .02); };
TM.snd = (k, p) => { if (!sndOn) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
  const f = 330 * Math.pow(2, SCALE[(p || 0) % 9] / 12);
  if (k === 1) tone(f, f, .16, .05, "triangle");                                   /* een werkstuk klikt op zijn plek */
  else if (k === 2){ tone(165, 660, .7, .05, "sine"); tone(330, 1320, .7, .02, "sine", .05); }   /* openen */
  else if (k === 3){ tone(392, 392, .14, .04, "triangle"); tone(587, 587, .2, .04, "triangle", .08); }
  else if (k === 4){ tone(587, 587, .14, .04, "triangle"); tone(392, 392, .2, .04, "triangle", .08); }
  else tone(880, 880, .05, .02, "sine"); } catch (e) {} };
const paintSnd = () => $$("[data-snd]").forEach(b => { b.innerHTML = "geluid · <b>" + (sndOn ? "aan" : "uit") + "</b>"; b.setAttribute("aria-pressed", sndOn); });
document.addEventListener("click", e => { if (!e.target.closest("[data-snd]")) return; sndOn = !sndOn; try { localStorage.setItem("tm-snd", sndOn ? "1" : "0"); } catch (x) {} paintSnd(); TM.snd(3); });
paintSnd();

/* ---------- een patroon in een canvas (WebGL zonder bibliotheek, licht genoeg voor elke pagina) ---------- */
const VS = "attribute vec2 a;varying vec2 vUv;void main(){vUv=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}";
const FS = d => (d ? "#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIV\n" : "") + `precision highp float;
uniform vec2 uS, uMo; uniform float uTime, uPx, uMask, uHover; uniform int uPat; uniform sampler2D uT;
varying vec2 vUv;
${PAT}
void main(){
  vec2 uv = vUv;
  vec2 d = uv - uMo; d.x *= uS.x / uS.y;
  float h = smoothstep(.5, 0., length(d)) * uHover;
  uv -= (uv - uMo) * h * .1;
  uv = (uv - .5) * .95 + .5;
  if (uPx > 0.){ vec2 n = vec2(uPx * max(1., floor(uS.x / uS.y + .5)), uPx); uv = (floor(uv * n) + .5) / n; }
  float asp = uS.x / uS.y;
  vec3 c = pat(uPat, (uv - .5) * vec2(asp, -1.) * 1.25, uTime, asp);
  float al = uMask > .5 ? texture2D(uT, vUv).a : 1.;
  gl_FragColor = vec4(c * al, al);
}`;
function patCanvas(cv, opt){
  const gl = cv.getContext("webgl", { alpha:true, antialias:false, premultipliedAlpha:true }); if (!gl) return null;
  const der = !!gl.getExtension("OES_standard_derivatives");
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  let pr; try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS(der))); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr); } catch (e) { console.warn(e); return null; }
  gl.useProgram(pr); const U = {}; ["uS","uMo","uTime","uPx","uMask","uHover","uPat","uT"].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 1,0, 0,1, 1,0, 1,1, 0,1]), gl.STATIC_DRAW);
  const la = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  const st = { pat:opt.pat || 0, t0:performance.now() / 1000 - (opt.t || 0), born:performance.now(), vis:false, hover:0, hoverT:0, mx:.5, my:.5, mask:false, w:0, h:0 };
  let tex = null;
  st.setMask = c => { if (!tex){ tex = gl.createTexture(); } gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); st.mask = true; };
  st.setPat = p => { st.pat = p; st.born = performance.now(); };
  const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr)); if (w !== st.w || h !== st.h){ st.w = cv.width = w; st.h = cv.height = h; gl.viewport(0, 0, w, h); } };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { st.vis = e.isIntersecting; })).observe(cv); else st.vis = true;
  if (fine && opt.hover){ cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); st.mx = (e.clientX - r.left) / r.width; st.my = (e.clientY - r.top) / r.height; st.hoverT = 1; }); cv.addEventListener("pointerleave", () => { st.hoverT = 0; }); }
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); st.dead = true; });
  const frame = now => { requestAnimationFrame(frame); if (st.dead || !st.vis || document.hidden || cv.offsetParent === null && getComputedStyle(cv).position !== "fixed") return;
    fit(); st.hover += (st.hoverT - st.hover) * .1; const age = now - st.born;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uS, st.w, st.h); gl.uniform2f(U.uMo, st.mx, st.my); gl.uniform1f(U.uTime, now / 1000 - st.t0); gl.uniform1f(U.uHover, st.hover);
    gl.uniform1f(U.uPx, opt.sharp || age > 900 ? 0 : age > 650 ? 60 : age > 420 ? 30 : age > 200 ? 14 : 7); gl.uniform1i(U.uPat, st.pat); gl.uniform1f(U.uMask, st.mask ? 1 : 0); gl.uniform1i(U.uT, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6); };
  requestAnimationFrame(frame); return st;
}

/* ---------- 1. omslag van een case: het patroon van de homepage loopt door ---------- */
function bands(scope){ $$(".pat-band", scope).forEach(b => { const p = +b.dataset.pat;
  if (!b._st && !b.dataset.on){ b.dataset.on = "1"; const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); b.appendChild(cv);
    const st = patCanvas(cv, { pat:p, hover:true, t:Math.random() * 40 }); if (!st){ cv.remove(); return; } b._st = st; b._cv = cv; b.classList.add("live"); }
  const st = b._st, cv = b._cv; if (!st) return;
  let from = null; try { from = JSON.parse(sessionStorage.getItem("tm-open") || "null"); } catch (e) {}
  if (!from || from.p !== p || Date.now() - from.at > 4000 || b.offsetParent === null) return;
  try { sessionStorage.removeItem("tm-open"); } catch (e) {}
  /* net geopend vanaf de homepage: het patroon vult het scherm en zakt dan naar zijn plek */
  st.t0 = performance.now() / 1000 - (from.t + (Date.now() - from.at) / 1000); st.born = -1e6; st.vis = true;
  const r = b.getBoundingClientRect(), E = "cubic-bezier(.7,0,.15,1)";
  cv.style.cssText = "position:fixed;z-index:30;left:0;top:0;width:100vw;height:100vh;border-radius:0";
  cv.getBoundingClientRect();
  setTimeout(() => { cv.style.transition = `left .95s ${E},top .95s ${E},width .95s ${E},height .95s ${E},border-radius .95s`;
    cv.style.left = r.left + "px"; cv.style.top = r.top + "px"; cv.style.width = r.width + "px"; cv.style.height = r.height + "px"; cv.style.borderRadius = "12px";
    setTimeout(() => { cv.style.cssText = ""; }, 1000); }, 180); }); }

/* ---------- 2. grote letters gevuld met een patroon (het motto onderaan, de 404) ---------- */
function fills(scope){ $$("[data-patfill]", scope).forEach(el => { if (el.dataset.on) return; el.dataset.on = "1";
  const probe = document.createElement("canvas").getContext("2d"); if (!("letterSpacing" in probe)) return;
  const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); cv.className = "pf-cv"; el.appendChild(cv);
  const FILL = [1, 5, 2, 6, 3, 4]; let fi = Math.floor(Math.random() * FILL.length), p = FILL[fi];   /* alleen de patronen die het hele vlak kleuren */
  const st = patCanvas(cv, { pat:p }); if (!st){ cv.remove(); return; }
  const mask = () => { const r = el.getBoundingClientRect(); if (!r.width) return false; const dpr = Math.min(devicePixelRatio || 1, 2), cs = getComputedStyle(el);
    const c = document.createElement("canvas"); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); const x = c.getContext("2d"); x.scale(dpr, dpr);
    x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.letterSpacing = cs.letterSpacing; x.textBaseline = "alphabetic"; x.fillStyle = "#000";
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, any = false;
    while ((n = tw.nextNode())){ const s = n.nodeValue; if (!s.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); const rs = rg.getClientRects(); if (rs.length !== 1) return false;
      const m = x.measureText(s), q = rs[0]; x.fillText(s, q.left - r.left, q.top - r.top + (q.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent); any = true; }
    if (!any) return false; st.setMask(c); return true; };
  const arm = () => { if (mask()) el.classList.add("pf-on"); else el.classList.remove("pf-on"); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(arm); let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(arm, 150); });
  if ("ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(arm, 150); }).observe(el);
  /* elke paar tellen een ander patroon; een klik wisselt meteen */
  const next = () => { fi = (fi + 1) % FILL.length; p = FILL[fi]; st.setPat(p); };
  setInterval(() => { if (st.vis && !document.hidden) next(); }, 4200); el.addEventListener("click", () => { next(); TM.snd(1, p); }); }); }

/* ---------- 3. koppen komen letter voor letter op ---------- */
function split(scope){ $$(".page-head h1>span, .pj-head h1>span", scope).forEach(sp => { const h = sp.parentElement; if (h.classList.contains("split") || sp.children.length) return;
  const txt = sp.textContent; let i = 0; h.setAttribute("aria-label", txt); h.classList.add("split"); sp.setAttribute("aria-hidden", "true");
  sp.innerHTML = txt.split(/(\s+)/).map(w => /^\s+$/.test(w) ? " " : `<span class="w">${[...w].map(c => `<span class="c" style="--i:${i++}">${c.replace(/[&<>]/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;" }[m]))}</span>`).join("")}</span>`).join(""); }); }

/* ---------- 4. de pen: een rode stip die de cursor volgt en groeit boven wat je kunt aanklikken ---------- */
function pen(){ if (!fine) return; const el = document.createElement("div"); el.className = "pen"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el);
  let x = -100, y = -100, tx = -100, ty = -100, on = false;
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; if (!on){ on = true; x = tx; y = ty; el.classList.add("on"); }
    const t = e.target.closest && e.target.closest("a,button,summary,[role=button],input,select,textarea,label"); el.classList.toggle("over", !!t); }, { passive:true });
  document.addEventListener("pointerleave", () => { on = false; el.classList.remove("on"); });
  addEventListener("pointerdown", () => el.classList.add("down")); addEventListener("pointerup", () => el.classList.remove("down"));
  const f = () => { requestAnimationFrame(f); if (!on || root.classList.contains("gl") && root.classList.contains("home")){ el.style.opacity = 0; return; } el.style.opacity = "";
    x += (tx - x) * .22; y += (ty - y) * .22; el.style.transform = `translate(${x}px,${y}px)`; }; requestAnimationFrame(f); }

function init(scope){ if (reduce) return; split(scope); bands(scope); fills(scope); }
TM.fx = init;
if (!reduce){ root.classList.add("fx"); init(document); pen(); }
