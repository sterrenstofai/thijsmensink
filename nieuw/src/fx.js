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

/* ---------- 5. inkt: de pen laat op elke pagina een spoor van patroon achter, dat weer opdroogt ---------- */
function ink(){ if (!fine) return; const cv = document.createElement("canvas"); cv.className = "ink"; cv.setAttribute("aria-hidden", "true"); document.body.prepend(cv);
  const gl = cv.getContext("webgl", { alpha:true, antialias:false, premultipliedAlpha:true }); if (!gl){ cv.remove(); return; }
  const der = !!gl.getExtension("OES_standard_derivatives");
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const mk = (fs, names) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 vUv;void main(){vUv=a;gl_Position=vec4(a*2.-1.,0.,1.);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p); const U = {}; names.forEach(n => U[n] = gl.getUniformLocation(p, n)); return { p, U }; };
  let P1, P2;
  try { P1 = mk(`precision highp float;uniform sampler2D uPrev;uniform vec2 uA,uB,uRes;uniform float uR,uOn;varying vec2 vUv;
void main(){float m=texture2D(uPrev,vUv).r;m=max(0.,m*.982-.004);
vec2 p=vUv*uRes,ba=uB-uA,pa=p-uA;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.);float d=length(pa-ba*h);
m=max(m,smoothstep(uR,uR*.15,d)*uOn);gl_FragColor=vec4(m,m,m,1.);}`, ["uPrev","uA","uB","uRes","uR","uOn"]);
    P2 = mk((der ? "#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIV\n" : "") + `precision highp float;uniform sampler2D uMask;uniform vec2 uRes;uniform float uTime;uniform int uPat;varying vec2 vUv;
${PAT}
void main(){float m=texture2D(uMask,vUv).r;if(m<.2)discard;
m+=.05*sin(vUv.x*uRes.x*.045+uTime*1.7)*sin(vUv.y*uRes.y*.05-uTime*1.3);
float a=smoothstep(.36,.4,m);if(a<=0.)discard;float asp=uRes.x/uRes.y;
vec3 c=pat(uPat,(vUv-.5)*vec2(asp,1.)*1.25,uTime,asp);gl_FragColor=vec4(c*a,a);}`, ["uMask","uRes","uTime","uPat"]); } catch (e) { console.warn(e); cv.remove(); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 1,0, 0,1, 1,0, 1,1, 0,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let W = 0, H = 0, mw = 0, mh = 0, fb = [], tx = [], cur = 0;
  const target = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return [f, t]; };
  const size = () => { W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * d); cv.height = Math.round(H * d); mw = Math.max(2, Math.round(W / 4)); mh = Math.max(2, Math.round(H / 4));
    tx.forEach(t => gl.deleteTexture(t)); fb.forEach(f => gl.deleteFramebuffer(f)); const a = target(), b = target(); fb = [a[0], b[0]]; tx = [a[1], b[1]]; };
  size(); addEventListener("resize", size);
  const FILL = [1, 5, 6, 2, 4, 3]; const band = document.querySelector(".pat-band"); let pi = Math.floor(Math.random() * FILL.length), pat = band ? +band.dataset.pat : FILL[pi];
  let mx = 0, my = 0, lx = 0, ly = 0, have = false, last = -1e9, live = false, sp = 0, dead = false;
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; mx = e.clientX; my = H - e.clientY; if (!have){ have = true; lx = mx; ly = my; } last = performance.now(); }, { passive:true });
  const frame = now => { requestAnimationFrame(frame); if (dead || document.hidden) return; const idle = now - last;
    if (idle > 5200){ if (live){ live = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); fb.forEach(f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }); if (!band){ pi = (pi + 1) % FILL.length; pat = FILL[pi]; } } return; }
    live = true; const d = Math.hypot(mx - lx, my - ly); sp += (Math.min(1, d / 60) - sp) * .2;
    gl.disable(gl.BLEND); gl.useProgram(P1.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1 - cur]); gl.viewport(0, 0, mw, mh); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx[cur]);
    gl.uniform1i(P1.U.uPrev, 0); gl.uniform2f(P1.U.uA, lx, ly); gl.uniform2f(P1.U.uB, mx, my); gl.uniform2f(P1.U.uRes, W, H); gl.uniform1f(P1.U.uR, 34 + sp * 80); gl.uniform1f(P1.U.uOn, d > .5 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 6);
    cur = 1 - cur; lx = mx; ly = my;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P2.p); gl.bindTexture(gl.TEXTURE_2D, tx[cur]); gl.uniform1i(P2.U.uMask, 0); gl.uniform2f(P2.U.uRes, W, H); gl.uniform1f(P2.U.uTime, now / 1000); gl.uniform1i(P2.U.uPat, pat); gl.drawArrays(gl.TRIANGLES, 0, 6); };
  requestAnimationFrame(frame); }

/* ---------- 6. de grote paginatitels lopen even vol met een patroon, en weer bij aanwijzen ---------- */
function titles(scope){ $$(".pj-head h1", scope).forEach(h => { if (h.dataset.wash) return; h.dataset.wash = "1";
  const probe = document.createElement("canvas").getContext("2d"); if (!("letterSpacing" in probe)) return;
  setTimeout(() => { if (h.offsetParent === null){ delete h.dataset.wash; return; }
    const cv = document.createElement("canvas"); cv.className = "pf-cv"; cv.setAttribute("aria-hidden", "true"); h.appendChild(cv);
    const FILL = [5, 1, 6, 2, 4]; let fi = Math.floor(Math.random() * FILL.length); const st = patCanvas(cv, { pat:FILL[fi] }); if (!st){ cv.remove(); return; }
    const mask = () => { const r = h.getBoundingClientRect(); if (!r.width) return false; const dpr = Math.min(devicePixelRatio || 1, 2), cs = getComputedStyle(h);
      const c = document.createElement("canvas"); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); const x = c.getContext("2d"); x.scale(dpr, dpr);
      x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.letterSpacing = "0px"; x.textBaseline = "alphabetic"; x.fillStyle = "#000";
      const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n, any = false;
      while ((n = tw.nextNode())){ const t = n.nodeValue; if (!t.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); const q = rg.getBoundingClientRect(); if (!q.width) continue;
        const m = x.measureText(t); x.fillText(t, q.left - r.left, q.top - r.top + (q.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent); any = true; }
      if (any) st.setMask(c); return any; };
    if (!mask()) { cv.remove(); return; }
    let ro = 0; addEventListener("resize", () => { clearTimeout(ro); ro = setTimeout(mask, 200); });
    let offT = 0; const on = () => { clearTimeout(offT); st.setPat(FILL[fi]); h.classList.add("wash"); }, off = () => { h.classList.remove("wash"); fi = (fi + 1) % FILL.length; };
    on(); offT = setTimeout(off, 2400);
    h.addEventListener("pointerenter", on); h.addEventListener("pointerleave", () => { offT = setTimeout(off, 500); }); }, 1500); }); }

/* ---------- 7. een patroon dat meezweeft boven de regels van een lijst ---------- */
const PATS = { sterrenstof:0, "my-memory-lane":1, kemari:5, "sticky-bandits":6, merkkit:2, fosje:3 };
function peek(){ if (!fine) return; let el = null, st = null, x = 0, y = 0, tx = 0, ty = 0, rot = 0, on = false, curA = null;
  const make = () => { el = document.createElement("div"); el.className = "peek"; el.setAttribute("aria-hidden", "true"); const cv = document.createElement("canvas"); el.appendChild(cv); document.body.appendChild(el); st = patCanvas(cv, { pat:1 }); if (!st){ el.remove(); el = null; return false; } st.vis = true; return true; };
  document.addEventListener("pointerover", e => { const a = e.target.closest && e.target.closest(".elist a, a.es-row"); if (a === curA) return; curA = a;
    if (!a){ on = false; if (el) el.classList.remove("on"); return; } if (!el && !make()) return;
    const m = /\/([a-z-]+)\/?$/.exec(a.getAttribute("href") || ""), k = m && PATS[m[1]]; const idx = [...a.closest("ol,ul,div").querySelectorAll("a")].indexOf(a);
    st.setPat(k != null ? k : [1, 5, 6, 2, 4, 3][Math.max(0, idx) % 6]); on = true; el.classList.add("on"); });
  addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; if (!on){ x = tx; y = ty; } }, { passive:true });
  addEventListener("scroll", () => { on = false; curA = null; if (el) el.classList.remove("on"); }, { passive:true });
  const f = () => { requestAnimationFrame(f); if (!el) return; const dx = tx - x; x += dx * .14; y += (ty - y) * .14; rot += (Math.max(-14, Math.min(14, dx * .25)) - rot) * .12;
    el.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`; }; requestAnimationFrame(f); }

/* ---------- 8. gordijn tussen pagina's (alleen op de echte site; in het voorbeeld wisselen pagina's zonder laden) ---------- */
function curtain(){ if (TM.SPA) return; const c = document.createElement("div"); c.className = "curtain"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c);
  try { sessionStorage.removeItem("tm-cur"); } catch (e) {}
  setTimeout(() => root.classList.remove("arrive"), 1200);
  document.addEventListener("click", e => { if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target || a.hasAttribute("download")) return;
    let u; try { u = new URL(a.href); } catch (x) { return; } if (u.origin !== location.origin || u.pathname === location.pathname) return;
    e.preventDefault(); try { sessionStorage.setItem("tm-cur", "1"); } catch (x) {} root.classList.add("leaving"); TM.snd(5); setTimeout(() => { location.href = a.href; }, 430); });
  addEventListener("pageshow", e => { if (e.persisted) root.classList.remove("leaving", "arrive"); }); }

/* ---------- 9. knoppen trekken naar de cursor; beeld buigt mee met de snelheid van scrollen ---------- */
function magnet(){ if (!fine) return; let cur = null;
  addEventListener("pointermove", e => { const b = e.target.closest && e.target.closest(".btn, .top .cta"); if (cur && cur !== b){ cur.style.transform = ""; cur = null; } if (!b) return; cur = b;
    const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; }, { passive:true }); }
function bend(){ let ly = scrollY, v = 0, s = 0, run = false;
  const f = () => { const y = scrollY; v = y - ly; ly = y; s += (Math.max(-1, Math.min(1, v / 55)) - s) * .12; root.style.setProperty("--sv", s.toFixed(4)); if (Math.abs(s) > .002 || Math.abs(v) > 0) requestAnimationFrame(f); else { run = false; root.style.setProperty("--sv", "0"); } };
  addEventListener("scroll", () => { if (!run){ run = true; ly = scrollY; requestAnimationFrame(f); } }, { passive:true }); }

function init(scope){ if (reduce) return; split(scope); bands(scope); fills(scope); titles(scope); }
TM.fx = init;
if (!reduce){ root.classList.add("fx"); init(document); pen(); ink(); peek(); curtain(); magnet(); bend(); }
