#version 300 es
precision highp float; precision highp int;
uniform vec2 uSize; uniform float uSeed; uniform float uScene; uniform sampler2D uPic;
uniform vec3 uEye,uAim; uniform vec4 uLens; // fov, aperture, focus
uniform float uOpen,uTop,uLid,uLit,uMem,uSsd,uBat,uFan,uGlow;
layout(location=0) out vec4 outColor; layout(location=1) out vec4 outAlb; layout(location=2) out vec4 outNor;
uint st; float rnd(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; return float((w>>22u)^w)/4294967296.; }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float rb(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
mat2 R(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
const float LID=1.88;
// The machine (scene 7): how far each layer has travelled
float yTray(){ return mix(.035,.10,uOpen); } float yBat(){ return mix(.045,.52,uOpen); } float yBoard(){ return mix(.05,1.02,uOpen); }
float yDeck(){ return mix(.078,1.72,uOpen)+uTop*2.6; } float yKeys(){ return mix(.036,.36,uOpen); } float yLid(){ return mix(0.,.80,uOpen); }
vec3 machineLid(vec3 p){ float a=3.14159-uLid; p-=vec3(0,yDeck()+yLid()+mix(.056,.0,smoothstep(0.,1.88,uLid)),-1.02-uTop*.6); p.yz=mat2(cos(a-1.5708),-sin(a-1.5708),sin(a-1.5708),cos(a-1.5708))*p.yz; return p-vec3(0,1.02,0); }
vec3 lidSpace(vec3 p){ if(uScene>6.5) return machineLid(p); p-=vec3(0,.055,-1.02); p.yz=R(LID-1.5708)*p.yz; return p-vec3(0,1.02,0); }
float keys(vec3 p){ // x -1.32..1.32, z -.62...30
  vec2 g=vec2(.187,.178); vec2 c=clamp(floor((p.xz-vec2(0,-.36))/g+.5),vec2(-7,-2),vec2(7,2)); vec2 o=c*g+vec2(0,-.36);
  if(c.y>1.5&&abs(c.x)<2.5) return rb(p-vec3(0,0,o.y),vec3(.455,.016,.074),.014);
  return rb(p-vec3(o.x,0,o.y),vec3(.079,.016,.074),.014); }
float chipAt(vec2 c,out vec2 b){ float a=h2(c+4.),e=h2(c+9.); b=vec2(.10+.32*a,.10+.32*e); return h2(c+2.)<.22?0.:pow(h2(c),3.)*.34+.03; }
// distance and material: 1 metal, 2 key, 3 screen, 4 floor, 5 board, 6 chip, 7 copper, 8 battery, 9 glass, 10 lit street
vec2 mn(vec2 a,vec2 b){ return a.x<b.x?a:b; }
float seg(vec3 p,vec3 a,vec3 b,float w){ vec3 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-w; }
const vec3 NC=vec3(-.5,-.809017,.309017);
vec2 dome(vec3 p,float R0,float w){ float l=length(p); if(abs(l-R0)>.35) return vec2(abs(l-R0)-.2,1);
  for(int i=0;i<5;i++){ p.xy=abs(p.xy); p-=2.*min(0.,dot(p,NC))*NC; }
  vec3 A=vec3(0,0,1),C=normalize(vec3(0,.309017,.809017)),M=normalize(A-dot(A,NC)*NC);
  vec3 N=normalize(A+C),K=normalize(C-dot(C-N,vec3(0))*A); 
  float d=min(seg(p,A*R0,C*R0,w),seg(p,A*R0,M*R0*.985,w)); 
  float n=min(length(p-A*R0),length(p-C*R0))-w*2.7; return d<n?vec2(d,1):vec2(n,7); }
vec2 cellOf(vec3 p){ return floor(vec2(p.x/4.3+.5,p.z/4.4+.5)); }
vec3 inCell(vec3 p){ vec2 c=cellOf(p); p.xz-=c*vec2(4.3,4.4); p.xz=R((h2(c+3.)-.5)*.5)*p.xz; return p; }

vec2 module(vec3 q,float fresh){ // a memory module lying flat
  vec2 r=vec2(rb(q,vec3(.33,.009,.125),.004),5); vec3 c=q-vec3(0,.017,-.02); c.x-=clamp(floor(c.x/.15+.5),-1.5,1.5)*.15; r=mn(r,vec2(rb(c,vec3(.06,.010,.075),.003),6));
  c=q-vec3(0,.0098,.112); c.x-=clamp(floor(c.x/.02+.5),-15.,15.)*.02; r=mn(r,vec2(rb(c,vec3(.0065,.0012,.013),.0006),7));
  if(fresh>.5) r=mn(r,vec2(rb(q-vec3(0,.011,-.119),vec3(.33,.004,.0035),.002),13)); return r; }
vec2 drive(vec3 q){ vec2 r=vec2(rb(q,vec3(.40,.008,.105),.004),5); r=mn(r,vec2(rb(q-vec3(.16,.017,0),vec3(.13,.010,.08),.003),6)); r=mn(r,vec2(rb(q-vec3(-.13,.017,0),vec3(.10,.010,.08),.003),6)); r=mn(r,vec2(rb(q-vec3(-.30,.016,.01),vec3(.045,.009,.045),.003),9));
  r=mn(r,vec2(rb(q-vec3(0,.010,-.099),vec3(.40,.004,.0035),.002),13)); return r; }
vec2 cells(vec3 q,float fresh){ vec3 a=q; a.x-=clamp(floor(a.x/.88+.5),-1.,1.)*.88; vec2 r=vec2(rb(a,vec3(.425,.035,.38),.02),8);
  r=mn(r,vec2(rb(q-vec3(0,.005,-.40),vec3(1.26,.014,.025),.008),5)); if(fresh>.5) r=mn(r,vec2(rb(q-vec3(0,.034,.36),vec3(1.28,.0045,.0045),.002),13)); return r; }
float ez(float a,float b,float x){ return smoothstep(a,b,x); }
vec2 machine(vec3 p){
  vec2 r=vec2(p.y,4); float sq=mix(.42,1.,uOpen);
  // tray
  vec3 a=p-vec3(0,yTray(),0); float d=rb(a,vec3(1.5,.045,1.02),.035); if(d<.4) d=max(d,-rb(a-vec3(0,.05,0),vec3(1.45,.07,.97),.02)); r=mn(r,vec2(d,1));
  // battery: the tired one leaves to the front, the fresh one arrives from the left
  float o=ez(0.,.48,uBat),n=ez(.38,1.,uBat); vec3 b=p-vec3(0,yBat(),.52); b.y/=sq;
  if(o<.999){ vec3 q=b-vec3(0,o*.25,o*7.); d=rb(q,vec3(1.35,.07,.5),.02); r=mn(r,d>.3?vec2(d*sq,8):cells(q,0.)*vec2(sq,1)); }
  if(n>.001){ vec3 q=b-vec3(-(1.-n)*7.,(1.-n)*.3,0); d=rb(q,vec3(1.35,.07,.5),.02); r=mn(r,d>.3?vec2(d*sq,8):cells(q,1.)*vec2(sq,1)); }
  // board and everything on it
  a=p-vec3(0,yBoard(),-.36); a.y/=sq; float bb=rb(a-vec3(0,.05,0),vec3(1.42,.16,.56),.0);
  if(bb>.25) r=mn(r,vec2(bb*sq,5)); else {
    float bd=rb(a,vec3(1.36,.012,.52),.008); bd=max(bd,-(length(a.xz-vec2(-.98,.08))-.27)); vec2 g=vec2(bd,5); vec3 c=a-vec3(0,.03,0);
    g=mn(g,vec2(rb(c-vec3(-.30,0,.0),vec3(.2,.022,.2),.006),6)); g=mn(g,vec2(rb(c-vec3(-.30,.03,0),vec3(.105,.014,.13),.003),9)); g=mn(g,vec2(rb(c-vec3(.12,0,-.16),vec3(.13,.02,.13),.006),6));
    vec3 s=c-vec3(-.30,0,.36); s.x-=clamp(floor(s.x/.075+.5),-4.,4.)*.075; g=mn(g,vec2(rb(s,vec3(.018,.02,.03),.004),7));
    s=c-vec3(-.2,0,-.36); s.x-=clamp(floor(s.x/.11+.5),-5.,3.)*.11; g=mn(g,vec2(rb(s,vec3(.036,.034,.036),.005),6));
    s=c-vec3(.0,-.008,-.005); s.x-=clamp(floor(s.x/.045+.5),-28.,28.)*.045; s.z-=.47; g=mn(g,vec2(rb(s,vec3(.010,.012,.014),.003),7));
    g=mn(g,vec2(rb(c-vec3(.86,-.008,.02),vec3(.36,.016,.02),.004),1)); g=mn(g,vec2(rb(c-vec3(.86,-.008,-.27),vec3(.36,.016,.02),.004),1)); // sockets
    g=mn(g,vec2(rb(c-vec3(.30,-.004,.30),vec3(.022,.018,.12),.004),1));
    vec3 pipe=a-vec3(0,.095,-.04); float hp=max(length(vec2(pipe.z-.02*sin(pipe.x*5.),pipe.y*2.2))-.036,abs(pipe.x+.60)-.46); g=mn(g,vec2(hp*.5,7));
    vec3 fan=a-vec3(-.98,.02,.08); float ro=length(fan.xz); float bl=max(abs(sin(atan(fan.z,fan.x)*14.+ro*9.+uFan))*.02+abs(fan.y)-.035,max(ro-.22,.075-ro)); g=mn(g,vec2(min(bl*.4,rb(fan,vec3(.07,.045,.07),.045)),1)); g=mn(g,vec2(max(abs(ro-.25)-.008,abs(fan.y)-.045),1));
    r=mn(r,g*vec2(sq,1)); }
  // memory: one old module out to the right, two fresh ones in
  o=ez(0.,.40,uMem); a=p-vec3(.86,yBoard()+.045*sq,-.36); a.y/=sq;
  if(o<.999){ vec3 q=a-vec3(o*5.5,o*.9,-.14); q.xy=R(-o*.5)*q.xy; d=rb(q,vec3(.34,.03,.13),.0); r=mn(r,d>.2?vec2(d*sq,5):module(q,0.)*vec2(sq,1)); }
  for(int i=0;i<2;i++){ float f=float(i); n=ez(.30+f*.22,.78+f*.22,uMem); if(n<.001) continue; float k=1.-n; vec3 q=a-vec3(k*4.6,k*1.5+k*k*.6,mix(-.14,.15,f)); q.xy=R(-k*.9)*q.xy; q.yz=R(k*.7)*q.yz; d=rb(q,vec3(.34,.03,.13),.0); r=mn(r,d>.2?vec2(d*sq,5):module(q,1.)*vec2(sq,1)); }
  // the drive
  n=ez(.05,1.,uSsd); if(n>.001){ float k=1.-n; vec3 q=p-vec3(.74,yBoard()+.05*sq,-.06); q.y/=sq; q-=vec3(k*1.4,k*2.0,k*3.6); q.yz=R(k*1.1)*q.yz; q.xy=R(-k*.6)*q.xy; d=rb(q,vec3(.42,.03,.12),.0); r=mn(r,d>.2?vec2(d*sq,5):drive(q)*vec2(sq,1)); }
  // deck, keys and lid travel together
  a=p-vec3(0,yDeck(),-uTop*.6); d=rb(a,vec3(1.5,.03,1.02),.028); if(d<.5){ d=max(d,-rb(a-vec3(0,.03,-.36),vec3(1.42,mix(.012,.05,uOpen),.47),.01)); d=max(d,-rb(a-vec3(0,.03,.56),vec3(.48,.006,.31),.004)); } r=mn(r,vec2(d,1));
  a.y-=yKeys(); d=rb(a-vec3(0,0,-.3),vec3(1.42,.03,.5),0.); r=mn(r,vec2(d>.3?d:keys(a),2));
  vec3 l=machineLid(p); d=rb(l,vec3(1.5,1.,.022),.02); r=mn(r,vec2(d,1)); if(d<.3) r=mn(r,vec2(rb(l-vec3(0,.02,.0215),vec3(1.45,.93,.003),.003),3));
  return r; }
float cyl(vec3 p,float r,float h,float e){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return length(max(d,0.))+min(max(d.x,d.y),0.)-e; }
vec2 screwdriver(vec3 q){ // lies along x, tip to the left
  vec3 a=q.yxz; float g=.012*smoothstep(-.2,.6,cos(atan(a.z,a.x)*6.)); vec2 r=vec2(cyl(a-vec3(0,.95,0),.125-g,.42,.05),2);
  r=mn(r,vec2(cyl(a-vec3(0,.52,0),.128,.018,.008),13)); r=mn(r,vec2(cyl(a-vec3(0,.44,0),.085,.07,.03),2)); r=mn(r,vec2(cyl(a-vec3(0,-.28,0),.030,.72,.004),1)); return r; }
vec2 screw(vec3 q,float k){ q.xz=R(k*6.)*q.xz; q.xy=R(1.35)*q.xy; return vec2(min(cyl(q,.042,.012,.006),cyl(q-vec3(0,-.06,0),.018,.06,.002)),1); }
vec2 bench(vec3 p){ // an open laptop, its new memory on the way in, tools beside it
  vec2 r=machine(p); vec3 q=p-vec3(-.35,.13,1.95); q.xz=R(.16)*q.xz; r=mn(r,screwdriver(q));
  q=p-vec3(2.35,.06,.75); float d=cyl(q,.42,.07,.03); if(d<.3){ d=max(d,-cyl(q-vec3(0,.06,0),.36,.07,.03)); r=mn(r,vec2(d,1));
    for(int i=0;i<6;i++){ float f=float(i); r=mn(r,screw(q-vec3(cos(f*2.4)*.055*(f*.75+1.),.025+.012*mod(f,3.),sin(f*2.4)*.055*(f*.75+1.)),h2(vec2(f,3.)))); } } else r=mn(r,vec2(d,1));
  q=p-vec3(2.35,.03,-.55); q.xz=R(-.5)*q.xz; d=rb(q,vec3(.36,.03,.15),.0); r=mn(r,d>.2?vec2(d,5):module(q,0.)); return r; }
vec2 fanFace(vec3 q,float R0,float a){ // a fan that looks at you
  float ro=length(q.xy); float bl=max(abs(sin(atan(q.y,q.x)*4.5+ro*3.2/R0+a))*.10*R0+abs(q.z)-.05*R0-.03,max(ro-R0*.92,.22*R0-ro));
  vec2 r=vec2(min(bl*.45,cyl(q.xzy,R0*.27,.06,.02)),2); r=mn(r,vec2(max(abs(ro-R0)-.022,abs(q.z)-.07),2)); return r; }
vec2 tower(vec3 p){ // a desktop with its side off
  vec2 r=vec2(p.y,4); vec3 q=p-vec3(0,1.62,0); q.xz=R(.42)*q.xz; float d=rb(q,vec3(1.75,1.6,.72),.05); if(d>.4) return mn(r,vec2(d,1));
  d=max(d,-rb(q-vec3(0,0,.12),vec3(1.69,1.54,.72),.03)); r=mn(r,vec2(d,1));
  r=mn(r,vec2(rb(q-vec3(0,-1.32,.05),vec3(1.68,.24,.58),.02),1)); // power supply
  r=mn(r,vec2(rb(q-vec3(-.38,.28,-.55),vec3(1.12,1.18,.02),.006),5)); // board
  vec3 a=q-vec3(-.46,.72,-.28); d=rb(a,vec3(.42,.42,.24),.02); a.z=a.z; vec3 fin=a; fin.y-=clamp(floor(fin.y/.05+.5),-8.,8.)*.05; if(d<.1) d=rb(fin,vec3(.41,.013,.23),.004); r=mn(r,vec2(d,1)); r=mn(r,fanFace(a-vec3(0,0,.32),.42,.4));
  a=q-vec3(.32,.74,-.36); a.x-=clamp(floor(a.x/.12+.5),-1.5,1.5)*.12; a.x+=.0; r=mn(r,vec2(rb(a,vec3(.022,.46,.15),.006),2)); r=mn(r,vec2(rb(a-vec3(0,0,.155),vec3(.018,.45,.010),.004),13));
  a=q-vec3(-.02,-.52,.10); r=mn(r,vec2(rb(a,vec3(1.36,.40,.15),.035),1)); r=mn(r,vec2(rb(a-vec3(0,0,.14),vec3(1.31,.35,.03),.03),2)); r=mn(r,vec2(rb(a-vec3(0,.385,.155),vec3(1.33,.008,.008),.003),13));
  for(int i=0;i<3;i++) r=mn(r,fanFace(a-vec3((float(i)-1.)*.84,0,.19),.33,float(i)*.8));
  for(int i=0;i<2;i++) r=mn(r,fanFace((q-vec3(1.60,.72-float(i)*.0,.0)).zyx*vec3(1,1,-1)-vec3(0,float(i)*-.0,0),.5,.2));
  r=mn(r,vec2(rb(q-vec3(.72,.10,-.50),vec3(.26,.07,.02),.01),9)); return r; }
vec2 stick(vec3 p){ // Linux on a stick, the running computer behind it
  vec2 r=machine(p); vec3 q=p-vec3(-1.55,.105,3.15); q.xz=R(-.62)*q.xz; r=mn(r,vec2(rb(q,vec3(.46,.085,.17),.045),2)); r=mn(r,vec2(rb(q-vec3(.02,0,0),vec3(.012,.0875,.1725),.045),13));
  float d=rb(q-vec3(.64,0,0),vec3(.22,.052,.118),.01); d=max(d,-rb(q-vec3(.70,.0,0),vec3(.2,.040,.106),.004)); r=mn(r,vec2(d,1)); r=mn(r,vec2(rb(q-vec3(.66,-.018,0),vec3(.18,.016,.10),.003),2));
  vec3 c=q-vec3(.72,.0,0); c.z-=clamp(floor(c.z/.05+.5),-1.5,1.5)*.05; r=mn(r,vec2(rb(c,vec3(.08,.004,.014),.001),7)); return r; }
// ── What is coming (scenes 11, 12, 13) ──────────────────────────────────────
// 14 pale shell, 15 the small planet, 16 dark visor, 17 lit visor
vec3 globeAt(){ return vec3(-.02,.22,.62+.75*uTop); }
const float GLOBE=.41;
vec2 curl(vec2 q,float a){ float c=cos(a),s=sin(a); return vec2(q.x*c+q.y*s,-q.x*s+q.y*c); }
vec2 digit(vec3 q,vec3 L,vec3 a,float w){ // from the knuckle along y, bending towards z
  vec2 r=vec2(1e3,0);
  for(int k=0;k<3;k++){ q.yz=curl(q.yz,a[k]); float l=L[k];
    vec3 j=q.yxz; r=mn(r,vec2(cyl(j,w*.80,w*.86,w*.14),1)); r=mn(r,vec2(cyl(j,w*.44,w*.97,w*.08),7));
    vec3 c=q-vec3(0,l*.5,0); r=mn(r,vec2(rb(c,vec3(w*.42,l*.5,w*.42),w*.3),2));
    float tip=k==2?1.:0.; float n=1.-.16*clamp(c.y/l+.5,0.,1.); vec3 e=vec3(c.x/n,c.y-tip*w*.40,c.z/n+w*.08);
    float d=rb(e,vec3(w*.98,l*.5-w*(.66-tip*.40),w*.88),w*.50)*.86; d=max(d,-(abs(c.z-w*.42)-w*.035)); r=mn(r,vec2(d,14));
    if(k==2) r=mn(r,vec2(rb(c-vec3(0,w*.35,w*.36),vec3(w*.66,l*.36,w*.46),w*.40),2));
    q.y-=l; }
  return r; }
vec2 hand(vec3 p,vec4 bend,float thumb){ // bend: how far each finger is closed; index … little
  vec2 r=vec2(1e3,0); float far=length(p-vec3(0,.3,.3))-1.95;
  if(far<.25){
    for(int i=0;i<4;i++){ float f=float(i); vec3 q=p-vec3(-.435+f*.29,.60-.07*abs(f-1.15)*abs(f-1.15)*.6,0.); q.xy=R((f-1.4)*.075*(1.-bend[i]))*q.xy;
      float b=length(q-vec3(0,.35,.4))-1.15; if(b>.3){ r=mn(r,vec2(b,14)); continue; }
      float k=i==1?1.:i==2?.95:i==0?.92:.76; r=mn(r,digit(q,vec3(.66,.45,.33)*k,mix(vec3(.08,.16,.12),vec3(1.12,.80,.66),bend[i]),.112-.010*step(2.5,f))); }
    vec3 q=p-vec3(-.50,-.22,.10); q.xy=R(-.98)*q.xy; q.xz=R(.95)*q.xz; r=mn(r,digit(q,vec3(.52,.44,.32),mix(vec3(.10,.12,.10),vec3(.66,.52,.46),thumb),.126));
    q=p-vec3(0,.02,-.02); q.x/=1.+.10*clamp(q.y,-.6,.6); float d=rb(q,vec3(.575,.60,.155),.12)*.92; d=max(d,-(abs(q.z-.035)-.008)); d=max(d,-(abs(q.y+.36)-.007)); r=mn(r,vec2(d,14));
    r=mn(r,vec2(rb(q-vec3(0,0,0),vec3(.555,.585,.13),.10),2)); r=mn(r,vec2(rb(q-vec3(.03,.10,.130),vec3(.44,.36,.05),.045),2));
    }
  else r=vec2(far,14);
  vec3 a=p-vec3(0,-.74,-.02); r=mn(r,vec2(cyl(a,.27,.20,.03),2)); for(int i=0;i<2;i++) r=mn(r,vec2(cyl(a-vec3(0,-.02+float(i)*.12,0),.295,.028,.012),1));
  r=mn(r,vec2(max(cyl(a-vec3(0,-.222,0),.442,.010,.004),-(length(a.xz)-.422)),13));
  a=p-vec3(0,-3.02,-.02); float w=.40+.09*smoothstep(1.8,.2,a.y); float d=cyl(a,w,2.05,.09)*.9; d=max(d,-(abs(a.x)-.010)); d=max(d,-(abs(a.y-1.35)-.012)); r=mn(r,vec2(d,14)); r=mn(r,vec2(cyl(a,w-.03,2.0,.05),2));
  return r; }
vec3 inHand(vec3 p){ vec3 y=normalize(vec3(-.74,.30,.52)); vec3 z=vec3(.24,.95,.12); z=normalize(z-y*dot(y,z)); vec3 x=cross(y,z); p-=vec3(.28,.92,0); return vec3(dot(p,x),dot(p,y),dot(p,z)); }
vec2 offering(vec3 p){ vec3 q=inHand(p); float o=1.-uOpen; vec2 r=hand(q,clamp(vec4(o*1.0,o*1.06,o*1.12,o*1.2)-vec4(0,.06,.12,.2)*step(.0,uOpen)*(1.-o)*0.,0.,1.),clamp(o,0.,1.)); return mn(r,vec2(length(q-globeAt())-GLOBE,15)); }
vec2 reaching(vec3 p){ // one finger, one point of light
  vec3 y=normalize(vec3(-.93,.10,.22)),z=vec3(.05,-.80,.60); z=normalize(z-y*dot(y,z)); vec3 x=cross(y,z); vec3 q=p-vec3(1.15,1.15,0); q=vec3(dot(q,x),dot(q,y),dot(q,z));
  vec2 r=hand(q,vec4(-.12,.40,.60,.74),.38); return mn(r,vec2(length(p-vec3(-1.02,1.24,.46))-.085,11)); }
vec2 robot(vec3 q,float on){ // standing, seen from the chest up
  q.x=q.x; vec3 h=(q-vec3(0,1.70,0))/.90; h.yz=R(on*.10)*h.yz; vec2 r=vec2(length(q-vec3(0,.6,0))-1.9,14); if(r.x>.3) return r;
    vec3 e=h/vec3(.235,.315,.275); float d=(length(e)-1.)*.235; vec3 v=(h-vec3(0,.0,.045))/vec3(.212,.235,.245); float f=(length(v)-1.)*.212; float cut=max(d,-(f-.012)); r=vec2(max(cut,-(h.z-.0)*step(9.,h.z)),14); r=mn(r,vec2(f,on>.5?17:16)); r.x*=.9;
  r=mn(r,vec2(cyl(q-vec3(0,1.36,-.02),.095,.16,.02),2)); for(int i=0;i<3;i++) r=mn(r,vec2(cyl(q-vec3(0,1.30+float(i)*.055,-.02),.108,.012,.005),1));
  vec3 c=q-vec3(0,.80,-.02); float t=1.-.30*smoothstep(.35,-.55,c.y); c.x/=t; c.z/=t; d=rb(c,vec3(.43,.44,.215),.17)*.8; d=max(d,-(abs(c.x)-.007)); d=max(d,-(abs(c.y-.02)-.007)); r=mn(r,vec2(d,14)); r=mn(r,vec2(rb(c,vec3(.41,.42,.195),.16)*.8,2));
  vec3 s=q; s.x=abs(s.x)-.555; r=mn(r,vec2(rb(s-vec3(-.02,1.03,-.02),vec3(.135,.175,.165),.13),14)); r=mn(r,vec2(cyl((s-vec3(-.13,1.05,-.02)).yxz,.10,.06,.01),1));
  s-=vec3(.02,.50,-.02); d=rb(s,vec3(.098,.33,.11),.085); r=mn(r,vec2(d,14)); r=mn(r,vec2(cyl((q-vec3(0,.24,-.02)),.20,.5,.05),2)); r=mn(r,vec2(rb(q-vec3(0,-.45,-.02),vec3(.36,.45,.2),.15),14));
  return r; }
const vec2 RANK=vec2(1.75,2.05);
vec2 rankOf(vec3 p){ return floor(p.xz/RANK+.5); }
vec2 ranks(vec3 p){ vec2 c=rankOf(p); vec2 r=vec2(p.y+.9,4); if(c.y>0.5) return mn(r,vec2(max(p.z*-1.+.55*RANK.y,.2),14)); vec3 q=p; q.xz-=c*RANK; vec2 e=(.5-abs(fract(p.xz/RANK+.5)-.5))*RANK; float edge=min(e.x,e.y)+.10;
  float on=(c.x==0.&&c.y==0.)?1.:0.; vec2 o=robot(q,on); if(o.x>edge) o=vec2(edge,14); return mn(r,o); }
vec2 map(vec3 p){
  if(uScene>12.5) return reaching(p); if(uScene>11.5) return ranks(p); if(uScene>10.5) return offering(p);
  if(uScene>9.5) return stick(p); if(uScene>8.5) return tower(p); if(uScene>7.5) return bench(p);
  if(uScene>6.5) return machine(p);
  vec2 r=vec2(1e3,0);
  if(uScene>5.5){ // OPEN: a cube one can see into
    vec3 q=p-vec3(.95,.90,0); q.xz=R(.62)*q.xz; q.yz=R(.12)*q.yz; float d=rb(q,vec3(1.35),.004); float sc=1.; vec3 z=q/1.35;
    for(int i=0;i<4;i++){ vec3 a=mod(z*sc,2.)-1.; sc*=3.; vec3 k=abs(1.-3.*abs(a)); float da=max(k.x,k.y),db=max(k.y,k.z),dc=max(k.z,k.x); d=max(d,(min(da,min(db,dc))-1.)/sc*1.35); }
    d=max(d,-rb(q-vec3(-1.35,1.35,1.35),vec3(.9),.0)); r=vec2(d,12); r=mn(r,vec2(length(q)-.36,11)); return r; }
  if(uScene>4.5){ // FIELD: a computer for everybody
    r=vec2(p.y,4); vec2 e=(.5-abs(fract(vec2(p.x/4.3+.5,p.z/4.4+.5))-.5))*vec2(4.3,4.4); float edge=min(e.x,e.y)+.06; vec3 q=inCell(p);
    if(cellOf(p).y>1.5) return r;
    vec3 b=q-vec3(0,.055,0); float bd=rb(b,vec3(1.5,.045,1.02),.035); bd=max(bd,-rb(b-vec3(0,.045,-.36),vec3(1.42,.012,.47),.01)); vec2 o=vec2(bd,1); o=mn(o,vec2(keys(b-vec3(0,.036,0)),2));
    vec3 l=lidSpace(q); o=mn(o,vec2(rb(l,vec3(1.5,1.,.022),.02),1)); o=mn(o,vec2(rb(l-vec3(0,.02,.0215),vec3(1.45,.93,.003),.003),3)); o.x=min(o.x,1e3); if(o.x>edge) o=vec2(edge,1); return mn(r,o); }
  if(uScene>3.5){ // SPHERE: knowledge, held together by its parts
    vec3 q=p-vec3(.72,.95,0); q.xz=R(.35)*q.xz; q.xy=R(.22)*q.xy; r=dome(q,1.72,.014); vec3 q2=q; q2.xz=R(.6)*q2.xz; q2.yz=R(.5)*q2.yz; r=mn(r,dome(q2,.98,.008)); r=mn(r,vec2(length(q)-.13,11)); return r; }
  if(uScene<.5){
    r=vec2(p.y,4);
    vec3 b=p-vec3(0,.055,0); float body=rb(b,vec3(1.5,.045,1.02),.035);
    body=max(body,-rb(b-vec3(0,.045,-.36),vec3(1.42,.012,.47),.01));
    body=max(body,-rb(b-vec3(0,.045,.56),vec3(.48,.004,.31),.004));
    r=mn(r,vec2(body,1)); r=mn(r,vec2(keys(b-vec3(0,.036,0)),2));
    vec3 l=lidSpace(p); r=mn(r,vec2(rb(l,vec3(1.5,1.,.022),.02),1));
    r=mn(r,vec2(rb(l-vec3(0,.02,.0215),vec3(1.45,.93,.003),.003),3));
  } else if(uScene<1.5){
    vec3 q=p; float y=1.55;
    vec3 a=q-vec3(0,y,0); float deck=rb(a,vec3(1.5,.03,1.02),.028); deck=max(deck,-rb(a-vec3(0,.03,-.36),vec3(1.42,.05,.47),.01)); deck=max(deck,-rb(a-vec3(0,.03,.56),vec3(.48,.006,.31),.004));
    r=mn(r,vec2(deck,1)); r=mn(r,vec2(keys(q-vec3(0,y+.42,0)),2));
    a=q-vec3(0,.62,-.36); float bd=rb(a,vec3(1.36,.012,.52),.008); bd=max(bd,-(length(a.xz-vec2(-.98,.08))-.27)); bd=max(bd,-rb(a-vec3(1.1,0,.42),vec3(.32,.1,.18),.02)); r=mn(r,vec2(bd,5));
    vec3 c=a-vec3(0,.03,0); r=mn(r,vec2(rb(c-vec3(-.18,.0,.0),vec3(.2,.022,.2),.006),6)); r=mn(r,vec2(rb(c-vec3(-.18,.03,.0),vec3(.105,.014,.13),.003),9));
    r=mn(r,vec2(rb(c-vec3(.36,0,-.02),vec3(.17,.02,.15),.006),6));
    vec3 m=c-vec3(.86,0,-.12); m.x-=clamp(floor(m.x/.17+.5),-1.,1.)*.17; m.z-=clamp(floor(m.z/.3+.5),0.,1.)*.3; r=mn(r,vec2(rb(m,vec3(.065,.018,.12),.004),6));
    vec3 s=c-vec3(.08,0,.36); s.x-=clamp(floor(s.x/.075+.5),-8.,8.)*.075; r=mn(r,vec2(rb(s,vec3(.018,.02,.03),.004),7));
    s=c-vec3(-.2,0,-.36); s.x-=clamp(floor(s.x/.11+.5),-5.,5.)*.11; r=mn(r,vec2(rb(s,vec3(.036,.034,.036),.005),6));
    vec3 pipe=q-vec3(0,.76,-.40); float hp=max(abs(length(vec2(pipe.z-.02*sin(pipe.x*5.),pipe.y*2.2))-.0)-.036,abs(pipe.x+.55)-.52); r=mn(r,vec2(hp*.5,7));
    vec3 fan=q-vec3(-.98,.62,-.28); float ro=length(fan.xz); float blade=max(abs(sin(atan(fan.z,fan.x)*14.+ro*9.))*.02+abs(fan.y)-.035,max(ro-.22,.075-ro)); r=mn(r,vec2(min(blade*.4,rb(fan,vec3(.07,.045,.07),.045)),1));
    r=mn(r,vec2(max(abs(ro-.25)-.008,abs(fan.y)-.045),1));
    a=q-vec3(0,.12,.52); a.x-=clamp(floor(a.x/.68+.5),-1.,1.)*.68; r=mn(r,vec2(rb(a,vec3(.32,.04,.36),.02),8));
    a=q-vec3(0,-.42,0); float bot=rb(a,vec3(1.5,.05,1.02),.035); bot=max(bot,-rb(a-vec3(0,.05,0),vec3(1.45,.07,.97),.02)); r=mn(r,vec2(bot,1));
  } else if(uScene>2.5){ // PARTS: two memory modules, a drive, a battery
    vec3 q=p-vec3(-.42,1.42,.1); q.xy=R(-.10)*q.xy; q.yz=R(-.50)*q.yz; float h=q.z<-.16?1.:0.; vec3 m=q-vec3(h*.42,h*.30,-h*.42);
    float b=rb(m,vec3(1.32,.27,.012),.008); b=max(b,-rb(m-vec3(.14,-.27,0),vec3(.03,.035,.1),.01)); r=mn(r,vec2(b,5));
    vec3 c=m-vec3(0,.045,0); c.x=abs(c.x)-.70; c.x-=clamp(floor(c.x/.27+.5),-1.,1.)*.27; c.z=abs(c.z)-.026; r=mn(r,vec2(rb(c,vec3(.115,.135,.016),.004),6));
    c=m-vec3(0,-.232,0); c.x-=clamp(floor(c.x/.037+.5),-34.,34.)*.037; c.z=abs(c.z)-.0125; if(abs(m.x-.14)>.05) r=mn(r,vec2(rb(c,vec3(.0125,.03,.0022),.001),7));
    q=p-vec3(.95,.62,.75); q.xy=R(-.10)*q.xy; q.yz=R(-.80)*q.yz; b=rb(q,vec3(1.0,.27,.01),.006); b=max(b,-(length(q.xy-vec2(1.0,0))-.06)); b=max(b,-rb(q-vec3(-1.,-.09,0),vec3(.1,.018,.1),.004)); r=mn(r,vec2(b,5));
    r=mn(r,vec2(rb(q-vec3(.42,0,.026),vec3(.34,.19,.018),.005),6)); r=mn(r,vec2(rb(q-vec3(-.30,0,.026),vec3(.24,.19,.018),.005),6)); r=mn(r,vec2(rb(q-vec3(-.70,.03,.026),vec3(.115,.115,.014),.004),9));
    c=q-vec3(-.965,0,.0105); c.y-=clamp(floor(c.y/.034+.5),-7.,7.)*.034; if(abs(q.y+.09)>.03) r=mn(r,vec2(rb(c,vec3(.03,.0115,.0022),.001),7));
    q=p-vec3(-.25,-.22,.45); q.xy=R(-.10)*q.xy; q.yz=R(-.95)*q.yz; c=q; c.x-=clamp(floor(c.x/.86+.5),-1.,1.)*.86; r=mn(r,vec2(rb(c,vec3(.41,.33,.045),.03),8)); r=mn(r,vec2(rb(q-vec3(0,.37,0),vec3(1.24,.045,.02),.01),5)); r=mn(r,vec2(rb(q-vec3(.3,.43,0),vec3(.16,.04,.03),.01),6));
  } else {
    r=vec2(p.y,10); vec2 c=floor(p.xz);
    for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ vec2 o=c+vec2(i,j); vec2 b; float h=chipAt(o,b); if(h<=0.) continue; vec3 q=p-vec3(o.x+.5,0,o.y+.5);
      r=mn(r,vec2(rb(q,vec3(b.x,h,b.y),.008),6)); if(h>.045) r=mn(r,vec2(rb(q-vec3(0,h,0),vec3(b.x*.8,.018,b.y*.8),.006),9)); }
    r.x*=.9;
  }
  return r;
}
vec3 nor(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
float boxL(vec3 d,vec3 c,vec3 u,vec3 v,vec2 s){ vec3 n=normalize(cross(u,v)); float t=dot(d,normalize(c)); if(t<=0.) return 0.; vec3 q=d/t-normalize(c); return smoothstep(s.x,s.x*.8,abs(dot(q,u)))*smoothstep(s.y,s.y*.8,abs(dot(q,v))); }
vec3 env(vec3 d){
  vec3 c=vec3(.0025,.003,.005);
  if(uScene>10.5){ // a dark hall: one long cold light above and behind, one warm from the side
    c+=vec3(.62,.78,1.)*10.*boxL(d,vec3(-.55,1.,-.75),normalize(vec3(.8,0,-.55)),normalize(vec3(.2,1,.6)),vec2(.95,.10));
    c+=vec3(1.,.64,.36)*8.*boxL(d,vec3(1.,.35,-.55),normalize(vec3(.5,0,1.)),vec3(0,1,0),vec2(.12,.8));
    c+=vec3(.55,.70,1.)*2.4*boxL(d,vec3(-1.,.35,.45),normalize(vec3(.5,0,1.)),vec3(0,1,0),vec2(.12,.9));
    c+=vec3(.6,.72,1.)*(.035+.05*max(0.,d.y)); return c; }
  if(uScene>6.5){ c+=vec3(.66,.80,1.)*4.*boxL(d,vec3(-.8,1.,-.5),normalize(vec3(.5,0,-.8)),normalize(vec3(.3,1,.2)),vec2(.24,.95)); c+=vec3(1.,.72,.46)*2.4*pow(max(0.,dot(d,normalize(vec3(1.,.28,-.75)))),14.); c+=vec3(.7,.8,1.)*.55*boxL(d,vec3(.2,.7,1.),vec3(1,0,0),vec3(0,1,0),vec2(.6,.5)); c+=vec3(.6,.74,1.)*.05*max(0.,d.y); if(uScene>8.5&&uScene<9.5) c+=vec3(.80,.88,1.)*3.4*boxL(d,vec3(-.35,.55,1.),vec3(1,0,.35),vec3(0,1,-.5),vec2(.55,.30))+vec3(1.,.74,.5)*2.*pow(max(0.,dot(d,normalize(vec3(1.,.5,.6)))),10.); return c; }
  if(uScene>4.5&&uScene<5.5){ c+=vec3(.10,.17,.42)*.35*exp(-abs(d.y)*5.)*smoothstep(.3,-1.,d.z)+vec3(.5,.62,1.)*.12*max(0.,d.y); return c; }
  if(uScene>5.5){ c+=vec3(.62,.78,1.)*2.6*boxL(d,vec3(-.7,.9,.35),normalize(vec3(.5,0,.8)),normalize(vec3(.3,1,-.2)),vec2(.35,.95))+vec3(1.,.70,.45)*.22*pow(max(0.,dot(d,normalize(vec3(1.,.2,.1)))),4.)+vec3(.6,.72,1.)*.06*max(0.,d.z); return c; }
  if(uScene>3.5){ c+=vec3(.62,.78,1.)*3.6*boxL(d,vec3(-.7,.9,.35),normalize(vec3(.5,0,.8)),normalize(vec3(.3,1,-.2)),vec2(.25,.95)); c+=vec3(1.,.66,.40)*2.4*pow(max(0.,dot(d,normalize(vec3(1.,.1,-.35)))),8.); c+=vec3(.6,.72,1.)*.05*max(0.,d.y); return c; }
  if(uScene<.5){ c+=vec3(.45,.60,1.)*2.2*boxL(d,vec3(-1.,.55,-.9),normalize(vec3(.9,0,-1.)),vec3(0,1,0),vec2(.06,.8)); { float w=max(0.,dot(d,normalize(vec3(1.,.22,-.7)))); c+=vec3(1.,.72,.48)*(pow(w,60.)*.6+pow(w,8.)*.02); } c+=vec3(.6,.7,1.)*.10*boxL(d,vec3(0,1,.1),vec3(1,0,0),vec3(0,0,1),vec2(.9,.5)); }
  else if(uScene<1.5){ c+=vec3(.72,.82,1.)*4.*boxL(d,vec3(-.8,1.,-.5),normalize(vec3(.5,0,-.8)),normalize(vec3(.3,1,.2)),vec2(.22,.9)); c+=vec3(1.,.72,.46)*2.6*pow(max(0.,dot(d,normalize(vec3(1.,.25,-.75)))),14.); c+=vec3(.7,.8,1.)*.5*boxL(d,vec3(.2,.6,1.),vec3(1,0,0),vec3(0,1,0),vec2(.5,.5)); }
  else if(uScene>2.5){ c+=vec3(.62,.78,1.)*4.6*boxL(d,vec3(-.7,.9,.35),normalize(vec3(.5,0,.8)),normalize(vec3(.3,1,-.2)),vec2(.20,.95)); c+=vec3(1.,.70,.42)*3.2*pow(max(0.,dot(d,normalize(vec3(1.,.30,-.1)))),10.); c+=vec3(.75,.84,1.)*2.6*pow(max(0.,dot(d,normalize(vec3(-.55,1.,.45)))),9.)+vec3(.8,.88,1.)*.05*max(0.,d.z); }
  else { c+=vec3(1.,.66,.40)*9.*boxL(d,vec3(.35,.10,-1.),vec3(1,0,0),vec3(0,1,0),vec2(.7,.05)); c+=vec3(.25,.42,1.)*.55*smoothstep(-.1,.5,d.y)*smoothstep(.7,-.6,d.z)*.6; c+=vec3(.5,.65,1.)*.5*boxL(d,vec3(-1.,.6,.2),vec3(0,0,1),vec3(0,1,0),vec2(.4,.4)); }
  return c;
}
// the picture on the laptop: the planet at sunrise
vec3 screen(vec2 u){ return pow(texture(uPic,vec2(u.x,u.y-.02)/vec2(1.45,.93)*.5+.5).rgb,vec3(2.2))*1.15; }
void surf(vec3 p,float m,vec3 n,out vec3 alb,out float ro,out float spec,out vec3 em){
  alb=vec3(.02); ro=.4; spec=.04; em=vec3(0);
  if(m<1.5){ alb=vec3(.46,.48,.52); ro=.24; spec=1.; }
  else if(m<2.5){ alb=vec3(.018); ro=.42; }
  else if(m<3.5){ vec3 l=lidSpace(p); alb=vec3(.003); ro=.05; if(uScene>4.5&&uScene<5.5){ vec2 c=cellOf(p); l=lidSpace(inCell(p)); float k=h2(c+17.); vec2 u=l.xy/vec2(1.45,.93); vec3 tint=k<.45?vec3(1.,.80,.56):k<.8?vec3(.60,.78,1.):vec3(.80,1.,.45); float row=floor((u.y+1.)*9.); float len=h2(vec2(row,k*90.))*1.3; float ind=floor(h2(vec2(row,k*50.))*3.)*.12; float on=step(-.86+ind,u.x)*step(u.x,-.86+ind+len)*step(.38,fract((u.y+1.)*9.))*step(.18,h2(vec2(row+9.,k*9.))); vec3 code=tint*(on*.95+.012); em=h2(c+5.)<.30?screen(l.xy)*1.0:code; } else em=screen(l.xy)*(uScene>6.5?1.5*uLit:1.5); }
  else if(m<4.5){ alb=uScene>6.5?vec3(0):vec3(.006,.007,.009); ro=.16; }
  else if(m<5.5){ vec2 g=((uScene>2.5&&uScene<6.5)||(uScene>8.5&&uScene<9.5)?p.xy:p.xz)*26.; float tr=smoothstep(.44,.48,abs(fract(g.x+floor(g.y*.35)*.5)-.5))*step(.4,h2(floor(g*vec2(.22,.5))))+smoothstep(.44,.48,abs(fract(g.y)-.5))*step(.62,h2(floor(g*vec2(.12,1.))+7.)); float pad=step(length(fract(g*.5)-.5),.16)*step(.72,h2(floor(g*.5)+3.)); alb=mix(vec3(.006,.022,.026),vec3(.55,.33,.14),clamp(tr*.35+pad,0.,1.)); ro=.32; spec=mix(.05,.8,clamp(tr*.3+pad,0.,1.)); }
  else if(m<6.5){ alb=uScene>2.5?vec3(.026,.027,.031):vec3(.022,.023,.026); ro=.34; }
  else if(m<7.5){ alb=vec3(.93,.50,.30); ro=.26; spec=1.; }
  else if(m<8.5){ alb=vec3(.035,.036,.04); ro=.5; }
  else if(m<9.5){ float w=dot(n,vec3(.3,.9,.4))*2.+p.x*2.2+p.z*1.6; vec2 g=floor(p.xz*28.); alb=mix(vec3(.5),.5+.5*cos(6.2832*(w+vec3(0,.36,.68))),.7)*(.35+.65*h2(g)); ro=.14; spec=1.; }
  else if(m>16.5){ alb=vec3(.006); ro=.06; float y=p.y-1.70; em=vec3(1.,.86,.62)*3.2*smoothstep(.016,.004,abs(y-.02))*smoothstep(.17,.13,abs(p.x))+vec3(.5,.7,1.)*.02; }
  else if(m>15.5){ alb=vec3(.005); ro=.07; }
  else if(m>14.5){ // the planet of the front page, small: dark, with its streets lit
    vec2 u=vec2(atan(n.z,n.x),asin(clamp(n.y,-1.,1.)))*6.; alb=vec3(.012,.016,.03); ro=.22; spec=.05;
    vec3 q=n*2.3+4.; float shore=.5+.5*sin(q.x*2.1+1.7*sin(q.y*2.3+q.z))*cos(q.z*2.4+1.3*sin(q.x*1.9)); float land=smoothstep(.40,.62,shore+.22*(h2(floor(u*2.))-.5));
    float lit=0.; for(int i=0;i<3;i++){ float k=2.2*pow(1.9,float(i)); vec2 g=u*k,e=abs(fract(g)-.5); vec2 a=vec2(floor(g.x+.5),floor(g.y*.3)),b=vec2(floor(g.x*.3),floor(g.y+.5))+31.; lit+=(smoothstep(.45,.495,e.x)*step(.45,h2(a))*h2(a+5.)+smoothstep(.45,.495,e.y)*step(.45,h2(b))*h2(b+5.))*(1.1-.25*float(i)); }
    em=vec3(1.,.66,.30)*lit*land*2.6+vec3(1.,.62,.28)*land*.07+vec3(.004,.012,.045)*(1.-land); em*=.35+.9*uGlow; }
  else if(m>13.5){ alb=uScene>11.5&&uScene<12.5?vec3(.17,.18,.20):vec3(.46,.48,.52); ro=.26; spec=.07; }
  else if(m>12.5){ alb=vec3(.3,.5,.05); em=vec3(.56,1.,.06)*(.12+5.*uGlow); }
  else if(m>11.5){ alb=vec3(.028,.029,.033); ro=.28; spec=.09; }
  else if(m>10.5){ alb=vec3(0); em=uScene>5.5?vec3(1.,.52,.20)*6.:vec3(1.,.82,.58)*13.; }
  else { alb=vec3(.012); ro=.22; vec2 f=fract(p.xz),e=min(f,1.-f); float s=min(e.x,e.y); float along=e.x<e.y?p.z:p.x; float lane=e.x<e.y?floor(p.x+.5):floor(p.z+.5); float on=pow(fract(along*.16+h2(vec2(lane,e.x<e.y?1.:2.))*7.),5.);
    float w=smoothstep(.012,.006,abs(s-.02)); em=(vec3(1.,.56,.22)*.35+vec3(.84,1.,.42)*on*4.)*w; }
}
vec3 cosine(vec3 n){ float a=6.2832*rnd(),z=2.*rnd()-1.; return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999); }
void main(){
  st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uSeed)*26699u; rnd(); rnd();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*uSize)/uSize.y;
  vec3 ro_,ta; float fov,ap,fd;
  if(uScene>6.5){ ro_=uEye; ta=uAim; fov=uLens.x; ap=uLens.y; fd=uLens.z; }
  else if(uScene>5.5){ ro_=vec3(-1.5,2.4,7.6); ta=vec3(-.35,.85,0.); fov=1.62; ap=.02; fd=6.6; }
  else if(uScene>4.5){ ro_=vec3(-5.5,7.6,17.); ta=vec3(-1.2,.2,-7.); fov=1.95; ap=.06; fd=20.; }
  else if(uScene>3.5){ ro_=vec3(-1.5,1.6,7.6); ta=vec3(-.30,.92,0.); fov=1.95; ap=.025; fd=6.7; }
  else if(uScene<.5){ ro_=vec3(-3.7,2.0,6.6); ta=vec3(-.05,.80,-.35); fov=2.75; ap=.02; fd=7.4; }
  else if(uScene<1.5){ ro_=vec3(-4.6,4.0,6.6); ta=vec3(0.,.66,.05); fov=2.2; ap=.012; fd=8.2; }
  else if(uScene>2.5){ ro_=vec3(-1.5,2.2,7.6); ta=vec3(-.30,.72,.2); fov=1.72; ap=.03; fd=7.6; }
  else { ro_=vec3(.35,1.25,5.2); ta=vec3(.9,.02,0.); fov=1.7; ap=.035; fd=4.6; }
  vec3 f=normalize(ta-ro_),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
  vec3 rd=normalize(f*fov+uv.x*r+uv.y*u); vec3 fp=ro_+rd*fd/dot(rd,f); float la=6.2832*rnd(),lr=sqrt(rnd())*ap; vec3 o=ro_+(r*cos(la)+u*sin(la))*lr; vec3 d=normalize(fp-o);
  bool mirror=false; vec3 L=vec3(0),th=vec3(1); outAlb=vec4(0,0,0,1); outNor=vec4(0,0,0,1);
  for(int b=0;b<4;b++){
    float t=0.,m=0.; bool hit=false;
    for(int i=0;i<170;i++){ vec2 h=map(o+d*t); if(h.x<.0004+.00012*t){ hit=true; m=h.y; break; } t+=h.x; if(t>(uScene>4.5&&uScene<5.5?90.:34.)) break; }
    if(!hit){ vec3 e=env(d); if(b==0) e=uScene>4.5&&uScene<5.5?vec3(.12,.24,.62)*.10*exp(-abs(d.y+.02)*26.):uScene>1.5&&uScene<2.5?vec3(.02,.04,.10)*smoothstep(-.1,.25,d.y)+vec3(1.,.62,.36)*1.6*exp(-abs(d.y)*16.)*exp(-pow((d.x-.42)*3.2,2.))+vec3(.16,.34,1.)*.35*exp(-abs(d.y)*12.):vec3(0); if(mirror) e=vec3(0); L+=th*e; break; }
    vec3 p=o+d*t, n=nor(p,.0006); vec3 alb,em; float ro,sp; surf(p,m,n,alb,ro,sp,em); if(m>14.5&&m<15.5) em+=vec3(.16,.42,1.)*pow(1.-max(0.,dot(-d,n)),4.)*1.5*(.35+.9*uGlow); if(b==0){ outAlb=vec4(min(alb+min(em,1.),1.),1.); outNor=vec4(n,1.); }
    L+=th*min(em,vec3(b==0?9.:4.));
    mirror=uScene>6.5&&m>3.5&&m<4.5; float fr=sp>.5?1.:sp+(1.-sp)*pow(1.-max(0.,dot(-d,n)),5.);
    if(uScene>11.5&&uScene<12.5&&b==0) th*=exp(-max(0.,t-4.)*.16);
    if(uScene>4.5&&uScene<5.5&&b==0) th*=exp(-max(0.,t-26.)*.022);
    if(uScene>1.5&&uScene<2.5) { float fog=exp(-t*.055); th*=fog; }
    if(rnd()<max(fr,.12)){ float pr=max(fr,.12); vec3 rf=reflect(d,n); rf=normalize(rf+(cosine(n)-rf*0.)*ro*ro*1.5); if(dot(rf,n)<0.) rf=reflect(d,n); d=rf; th*=(sp>.5?alb:vec3(1.))*fr/pr; }
    else { d=cosine(n); th*=alb*(1.-fr)/(1.-max(fr,.12)); }
    o=p+n*.0016; if(max(th.x,max(th.y,th.z))<.004) break;
  }
  outColor=vec4(min(L,vec3(uScene<.5?2.2:3.)),1.);
}
