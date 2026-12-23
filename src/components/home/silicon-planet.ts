/**
 * The opening picture: a world made of silicon, its circuits lit like cities,
 * at the moment the sun comes up. Drawn by one fragment shader.
 *
 * `public/home/planet-*.webp` are stills of this same shader at START_SECONDS
 * in the same framing, so the moving picture can take over from the still
 * without a jump. Change the shader or a framing, and render the stills again.
 */
export const START_SECONDS = 20;

export interface PlanetFraming {
  /** Width divided by height of the picture. */
  aspect: number;
  /** Centre of the world, as a share of the picture, from the bottom left. */
  centre: [number, number];
  /** Radius, in picture heights. */
  radius: number;
}

export const PLANET_WIDE: PlanetFraming = { aspect: 1.6, centre: [0.72, -0.89], radius: 1.46 };
export const PLANET_TALL: PlanetFraming = { aspect: 0.5, centre: [0.56, -0.18], radius: 0.66 };

export const PLANET_VERTEX = `#version 300 es
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`;

export const PLANET_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uTime; uniform vec2 uCentre; uniform float uRadius;
out vec4 outColor;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
// the pale colours of a thin film
vec3 film(float x){ return mix(vec3(.62,.66,.72),.5+.5*cos(6.2832*(x+vec3(.0,.36,.68))),.62); }
// one layer of circuitry: blocks, streets, lights that travel along the streets
vec3 circuit(vec2 p,float px,out float metal){
  vec3 glow=vec3(0.); metal=0.; float scale=1.;
  for(int o=0;o<4;o++){
    vec2 q=p*scale; float w=px*scale; float fade=smoothstep(.45,.08,w);
    if(fade<=0.) break;
    vec2 c=floor(q), f=fract(q); float h=hash(c+float(o)*17.3);
    vec2 split=vec2(.25+.5*hash(c+3.1+float(o)),.25+.5*hash(c+7.7+float(o)));
    vec2 e=min(f,1.-f); float line=min(e.x,e.y);
    float inner=h>.5?abs(f.x-split.x):abs(f.y-split.y);
    float street=smoothstep(.016+w,.004,line)*.9+smoothstep(.012+w,.003,inner)*.6;
    float block=step(.62,hash(c*1.7+float(o)*3.));
    metal+=fade*(street*.5+block*.22)/float(o+1);
    float along=h>.5?q.y:q.x; float lane=h>.5?c.x:c.y;
    float run=fract(along*.13+hash(vec2(lane,float(o)))*9.-uTime*(.018+.03*hash(vec2(lane,4.))));
    float pulse=pow(run,26.)*smoothstep(.02+w,.0,inner);
    float town=fbm(c/scale*.21+5.3); float busy=pow(smoothstep(.40,.78,town+.16*(hash(c+2.9)-.5)),1.7);
    vec3 lamp=mix(vec3(1.,.62,.30),vec3(1.,.90,.74),hash(c+21.));
    float window=step(.86-.25*busy,hash(floor(q*5.)+5.))*smoothstep(.9,.2,w*5.)*(1.-street);
    glow+=fade*busy*(lamp*(street*(o==0?.26:.40)*step(.3,h)+(o>1?window*.34:0.))+vec3(.84,1.,.42)*pulse*2.6);
    scale*=3.7;
  }
  return glow;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-uCentre*uSize)/uSize.y;
  float R=uRadius, d=length(uv); vec3 sun=normalize(vec3(.20,.98,-1.9));
  vec3 col=vec3(0.);
  // stars: few bright, many faint
  for(int k=0;k<2;k++){ float cell=(k==0?9.:23.)*uSize.y/900.; vec2 s=gl_FragCoord.xy/cell, sc=floor(s); vec2 at=vec2(hash(sc+float(k)*31.),hash(sc.yx+71.)); float b=hash(sc+13.7);
    col+=smoothstep(k==0?.10:.055,.0,length(fract(s)-.15-.7*at))*vec3(.82,.88,1.)*pow(b,k==0?26.:9.)*(.8+.2*sin(uTime*.6+b*800.)); }
  vec2 dir=uv/d; float toSun=max(0.,dot(dir,normalize(sun.xy)));
  if(d<R){
    float z=sqrt(R*R-d*d); vec3 n=vec3(uv,z)/R;
    float a=uTime*.0045; float ti=-.62;
    vec3 m=n; m.yz=mat2(cos(ti),-sin(ti),sin(ti),cos(ti))*m.yz; m.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*m.xz;
    // cube-like unfolding keeps the streets straight near the middle of the view
    vec2 p=vec2(atan(m.x,m.z),m.y/ (.35+length(m.xz)) *1.7)*13.;
    float px=13./(R*uSize.y)/max(.06,n.z);
    float metal; vec3 lights=circuit(p,px,metal);
    float light=dot(n,sun); float day=smoothstep(-.02,.42,light);
    // die grid of the wafer
    vec2 die=abs(fract(p*.5)-.5); float saw=smoothstep(.47+px,.5,max(die.x,die.y));
    // a wafer splits light: colour turns with the angle between sun, grid and eye
    vec3 hv=normalize(sun+vec3(0,0,1)); float g1=dot(n,hv);
    float ph=dot(dir,normalize(sun.xy))*1.5-light*1.9+.16*fbm(p*.3)+hash(floor(p*.5))*.07;
    vec3 rainbow=film(ph); float facing=smoothstep(-.03,.20,light);
    vec3 silicon=mix(vec3(.055,.06,.075),vec3(.20,.21,.24),metal);
    vec3 surf=silicon*day*1.25+rainbow*facing*(.10+.75*metal)*(.35+.65*smoothstep(.0,.25,light))*.85;
    surf*=1.-saw*.6;
    float grazing=pow(1.-n.z,3.);
    col=surf+lights*(1.-smoothstep(-.12,.10,light))*1.25*smoothstep(.0,.2,n.z)*.95;
    // air above the edge, brightest beneath the sun
    float rim=pow(1.-n.z,5.);
    col+=mix(vec3(.14,.34,1.),vec3(1.,.82,.62),pow(toSun,14.))*rim*(.05+2.2*pow(toSun,3.));
    col*=mix(1.,.75,grazing);
  } else {
    float h=(d-R)/R;
    vec3 tint=mix(vec3(.10,.28,1.),vec3(1.,.80,.58),pow(toSun,22.)*exp(-h*90.));
    col+=tint*exp(-h*95.)*(.05+1.5*pow(toSun,5.));
    col+=vec3(.08,.18,.6)*exp(-h*14.)*.26*pow(toSun,5.);
  }
  // the sun itself, just coming up over the edge
  vec2 sp=normalize(sun.xy)*R*1.004; float ds=length(uv-sp);
  col+=vec3(1.,.93,.84)*(exp(-ds*70.)*2.6+.018/(ds*ds*60.+.03)*exp(-ds*3.));
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  col=pow(clamp(col,0.,1.),vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/255.;
  outColor=vec4(col,1.);
}
`;
