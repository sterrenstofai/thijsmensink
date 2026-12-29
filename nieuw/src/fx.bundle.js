(()=>{var O=`
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
/* de patronen: een idee per case, zie concept/patronen.html */
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
#ifdef HAS_DERIV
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
/* 10 Redder: een frame van lichte lijnen dat blijft drijven */
float sg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec2 rn(float i,float r,float t){
  float k=floor(t*.4),f=ease(fract(t*.4)*1.8);
  float a=h21(vec2(i,r*7.+k)),b=h21(vec2(i,r*7.+k+1.));
  return vec2((i+r*.5)*.3,(r>.5?.15:-.03)+(mix(a,b,f)-.5)*(r>.5?.17:.05));}
float truss(vec2 p,float t){
  float i0=floor(p.x/.3),d=1.;
  for(int j=0;j<3;j++){float i=i0+float(j)-1.;
    vec2 a=rn(i,0.,t),b=rn(i,1.,t),c=rn(i+1.,0.,t),e=rn(i+1.,1.,t);
    d=min(d,min(min(sg(p,a,b),sg(p,b,c)),min(sg(p,a,c),sg(p,b,e))));}
  return d;}
vec3 redder(vec2 p,float t){
  vec3 bg=hx(9.,9.,10.),org=hx(255.,106.,0.);
  p.x+=t*.03;
  float wl=-.17+.012*sin(p.x*7.+t*1.1)+.007*sin(p.x*17.-t*1.7);
  vec2 q=vec2(p.x,p.y-.014*sin(t*.9+p.x*1.5));
  vec3 col=bg;
  if(p.y>wl){float d=truss(q,t);col+=org*(aa(d-.0034)+.16*exp(-d*38.));}
  else{float dep=wl-p.y;vec2 m=vec2(q.x+.018*sin(p.y*70.+t*2.2),-.34-q.y);float d=truss(m,t);
    col+=org*(.4*aa(d-.004)+.1*exp(-d*30.))*exp(-dep*5.);
    col+=org*.13*aa(abs(fract(dep*26.-t*.25)-.5)-.035)*exp(-dep*3.);}
  col+=org*.55*aa(abs(p.y-wl)-.0016);
  return col;}
vec3 pat(int k,vec2 p,float t,float asp){
  if(k==9)return redder(p,t);
  if(k==7)return lunos(p,t);if(k==8)return tijd(p,t);
  if(k==0)return sterrenstof(p,t);if(k==1)return lane(p,t);if(k==2)return merkkit(p,t);
  if(k==3)return fosje(p,t);if(k==4)return boek(vec2(p.x/max(asp,1.)*.8,p.y*.84),t);if(k==5)return kemari(p,t);return sticky(p,t);}
`;var U=window.TM||(window.TM={}),S=document.documentElement,z=matchMedia("(prefers-reduced-motion:reduce)").matches,B=matchMedia("(hover:hover) and (pointer:fine)").matches,C=(a,e)=>[...(e||document).querySelectorAll(a)],_=null,P=!1;try{P=localStorage.getItem("tm-snd")==="1"}catch{}var V=[0,2,4,7,9,12,14,16,19],L=(a,e,t,o,c,n)=>{let i=_.currentTime+(n||0),l=_.createOscillator(),r=_.createGain();l.type=c,l.frequency.setValueAtTime(a,i),e!==a&&l.frequency.exponentialRampToValueAtTime(e,i+t),r.gain.setValueAtTime(0,i),r.gain.linearRampToValueAtTime(o,i+.008),r.gain.exponentialRampToValueAtTime(1e-4,i+t),l.connect(r),r.connect(_.destination),l.start(i),l.stop(i+t+.02)};U.snd=(a,e)=>{if(P)try{_=_||new(window.AudioContext||window.webkitAudioContext),_.state==="suspended"&&_.resume();let t=330*Math.pow(2,V[(e||0)%9]/12);a===1?L(t,t,.16,.05,"triangle"):a===2?(L(165,660,.7,.05,"sine"),L(330,1320,.7,.02,"sine",.05)):a===3?(L(392,392,.14,.04,"triangle"),L(587,587,.2,.04,"triangle",.08)):a===4?(L(587,587,.14,.04,"triangle"),L(392,392,.2,.04,"triangle",.08)):L(880,880,.05,.02,"sine")}catch{}};var j=()=>C("[data-snd]").forEach(a=>{a.innerHTML="geluid \xB7 <b>"+(P?"aan":"uit")+"</b>",a.setAttribute("aria-pressed",P)});document.addEventListener("click",a=>{if(a.target.closest("[data-snd]")){P=!P;try{localStorage.setItem("tm-snd",P?"1":"0")}catch{}j(),U.snd(3)}});j();var W="attribute vec2 a;varying vec2 vUv;void main(){vUv=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}",Y=a=>(a?`#extension GL_OES_standard_derivatives : enable
#define HAS_DERIV
`:"")+`precision highp float;
uniform vec2 uS, uMo; uniform float uTime, uPx, uMask, uHover; uniform int uPat; uniform sampler2D uT;
varying vec2 vUv;
${O}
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
}`;function q(a,e){let t=a.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!t)return null;let o=!!t.getExtension("OES_standard_derivatives"),c=(s,f)=>{let d=t.createShader(s);if(t.shaderSource(d,f),t.compileShader(d),!t.getShaderParameter(d,t.COMPILE_STATUS))throw t.getShaderInfoLog(d);return d},n;try{if(n=t.createProgram(),t.attachShader(n,c(t.VERTEX_SHADER,W)),t.attachShader(n,c(t.FRAGMENT_SHADER,Y(o))),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw t.getProgramInfoLog(n)}catch(s){return console.warn(s),null}t.useProgram(n);let i={};["uS","uMo","uTime","uPx","uMask","uHover","uPat","uT"].forEach(s=>i[s]=t.getUniformLocation(n,s)),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,0,1,1,0,1]),t.STATIC_DRAW);let l=t.getAttribLocation(n,"a");t.enableVertexAttribArray(l),t.vertexAttribPointer(l,2,t.FLOAT,!1,0,0);let r={pat:e.pat||0,t0:performance.now()/1e3-(e.t||0),born:performance.now(),vis:!1,hover:0,hoverT:0,mx:.5,my:.5,mask:!1,w:0,h:0},p=null;r.setMask=s=>{p||(p=t.createTexture()),t.bindTexture(t.TEXTURE_2D,p),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),r.mask=!0},r.setPat=s=>{r.pat=s,r.born=performance.now()};let g=()=>{let s=a.getBoundingClientRect(),f=Math.min(devicePixelRatio||1,2),d=Math.max(1,Math.round(s.width*f)),x=Math.max(1,Math.round(s.height*f));(d!==r.w||x!==r.h)&&(r.w=a.width=d,r.h=a.height=x,t.viewport(0,0,d,x))};"IntersectionObserver"in window?new IntersectionObserver(s=>s.forEach(f=>{r.vis=f.isIntersecting})).observe(a):r.vis=!0,B&&e.hover&&(a.addEventListener("pointermove",s=>{let f=a.getBoundingClientRect();r.mx=(s.clientX-f.left)/f.width,r.my=(s.clientY-f.top)/f.height,r.hoverT=1}),a.addEventListener("pointerleave",()=>{r.hoverT=0})),a.addEventListener("webglcontextlost",s=>{s.preventDefault(),r.dead=!0});let u=s=>{if(requestAnimationFrame(u),r.dead||!r.vis||document.hidden||a.offsetParent===null&&getComputedStyle(a).position!=="fixed")return;g(),r.hover+=(r.hoverT-r.hover)*.1;let f=s-r.born;t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.uniform2f(i.uS,r.w,r.h),t.uniform2f(i.uMo,r.mx,r.my),t.uniform1f(i.uTime,s/1e3-r.t0),t.uniform1f(i.uHover,r.hover),t.uniform1f(i.uPx,e.sharp||f>900?0:f>650?60:f>420?30:f>200?14:7),t.uniform1i(i.uPat,r.pat),t.uniform1f(i.uMask,r.mask?1:0),t.uniform1i(i.uT,0),t.drawArrays(t.TRIANGLES,0,6)};return requestAnimationFrame(u),r}function K(a){C(".pat-band",a).forEach(e=>{let t=+e.dataset.pat;if(!e._st&&!e.dataset.on){e.dataset.on="1";let r=document.createElement("canvas");r.setAttribute("aria-hidden","true"),e.appendChild(r);let p=q(r,{pat:t,hover:!0,t:Math.random()*40});if(!p){r.remove();return}e._st=p,e._cv=r,e.classList.add("live")}let o=e._st,c=e._cv;if(!o)return;let n=null;try{n=JSON.parse(sessionStorage.getItem("tm-open")||"null")}catch{}if(!n||n.p!==t||Date.now()-n.at>4e3||e.offsetParent===null)return;try{sessionStorage.removeItem("tm-open")}catch{}o.t0=performance.now()/1e3-(n.t+(Date.now()-n.at)/1e3),o.born=-1e6,o.vis=!0;let i=e.getBoundingClientRect(),l="cubic-bezier(.7,0,.15,1)";c.style.cssText="position:fixed;z-index:30;left:0;top:0;width:100vw;height:100vh;border-radius:0",c.getBoundingClientRect(),setTimeout(()=>{c.style.transition=`left .95s ${l},top .95s ${l},width .95s ${l},height .95s ${l},border-radius .95s`,c.style.left=i.left+"px",c.style.top=i.top+"px",c.style.width=i.width+"px",c.style.height=i.height+"px",c.style.borderRadius="12px",setTimeout(()=>{c.style.cssText=""},1e3)},180)})}function J(a){C("[data-patfill]",a).forEach(e=>{if(e.dataset.on||(e.dataset.on="1",!("letterSpacing"in document.createElement("canvas").getContext("2d"))))return;let o=document.createElement("canvas");o.setAttribute("aria-hidden","true"),o.className="pf-cv",e.appendChild(o);let c=[1,5,2,6,3,4],n=Math.floor(Math.random()*c.length),i=c[n],l=q(o,{pat:i});if(!l){o.remove();return}let r=()=>{let s=e.getBoundingClientRect();if(!s.width)return!1;let f=Math.min(devicePixelRatio||1,2),d=getComputedStyle(e),x=document.createElement("canvas");x.width=Math.round(s.width*f),x.height=Math.round(s.height*f);let v=x.getContext("2d");v.scale(f,f),v.font=`${d.fontWeight} ${d.fontSize} ${d.fontFamily}`,v.letterSpacing=d.letterSpacing,v.textBaseline="alphabetic",v.fillStyle="#000";let M=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),b,A=!1;for(;b=M.nextNode();){let E=b.nodeValue;if(!E.trim())continue;let R=document.createRange();R.selectNodeContents(b);let T=R.getClientRects();if(T.length!==1)return!1;let y=v.measureText(E),F=T[0];v.fillText(E,F.left-s.left,F.top-s.top+(F.height-(y.fontBoundingBoxAscent+y.fontBoundingBoxDescent))/2+y.fontBoundingBoxAscent),A=!0}return A?(l.setMask(x),!0):!1},p=()=>{r()?e.classList.add("pf-on"):e.classList.remove("pf-on")};(document.fonts?document.fonts.ready:Promise.resolve()).then(p);let g=0;addEventListener("resize",()=>{clearTimeout(g),g=setTimeout(p,150)}),"ResizeObserver"in window&&new ResizeObserver(()=>{clearTimeout(g),g=setTimeout(p,150)}).observe(e);let u=()=>{n=(n+1)%c.length,i=c[n],l.setPat(i)};setInterval(()=>{l.vis&&!document.hidden&&u()},4200),e.addEventListener("click",()=>{u(),U.snd(1,i)})})}function Q(a){C(".page-head h1>span, .pj-head h1>span",a).forEach(e=>{let t=e.parentElement;if(t.classList.contains("split")||e.children.length)return;let o=e.textContent,c=0;t.setAttribute("aria-label",o),t.classList.add("split"),e.setAttribute("aria-hidden","true"),e.innerHTML=o.split(/(\s+)/).map(n=>/^\s+$/.test(n)?" ":`<span class="w">${[...n].map(i=>`<span class="c" style="--i:${c++}">${i.replace(/[&<>]/g,l=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[l])}</span>`).join("")}</span>`).join("")})}function Z(){if(!B)return;let a=document.createElement("div");a.className="pen",a.setAttribute("aria-hidden","true"),document.body.appendChild(a);let e=-100,t=-100,o=-100,c=-100,n=!1;addEventListener("pointermove",l=>{if(l.pointerType!=="mouse")return;o=l.clientX,c=l.clientY,n||(n=!0,e=o,t=c,a.classList.add("on"));let r=l.target.closest&&l.target.closest("a,button,summary,[role=button],input,select,textarea,label");a.classList.toggle("over",!!r)},{passive:!0}),document.addEventListener("pointerleave",()=>{n=!1,a.classList.remove("on")}),addEventListener("pointerdown",()=>a.classList.add("down")),addEventListener("pointerup",()=>a.classList.remove("down"));let i=()=>{if(requestAnimationFrame(i),!n||S.classList.contains("gl")&&S.classList.contains("home")){a.style.opacity=0;return}a.style.opacity="",e+=(o-e)*.22,t+=(c-t)*.22,a.style.transform=`translate(${e}px,${t}px)`};requestAnimationFrame(i)}function ee(){if(!B)return;let a=document.createElement("canvas");a.className="ink",a.setAttribute("aria-hidden","true"),document.body.prepend(a);let e=a.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!e){a.remove();return}let t=!!e.getExtension("OES_standard_derivatives"),o=(m,w)=>{let h=e.createShader(m);if(e.shaderSource(h,w),e.compileShader(h),!e.getShaderParameter(h,e.COMPILE_STATUS))throw e.getShaderInfoLog(h);return h},c=(m,w)=>{let h=e.createProgram();if(e.attachShader(h,o(e.VERTEX_SHADER,"attribute vec2 a;varying vec2 vUv;void main(){vUv=a;gl_Position=vec4(a*2.-1.,0.,1.);}")),e.attachShader(h,o(e.FRAGMENT_SHADER,m)),e.bindAttribLocation(h,0,"a"),e.linkProgram(h),!e.getProgramParameter(h,e.LINK_STATUS))throw e.getProgramInfoLog(h);let k={};return w.forEach(G=>k[G]=e.getUniformLocation(h,G)),{p:h,U:k}},n,i;try{n=c(`precision highp float;uniform sampler2D uPrev;uniform vec2 uA,uB,uRes;uniform float uR,uOn;varying vec2 vUv;
void main(){float m=texture2D(uPrev,vUv).r;m=max(0.,m*.982-.004);
vec2 p=vUv*uRes,ba=uB-uA,pa=p-uA;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.);float d=length(pa-ba*h);
m=max(m,smoothstep(uR,uR*.15,d)*uOn);gl_FragColor=vec4(m,m,m,1.);}`,["uPrev","uA","uB","uRes","uR","uOn"]),i=c((t?`#extension GL_OES_standard_derivatives : enable
#define HAS_DERIV
`:"")+`precision highp float;uniform sampler2D uMask;uniform vec2 uRes;uniform float uTime;uniform int uPat;varying vec2 vUv;
${O}
void main(){float m=texture2D(uMask,vUv).r;if(m<.2)discard;
m+=.05*sin(vUv.x*uRes.x*.045+uTime*1.7)*sin(vUv.y*uRes.y*.05-uTime*1.3);
float a=smoothstep(.36,.4,m);if(a<=0.)discard;float asp=uRes.x/uRes.y;
vec3 c=pat(uPat,(vUv-.5)*vec2(asp,1.)*1.25,uTime,asp);gl_FragColor=vec4(c*a,a);}`,["uMask","uRes","uTime","uPat"])}catch(m){console.warn(m),a.remove();return}e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,0,1,1,0,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let l=0,r=0,p=0,g=0,u=[],s=[],f=0,d=()=>{let m=e.createTexture();e.bindTexture(e.TEXTURE_2D,m),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,p,g,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let w=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,w),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,m,0),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),[w,m]},x=()=>{l=innerWidth,r=innerHeight;let m=Math.min(devicePixelRatio||1,1.5);a.width=Math.round(l*m),a.height=Math.round(r*m),p=Math.max(2,Math.round(l/4)),g=Math.max(2,Math.round(r/4)),s.forEach(k=>e.deleteTexture(k)),u.forEach(k=>e.deleteFramebuffer(k));let w=d(),h=d();u=[w[0],h[0]],s=[w[1],h[1]]};x(),addEventListener("resize",x);let v=[1,5,6,2,4,3],M=document.querySelector(".pat-band"),b=Math.floor(Math.random()*v.length),A=M?+M.dataset.pat:v[b],E=0,R=0,T=0,y=0,F=!1,N=-1e9,D=!1,I=0,X=!1;a.addEventListener("webglcontextlost",m=>{m.preventDefault(),X=!0}),addEventListener("pointermove",m=>{m.pointerType==="mouse"&&(E=m.clientX,R=r-m.clientY,F||(F=!0,T=E,y=R),N=performance.now())},{passive:!0});let $=m=>{if(requestAnimationFrame($),X||document.hidden)return;if(m-N>5200){D&&(D=!1,e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,a.width,a.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),u.forEach(k=>{e.bindFramebuffer(e.FRAMEBUFFER,k),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT)}),M||(b=(b+1)%v.length,A=v[b]));return}D=!0;let h=Math.hypot(E-T,R-y);I+=(Math.min(1,h/60)-I)*.2,e.disable(e.BLEND),e.useProgram(n.p),e.bindFramebuffer(e.FRAMEBUFFER,u[1-f]),e.viewport(0,0,p,g),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,s[f]),e.uniform1i(n.U.uPrev,0),e.uniform2f(n.U.uA,T,y),e.uniform2f(n.U.uB,E,R),e.uniform2f(n.U.uRes,l,r),e.uniform1f(n.U.uR,34+I*80),e.uniform1f(n.U.uOn,h>.5?1:0),e.drawArrays(e.TRIANGLES,0,6),f=1-f,T=E,y=R,e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,a.width,a.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(i.p),e.bindTexture(e.TEXTURE_2D,s[f]),e.uniform1i(i.U.uMask,0),e.uniform2f(i.U.uRes,l,r),e.uniform1f(i.U.uTime,m/1e3),e.uniform1i(i.U.uPat,A),e.drawArrays(e.TRIANGLES,0,6)};requestAnimationFrame($)}function te(a){C(".pj-head h1",a).forEach(e=>{e.dataset.wash||(e.dataset.wash="1",!("letterSpacing"in document.createElement("canvas").getContext("2d")))||setTimeout(()=>{if(e.offsetParent===null){delete e.dataset.wash;return}let o=document.createElement("canvas");o.className="pf-cv",o.setAttribute("aria-hidden","true"),e.appendChild(o);let c=[5,1,6,2,4],n=Math.floor(Math.random()*c.length),i=q(o,{pat:c[n]});if(!i){o.remove();return}let l=()=>{let s=e.getBoundingClientRect();if(!s.width)return!1;let f=Math.min(devicePixelRatio||1,2),d=getComputedStyle(e),x=document.createElement("canvas");x.width=Math.round(s.width*f),x.height=Math.round(s.height*f);let v=x.getContext("2d");v.scale(f,f),v.font=`${d.fontWeight} ${d.fontSize} ${d.fontFamily}`,v.letterSpacing="0px",v.textBaseline="alphabetic",v.fillStyle="#000";let M=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),b,A=!1;for(;b=M.nextNode();){let E=b.nodeValue;if(!E.trim())continue;let R=document.createRange();R.selectNodeContents(b);let T=R.getBoundingClientRect();if(!T.width)continue;let y=v.measureText(E);v.fillText(E,T.left-s.left,T.top-s.top+(T.height-(y.fontBoundingBoxAscent+y.fontBoundingBoxDescent))/2+y.fontBoundingBoxAscent),A=!0}return A&&i.setMask(x),A};if(!l()){o.remove();return}let r=0;addEventListener("resize",()=>{clearTimeout(r),r=setTimeout(l,200)});let p=0,g=()=>{clearTimeout(p),i.setPat(c[n]),e.classList.add("wash")},u=()=>{e.classList.remove("wash"),n=(n+1)%c.length};g(),p=setTimeout(u,2400),e.addEventListener("pointerenter",g),e.addEventListener("pointerleave",()=>{p=setTimeout(u,500)})},1500)})}var ae={sterrenstof:0,"my-memory-lane":1,kemari:5,"sticky-bandits":6,merkkit:2,fosje:3};function re(){if(!B)return;let a=null,e=null,t=0,o=0,c=0,n=0,i=0,l=!1,r=null,p=()=>{a=document.createElement("div"),a.className="peek",a.setAttribute("aria-hidden","true");let u=document.createElement("canvas");return a.appendChild(u),document.body.appendChild(a),e=q(u,{pat:1}),e?(e.vis=!0,!0):(a.remove(),a=null,!1)};document.addEventListener("pointerover",u=>{let s=u.target.closest&&u.target.closest(".elist a, a.es-row");if(s===r)return;if(r=s,!s){l=!1,a&&a.classList.remove("on");return}if(!a&&!p())return;let f=/\/([a-z-]+)\/?$/.exec(s.getAttribute("href")||""),d=f&&ae[f[1]],x=[...s.closest("ol,ul,div").querySelectorAll("a")].indexOf(s);e.setPat(d!=null?d:[1,5,6,2,4,3][Math.max(0,x)%6]),l=!0,a.classList.add("on")}),addEventListener("pointermove",u=>{c=u.clientX,n=u.clientY,l||(t=c,o=n)},{passive:!0}),addEventListener("scroll",()=>{l=!1,r=null,a&&a.classList.remove("on")},{passive:!0});let g=()=>{if(requestAnimationFrame(g),!a)return;let u=c-t;t+=u*.14,o+=(n-o)*.14,i+=(Math.max(-14,Math.min(14,u*.25))-i)*.12,a.style.transform=`translate(${t}px,${o}px) rotate(${i}deg)`};requestAnimationFrame(g)}function ne(){if(U.SPA)return;let a=document.createElement("div");a.className="curtain",a.setAttribute("aria-hidden","true"),document.body.appendChild(a);try{sessionStorage.removeItem("tm-cur")}catch{}setTimeout(()=>S.classList.remove("arrive"),1200),document.addEventListener("click",e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let t=e.target.closest&&e.target.closest("a[href]");if(!t||t.target||t.hasAttribute("download"))return;let o;try{o=new URL(t.href)}catch{return}if(!(o.origin!==location.origin||o.pathname===location.pathname)){e.preventDefault();try{sessionStorage.setItem("tm-cur","1")}catch{}S.classList.add("leaving"),U.snd(5),setTimeout(()=>{location.href=t.href},430)}}),addEventListener("pageshow",e=>{e.persisted&&S.classList.remove("leaving","arrive")})}function oe(){if(!B)return;let a=null;addEventListener("pointermove",e=>{let t=e.target.closest&&e.target.closest(".btn, .top .cta");if(a&&a!==t&&(a.style.transform="",a=null),!t)return;a=t;let o=t.getBoundingClientRect();t.style.transform=`translate(${(e.clientX-o.left-o.width/2)*.22}px,${(e.clientY-o.top-o.height/2)*.3}px)`},{passive:!0})}function ie(){let a=scrollY,e=0,t=0,o=!1,c=()=>{let n=scrollY;e=n-a,a=n,t+=(Math.max(-1,Math.min(1,e/55))-t)*.12,S.style.setProperty("--sv",t.toFixed(4)),Math.abs(t)>.002||Math.abs(e)>0?requestAnimationFrame(c):(o=!1,S.style.setProperty("--sv","0"))};addEventListener("scroll",()=>{o||(o=!0,a=scrollY,requestAnimationFrame(c))},{passive:!0})}function H(a){z||(Q(a),K(a),J(a),te(a))}U.fx=H;z||(S.classList.add("fx"),H(document),Z(),ee(),re(),ne(),oe(),ie());})();
