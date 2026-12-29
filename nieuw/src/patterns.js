/* De patronen: een idee per case, in GLSL. Gedeeld door de homepage (home.js) en de andere pagina's (fx.js). Zie concept/patronen.html. */
export const PAT = `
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
`;
