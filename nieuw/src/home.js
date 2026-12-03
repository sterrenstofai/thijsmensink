/* thijsmensink.nl: de homepage. De lijst met echte links is de pagina; WebGL is een laag eroverheen. */
(() => {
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

/* 2. WebGL alleen als het kan en mag */
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv = $("gl");
let gl = !reduce && (cv.getContext("webgl", { alpha:true, antialias:true, premultipliedAlpha:false }));
if (!gl) return;
gl.getExtension("OES_standard_derivatives");
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const live = () => root.classList.contains("home") && root.classList.contains("gl");
TM.homeOn = on => { root.classList.toggle("gl", on); root.classList.toggle("fine", on && fine); if (on) size(); else if (ixT) setIx(false); };
root.classList.add("gl"); if (fine) root.classList.add("fine");

const VS = `
attribute vec2 a;
uniform vec2 uRes, uC, uS; uniform float uVel, uAxis, uD;
varying vec2 vUv;
void main(){
  vUv = a;
  vec2 p = (a - .5) * uS;
  float bow = sin(a.x * 3.14159) * (1. - uAxis) + sin(a.y * 3.14159) * uAxis;
  float k = uVel * 110.;
  p += mix(vec2(0., bow * k), vec2(bow * k, 0.), uAxis);
  float edge = (a.y - .5) * (1. - uAxis) + (a.x - .5) * uAxis;
  p *= 1. + edge * uVel * .22;                       /* rekt mee in de richting van de beweging */
  float tilt = uD * .055;
  p += mix(vec2((a.y - .5) * uS.y * tilt, 0.), vec2(0., (a.x - .5) * uS.x * tilt), uAxis);
  p += uC;
  gl_Position = vec4(p / uRes * 2. - 1., 0., 1.);
  gl_Position.y *= -1.;
}`;
const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform int uPat; uniform float uSoon;
uniform sampler2D uT; uniform vec2 uS, uM; uniform vec3 uPaper;
uniform float uIA, uVel, uAxis, uFocus, uHover, uReveal, uTime, uPx;
varying vec2 vUv;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
/* de patronen: een idee per case, zie concept/patronen.html */
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
#ifdef GL_OES_standard_derivatives
float aa(float d){float e=max(fwidth(d)*.75,1e-4);return smoothstep(e,-e,d);}
#else
float aa(float d){return smoothstep(.003,-.003,d);}
#endif
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 hx(float r,float g,float b){return vec3(r,g,b)/255.;}
float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}

/* 1 ster die van vorm wisselt, met echo's */
vec3 sterrenstof(vec2 p,float t){
  vec3 red=hx(255.,38.,28.),blk=vec3(0.);
  float beat=floor(t*.5),fr=ease(fract(t*.5)*1.6);
  float p0=mix(.62,2.6,h21(vec2(beat,1.))),p1=mix(.62,2.6,h21(vec2(beat+1.,1.)));
  float pw=mix(p0,p1,fr);
  vec2 q=rot(t*.35+1.5708*.5*(beat+fr))*p;q=abs(q)+1e-4;
  float d=pow(pow(q.x,pw)+pow(q.y,pw),1./pw);
  float core=.17+.02*sin(t*2.);
  vec3 col=blk;
  float e=(d-core)*9.-t*1.3;float k=floor(e);
  float line=aa(abs(fract(e)-.5)-.5+.11);
  col=mix(col,red,line*step(core,d)*step(d,core+.335));
  col=mix(col,red,aa(d-core));
  return col;}

/* 2 lanen: glanzende linten */
vec3 lane(vec2 p,float t){
  vec3 navy=hx(18.,24.,72.),org=hx(255.,92.,30.),peach=hx(255.,196.,160.),wht=hx(255.,244.,232.);
  vec2 q=rot(-.5)*p;
  float f=q.x*3.2+sin(q.y*2.6+t*.8)*.85+sin(q.y*5.3-t*.55)*.22+t*.12;
  float s=fract(f);
  vec3 col=s<.45?mix(navy,org,smoothstep(0.,.45,s)):s<.8?mix(org,peach,smoothstep(.45,.8,s)):mix(peach,wht,smoothstep(.8,1.,s));
  col*=.86+.14*smoothstep(0.,.12,s);
  return col;}

/* 3 bouwdoos: tegels die op de tel klikken */
vec3 mkc(float i){i=mod(i,5.);return i<1.?hx(255.,60.,36.):i<2.?hx(36.,70.,255.):i<3.?hx(255.,205.,30.):i<4.?hx(0.,190.,125.):hx(255.,140.,200.);}
vec3 merkkit(vec2 p,float t){
  vec2 g=(p+vec2(.5,.625))*3.;vec2 id=floor(g);vec2 u=fract(g)-.5;
  float bt=t*.9,k=floor(bt),fr=ease(fract(bt)*2.2);
  float a0=floor(h21(id+k*.37)*4.),a1=floor(h21(id+(k+1.)*.37)*4.);
  u=rot(mix(a0,a1,fr)*1.5708)*u;
  float ci=floor(h21(id+3.1)*5.);float kind=h21(id+9.2);
  vec3 a=mkc(ci),b=kind<.5?vec3(0.):hx(244.,244.,244.);
  float d=length(u+.5);
  vec3 col=mix(b,a,aa(d-1.));
  col=mix(col,b,aa(d-.5)*step(.75,h21(id+1.7)));
  return col;}

/* 4 nieuwsgierig: twee ogen */
vec3 fosje(vec2 p,float t){
  vec3 org=hx(255.,90.,24.),wht=hx(255.,246.,236.),blk=vec3(.03);
  float bt=t*.75,k=floor(bt),fr=ease(fract(bt)*2.5);
  vec2 l0=(vec2(h21(vec2(k,2.)),h21(vec2(k,5.)))-.5),l1=(vec2(h21(vec2(k+1.,2.)),h21(vec2(k+1.,5.)))-.5);
  vec2 look=mix(l0,l1,fr)*.16;
  float bl=fract(t*.27);float lid=1.-smoothstep(0.,.04,bl)*(1.-smoothstep(.04,.1,bl));
  vec3 col=org;
  for(int i=0;i<2;i++){
    vec2 c=vec2(i==0?-.2:.2,-.02);vec2 q=p-c;
    float eye=length(vec2(q.x,q.y/max(lid,.04)))-.165;
    float pu=length(q-look)-.085;
    col=mix(col,wht,aa(eye));
    col=mix(col,blk,aa(max(pu,eye)));
    col=mix(col,wht,aa(max(length(q-look-vec2(.03,.03))-.022,eye)));
  }
  /* oren */
  for(int i=0;i<2;i++){
    vec2 q=p-vec2(i==0?-.2:.2,.36+.012*sin(t*3.+float(i)));q.x=abs(q.x);
    float tri=max(q.x*1.9+q.y-.2,-q.y-.02);
    col=mix(col,blk,aa(tri));
  }
  return col;}

/* 5 regels die zich schrijven */
vec3 boek(vec2 p,float t){
  vec3 yel=hx(255.,214.,0.),blk=vec3(.02);
  float N=9.;float y=(p.y+.5)*N;float row=floor(y);float fy=fract(y);
  float inb=step(0.,y)*step(y,N);
  float cyc=t*.38;float k=floor(cyc);float ph=fract(cyc);
  float ri=N-1.-row;
  float len=mix(.3,1.,h21(vec2(row,k)));
  float grow=ease((ph*1.9-ri*.085)*3.);
  float wipe=ease((ph-.86)*8.);
  float x=(p.x+.38)/.76;
  float bar=step(0.,x)*step(x,len*grow)*step(wipe,x/len+.0001-.0001)*step(.2,fy)*step(fy,.8);
  bar*=1.-step(1.,wipe);
  return mix(yel,blk,bar*inb);}

/* 6 de bal in een vloeibare draai */
vec3 kemari(vec2 p,float t){
  float r=length(p),a=atan(p.y,p.x);
  float tw=a*2.+7.*sqrt(r)*(1.+.25*sin(t*.6))-t*1.5;
  float v=sin(tw)+.35*sin(tw*2.+t+r*9.);
  float s=.5+.5*v/1.35;
  vec3 pk=hx(255.,30.,150.),pu=hx(110.,40.,255.),cy=hx(0.,235.,225.),dk=hx(12.,0.,40.);
  vec3 col=s<.3?mix(dk,pu,s/.3):s<.6?mix(pu,pk,(s-.3)/.3):s<.85?mix(pk,cy,(s-.6)/.25):mix(cy,vec3(1.),(s-.85)/.15);
  col*=smoothstep(0.,.16,r)*.35+.65;
  float b=r-.11-.008*sin(t*3.);
  vec3 ball=mix(vec3(1.),hx(200.,190.,255.),smoothstep(-.11,0.,-p.y*.6+p.x*.3-.02));
  col=mix(col,ball,aa(b));
  return col;}

/* 7 strepen met een bult */
vec3 sticky(vec2 p,float t){
  vec3 red=hx(255.,45.,85.),navy=hx(16.,18.,70.);
  vec2 c=vec2(.22*sin(t*.7),.3*sin(t*.9+1.));
  vec2 q=p-c;float d=dot(q,q);
  vec2 w=p+q*(-.75*exp(-d*9.));
  w=rot(.5)*w;
  float f=w.y*8.+.5*sin(w.x*5.+t*1.2)-t*.5;
  float st=aa(abs(fract(f)-.5)-.25);
  return mix(navy,red,st);}

/* 8 LunOS: een brein van punten */
vec3 lunos(vec2 p,float t){
  vec3 bg=hx(13.,13.,13.),wht=hx(244.,240.,230.);
  float R=.44,r=length(p);vec3 col=bg;
  if(r<R){float z=sqrt(R*R-r*r);float lon=atan(p.x,z)+t*.35,lat=asin(clamp(p.y/R,-1.,1.));
    for(int k=0;k<2;k++){
      vec2 g=vec2(lon*(k==0?9.:15.)+float(k)*3.7,lat*(k==0?13.:21.));vec2 id=floor(g),u=fract(g)-.5;
      vec2 off=(vec2(h21(id),h21(id+3.3))-.5)*.6;float sz=(.09+.17*h21(id+7.1))*step(.22,h21(id+11.7));
      float tw=.45+.55*sin(t*2.2+h21(id)*40.);
      col=mix(col,wht,aa(length(u-off)-sz)*(.45+.55*z/R)*tw);}
    col+=wht*.05*smoothstep(R,0.,r);}
  return col;}

/* 9 Tijdmachine: de klok rond */
vec3 tijd(vec2 p,float t){
  vec3 bg=hx(244.,244.,242.),ink=hx(14.,14.,14.);
  vec3 blue=hx(63.,123.,255.),lt=hx(170.,214.,255.),pu=hx(58.,42.,156.),org=hx(255.,138.,42.);
  float ha=t*.6;vec3 col=bg;
  for(int i=0;i<12;i++){
    float a=float(i)/12.*6.2832;vec2 c=.37*vec2(sin(a),cos(a));
    float k=pow(max(0.,cos(a-ha)),10.);
    vec2 q=rot(.22+k*.5)*(p-c);
    vec3 ci=mix(blue,lt,.5+.5*sin(a*2.+1.));ci=mix(ci,pu,pow(max(0.,cos(a)),2.));ci=mix(ci,org,pow(max(0.,cos(a-4.9)),5.));
    col=mix(col,ci,aa(box(q,vec2(.078+.03*k),.03)));}
  vec2 d=vec2(sin(ha),cos(ha));float h=clamp(dot(p,d),0.,.24);
  col=mix(col,ink,aa(length(p-d*h)-.008));
  col=mix(col,ink,aa(box(p,vec2(.1),.035)));
  col=mix(col,bg,aa(box(p,vec2(.092),.03)));
  col=mix(col,ink,aa(length(p)-.014));
  return col;}
vec3 pat(vec2 p,float t){
  if(uPat==7)return lunos(p,t);if(uPat==8)return tijd(p,t);
  if(uPat==0)return sterrenstof(p,t);if(uPat==1)return lane(p,t);if(uPat==2)return merkkit(p,t);
  if(uPat==3)return fosje(p,t);if(uPat==4)return boek(vec2(p.x/max(uS.x/uS.y,1.)*.8,p.y*.84),t);if(uPat==5)return kemari(p,t);return sticky(p,t);}
void main(){
  vec2 uv = vUv;
  /* de pen: het beeld bolt op onder de cursor */
  vec2 d = uv - uM; d.x *= uS.x / uS.y;
  float h = smoothstep(.42, 0., length(d)) * uHover;
  uv -= (uv - uM) * h * .16;
  uv += vec2(sin(uv.y * 26. + uTime * 2.2), cos(uv.x * 22. + uTime * 1.9)) * .0022 * h;
  uv = (uv - .5) * (1. - .05 * uFocus) / (1. + .0) + .5;
  if (uPx > 0.){ vec2 n = vec2(uPx, max(1., floor(uPx * uS.y / uS.x + .5))); uv = (floor(uv * n) + .5) / n; }
  /* cover */
  float pa = uS.x / uS.y; vec2 s = pa > uIA ? vec2(1., uIA / pa) : vec2(pa / uIA, 1.);
  vec2 t = (uv - .5) * s + .5;
  vec2 pp = (uv - .5) * vec2(uS.x / uS.y, -1.) * 1.25;
  pp += mix(vec2(0., 1.), vec2(1., 0.), uAxis) * uVel * .12;        /* het patroon schuift mee met de beweging */
  vec3 c = pat(pp, uTime);
  if (uSoon > .5){                                                  /* een band met SOON dwars door het beeld */
    vec2 q = rot(.2) * pp; float m = aa(abs(q.y) - .1);
    float ink = texture2D(uT, vec2(fract(q.x * 1.25 + uTime * .08), clamp(.5 - q.y / .2, 0., 1.))).a;
    c = mix(c, mix(vec3(1., .84, 0.), vec3(.04), ink), m);
  }
  float g = dot(c, vec3(.299, .587, .114));
  c = mix(mix(vec3(g), uPaper, .5), c, uFocus);
  float r = box((vUv - .5) * uS, uS * .5, 12.);
  float al = 1. - smoothstep(-1., 1., r);
  al *= step(1. - vUv.y, uReveal);
  gl_FragColor = vec4(c, al);
}`;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
let pr;
try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr); }
catch (e) { root.classList.remove("gl", "fine"); TM.homeOn = null; console.warn(e); return; }
gl.useProgram(pr);
const U = {}; ["uRes","uC","uS","uVel","uAxis","uD","uT","uM","uPaper","uIA","uFocus","uHover","uReveal","uTime","uPx","uPat","uSoon"].forEach(n => U[n] = gl.getUniformLocation(pr, n));
/* vlak met 20 x 20 vakjes, zodat het kan buigen */
const G = 20, vs = [];
for (let y = 0; y < G; y++) for (let x = 0; x < G; x++){ const x0 = x / G, x1 = (x + 1) / G, y0 = y / G, y1 = (y + 1) / G; vs.push(x0,y0, x1,y0, x0,y1, x1,y0, x1,y1, x0,y1); }
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vs), gl.STATIC_DRAW);
const la = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

const mkTex = el => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
const items = WORK.map(w => ({ w, tex:null, ia:1.6, want:false, sharp:0 }));
function card(it){ /* geen beeld: de naam groot in het vak */
  const c = document.createElement("canvas"); c.width = 1200; c.height = 750; const x = c.getContext("2d"), p = TM.PALS[TM.pal];
  x.fillStyle = p.line; x.fillRect(0, 0, 1200, 750); x.fillStyle = p.head;
  x.font = '500 150px "Neue Montreal", system-ui, sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; try { x.letterSpacing = "-7px"; } catch (e) {}
  x.fillText(it.w.n, 600, 375); if (it.tex) gl.deleteTexture(it.tex); it.tex = mkTex(c); it.ia = 1.6; it.pal = TM.pal; }
function load(it){ if (it.want) return; it.want = true; it.tex = true; return;
  if (!it.w.img){ (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => card(it)); return; }
  const im = new Image(); im.decoding = "async"; im.onload = () => { it.tex = mkTex(im); it.ia = im.naturalWidth / im.naturalHeight; it.sharp = 0; }; im.src = innerWidth <= 860 ? src(it.w).replace("img/home/", "img/home/m/") : src(it.w); }

/* het woord SOON als textuur, voor wat nog komt */
let soonTex = null;
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#000"; x.font = '700 168px "Neue Montreal", "Helvetica Neue", Arial, sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; try { x.letterSpacing = "-4px"; } catch (e) {}
  x.fillText("SOON", 256, 136); x.fillText("SOON", 768, 136); x.beginPath(); x.arc(0, 128, 16, 0, 7); x.arc(512, 128, 16, 0, 7); x.arc(1024, 128, 16, 0, 7); x.fill();
  soonTex = mkTex(c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); });

/* toestand */
let W = 0, H = 0, dpr = 1, horiz = false, pw = 0, ph = 0, step = 0, cx = 0, cy = 0, ix = 0, ixT = 0, cells = [];
let pos = 0, target = 0, vel = 0, lastIn = 0, cur = -1, hover = 0, hoverT = 0, mx = .5, my = .5, t0 = performance.now(), reveal = 0;
function size(){ dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; horiz = W <= 860;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
  if (horiz){ const top = 74 + W * .132 * 2.9, bot = H - 216, bh = Math.max(120, bot - top); cx = W / 2; cy = top + bh / 2; pw = W * .8; ph = Math.min(bh * .94, pw * 1.02); step = pw + 12; }
  else { const bw = W * .58; cx = W * .71; cy = H / 2; pw = Math.min(bw * .8, H * .6 * 1.6); ph = pw / 1.6; step = ph + 26; }
  /* index: alle werk in een raster */
  const cols = horiz ? 3 : 5, rows = Math.ceil(N / cols), padX = horiz ? 18 : Math.max(18, Math.min(40, W * .028)), top = horiz ? 78 : 104, bot = horiz ? 64 : 76, gap = horiz ? 10 : 18, lab = 30, ar = horiz ? 1.2 : 1.6;
  let tw = (W - 2 * padX - gap * (cols - 1)) / cols, th = tw / ar; const avail = H - top - bot;
  if (rows * (th + lab + gap) - gap > avail){ th = (avail + gap) / rows - lab - gap; tw = th * ar; }
  const gw = cols * tw + (cols - 1) * gap, x0 = (W - gw) / 2, y0 = top + (avail - (rows * (th + lab + gap) - gap)) / 2;
  cells = WORK.map((w, i) => ({ x:x0 + (i % cols) * (tw + gap) + tw / 2, y:y0 + Math.floor(i / cols) * (th + lab + gap) + th / 2, w:tw, h:th }));
  ixBtns.forEach((b, i) => { const c = cells[i]; b.style.cssText = `left:${c.x - c.w / 2}px;top:${c.y - c.h / 2}px;width:${c.w}px;height:${c.h + lab}px`; }); }
/* index: echte knoppen boven op de tegels */
const ixEl = $("ix"); ixEl.innerHTML = WORK.map((w, i) => `<button type="button" data-i="${i}" tabindex="-1"><span>${esc(w.n)}</span></button>`).join("");
const ixBtns = [...ixEl.children], ixB = $("ixb");
function setIx(on, to){ ixT = on ? 1 : 0; root.classList.toggle("ixon", on); ixB.innerHTML = on ? "sluit <b>×</b>" : "<b>index</b>"; ixB.setAttribute("aria-pressed", on);
  ixBtns.forEach(b => b.tabIndex = on ? 0 : -1); hoverT = 0; curEl.classList.remove("on", "big");
  if (to != null){ target = Math.round(target) + wrap(to - mod(Math.round(target))); pos = target; } if (on) ixBtns[mod(Math.round(pos))].focus({ preventScroll:true }); else ixB.focus({ preventScroll:true }); }
ixB.addEventListener("click", () => setIx(!ixT));
ixEl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) setIx(false, +b.dataset.i); });
addEventListener("resize", () => { if (live()) size(); }); size();
const wrap = d => ((d % N) + N * 1.5) % N - N / 2, mod = i => ((i % N) + N) % N;

/* tekst links wisselt mee */
const info = $("info"); let swapT = 0;
function show(i){ cur = i; const w = WORK[i]; info.classList.add("out"); clearTimeout(swapT);
  swapT = setTimeout(() => { $("i-idx").textContent = String(i + 1).padStart(2, "0") + " / " + N; $("i-lbl").textContent = "· " + w.l; $("i-name").textContent = w.n; $("i-sub").textContent = w.s;
    const go = $("i-go"); if (w.url){ go.href = w.url; if (w.url[0] === "/"){ go.removeAttribute("target"); go.removeAttribute("rel"); } else { go.target = "_blank"; go.rel = "noopener"; } go.hidden = false; go.setAttribute("aria-label", "Bekijk " + w.n); } else go.hidden = true; info.classList.remove("out"); }, 130); }

/* bediening: wiel, slepen, toetsen, focus */
const nudge = () => { lastIn = performance.now(); };
addEventListener("wheel", e => { if (!live()) return; if (ixT){ e.preventDefault(); return; } const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; target += Math.max(-1.2, Math.min(1.2, d * .0028)); nudge(); e.preventDefault(); }, { passive:false });
let drag = null;
cv.addEventListener("pointerdown", e => { drag = { x:e.clientX, y:e.clientY, t:target, moved:0, v:0, lt:performance.now(), lp:horiz ? e.clientX : e.clientY }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
  mx = (px - (cx - pw / 2)) / pw; my = (py - (cy - ph / 2)) / ph; hoverT = (mx > 0 && mx < 1 && my > 0 && my < 1 && !drag) ? 1 : 0;
  curEl.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; curEl.classList.add("on"); curEl.classList.toggle("big", hoverT === 1 && !!WORK[mod(Math.round(pos))].url);
  if (!drag) return; const p = horiz ? e.clientX : e.clientY, d = p - (horiz ? drag.x : drag.y); drag.moved = Math.max(drag.moved, Math.abs(d));
  const now = performance.now(); drag.v = (p - drag.lp) / Math.max(1, now - drag.lt); drag.lp = p; drag.lt = now; target = drag.t - d / step; nudge(); });
const up = e => { if (!drag) return; const d = drag; drag = null;
  if (d.moved < 6){ const r = cv.getBoundingClientRect(), p = (horiz ? e.clientX - r.left - cx : e.clientY - r.top - cy) / step, k = Math.round(p);
    if (k === 0){ const w = WORK[mod(Math.round(pos))]; if (w.url && Math.abs((horiz ? e.clientY - r.top - cy : e.clientX - r.left - cx)) < (horiz ? ph : pw) / 2) $("i-go").click(); }
    else target = Math.round(target) + k; }
  else target = Math.round(target - d.v * 220 / step * 1.0); lastIn = 0; };
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
cv.addEventListener("pointerleave", () => { hoverT = 0; curEl.classList.remove("on", "big"); });
const curEl = $("cur");
addEventListener("keydown", e => { if (!live()) return; if (e.key === "Escape"){ if (ixT) setIx(false); return; }
  if (ixT || (e.target.closest && e.target.closest("nav"))) return;
  if (e.key === "ArrowDown" || e.key === "ArrowRight"){ target = Math.round(target) + 1; e.preventDefault(); }
  if (e.key === "ArrowUp" || e.key === "ArrowLeft"){ target = Math.round(target) - 1; e.preventDefault(); } });
$("werk").addEventListener("focusin", e => { const el = e.target.closest("[data-i]"); if (!el || ixT) return; const i = +el.dataset.i; target = Math.round(target) + wrap(i - mod(Math.round(target))); });

const hex = n => { const v = getComputedStyle(root).getPropertyValue(n).trim().replace("#", ""); return [0, 2, 4].map(k => parseInt(v.substr(k, 2), 16) / 255); };
function frame(now){
  requestAnimationFrame(frame); if (!live() || document.hidden) return;
  if (!drag && now - lastIn > 160) target += (Math.round(target) - target) * .12;
  const d = target - pos; pos += d * .1; vel += (Math.max(-1, Math.min(1, d * .9)) - vel) * .18;
  hover += (hoverT - hover) * .1; reveal += (1 - reveal) * .045;
  const c = mod(Math.round(pos)); if (c !== cur) show(c);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uAxis, horiz ? 1 : 0); gl.uniform1f(U.uTime, (now - t0) / 1000);
  gl.uniform3fv(U.uPaper, hex("--paper")); gl.uniform2f(U.uM, mx, my); gl.uniform1f(U.uReveal, reveal);
  ix += (ixT - ix) * .075; if (Math.abs(ixT - ix) < .001) ix = ixT;
  const span = (horiz ? W : H) / step / 2 + 1;
  for (let i = 0; i < N; i++){ const it = items[i], dd = wrap(i - pos); if (ix === 0 && Math.abs(dd) > span + 1) continue; load(it);
    
    let m = Math.max(0, Math.min(1, ix * 1.6 - (i / N) * .6)); m = m * m * (3 - 2 * m);
    const f = Math.max(0, 1 - Math.abs(dd)), sc = .86 + .14 * f, g = cells[i], fo = f * f * (3 - 2 * f);
    const x = cx + (horiz ? dd * step : 0), y = cy + (horiz ? 0 : dd * step);
    it.sharp += ((Math.abs(dd) < .5 || ixT ? 1 : 0) - it.sharp) * .07;
    const s = it.sharp; gl.uniform1f(U.uPx, s > .96 ? 0 : s > .75 ? 96 : s > .5 ? 44 : s > .25 ? 20 : 10);
    gl.uniform2f(U.uC, x + (g.x - x) * m, y + (g.y - y) * m); gl.uniform2f(U.uS, pw * sc + (g.w - pw * sc) * m, ph * sc + (g.h - ph * sc) * m);
    gl.uniform1f(U.uVel, vel * (1 - m) + Math.sin(m * 3.14159) * .35 * (i % 2 ? 1 : -1));
    gl.uniform1f(U.uD, dd * (1 - m)); gl.uniform1f(U.uIA, it.ia); gl.uniform1f(U.uFocus, fo + (1 - fo) * m); gl.uniform1f(U.uHover, ix ? 0 : hover * (Math.abs(dd) < .5 ? 1 : 0));
    gl.uniform1i(U.uPat, it.w.p); gl.uniform1f(U.uSoon, it.w.soon && soonTex ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, G * G * 6); }
}
requestAnimationFrame(frame);
window.__proto = { setIx, get pos(){ return pos; }, set target(v){ target = v; }, get target(){ return target; } };
})();
