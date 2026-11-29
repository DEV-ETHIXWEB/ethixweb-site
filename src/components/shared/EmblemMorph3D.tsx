import { useEffect, useRef, useState } from "react";

/**
 * Homepage hero intro, desktop only, once per session.
 *
 * Seven large trade objects (two swimming fish, a chrome wrench, a
 * screwdriver, a cordless drill, a copper pipe elbow and an HVAC fan) fly in
 * from different depths, spiral into the hub, melt together like liquid
 * chrome and set as the glass "E". Everything is generated in code: no model
 * files, textures or images are downloaded.
 *
 * Built as one raymarched fragment shader (signed distance fields with smooth
 * union) rather than a Three.js scene: there is no 3D library to download,
 * the morph is a real geometric blend instead of a crossfade, and every
 * per-object transform is computed once per frame on the CPU and passed in
 * as uniforms. The canvas adapts its resolution to the GPU, renders only
 * while the intro plays, then hands back to the static emblem image and
 * frees its WebGL context.
 */

export const MORPH_TOTAL = 5.2; // seconds
const HANDOFF_AT = 4.75; // static emblem fades back in from here

const N = 7;

const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform float uLight;
uniform vec3 uCam;
uniform mat3 uR[7];
uniform vec4 uC[7];      // xyz position, w scale
uniform float uK;        // liquid blend radius
uniform float uM;        // morph into the E
uniform float uChrome;   // object materials -> liquid chrome
uniform float uGlass;    // chrome -> emblem glass
uniform mat3 uER;        // E orientation
uniform float uSweep;    // light sweep across the E

mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
float sdBox(vec3 p, vec3 b, float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdCap(vec3 p, vec3 a, vec3 b, float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdEll(vec3 p, vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdTorusZ(vec3 p, vec2 t){vec2 q=vec2(length(p.xy)-t.x,p.z);return length(q)-t.y;}
float sdCylX(vec3 p, float h, float r){vec2 d=abs(vec2(length(p.yz),p.x))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdCylZ(vec3 p, float h, float r){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float smin(float a,float b,float k){if(k<1e-4)return min(a,b);float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}

// ---------- the emblem ----------
// Proportions measured from the static emblem image (emblem-hero-3d.webp):
// 0.96:1 overall, a spine 32% wide, three full-width arms with two gaps.
float sdE(vec3 p){
  float d=sdBox(p-vec3(-0.3275,0.,0.),vec3(0.153,0.495,0.1),0.03);
  d=min(d,sdBox(p-vec3(0.,0.3605,0.),vec3(0.48,0.1325,0.1),0.03));
  d=min(d,sdBox(p-vec3(-0.004,-0.011,0.),vec3(0.473,0.12,0.1),0.03));
  d=min(d,sdBox(p-vec3(0.,-0.3505,0.),vec3(0.48,0.1395,0.1),0.03));
  return d;
}

// ---------- objects, about 1 unit long, local space ----------
vec3 fishBend(vec3 p, float ph){
  float amt=smoothstep(0.45,-0.55,p.x);
  p.z-=sin(p.x*4.5-uT*9.0+ph)*0.07*amt;
  return p;
}
float sdFish(vec3 p, float ph){
  p=fishBend(p,ph);
  float body=sdEll(p,vec3(0.5,0.2,0.1));
  float head=sdEll(p-vec3(0.26,0.01,0.),vec3(0.24,0.17,0.1));
  body=smin(body,head,0.06);
  float t1=sdBox(rotZ(0.6)*(p-vec3(-0.56,0.09,0.)),vec3(0.16,0.05,0.012),0.012);
  float t2=sdBox(rotZ(-0.6)*(p-vec3(-0.56,-0.09,0.)),vec3(0.16,0.05,0.012),0.012);
  float dorsal=sdBox(rotZ(-0.3)*(p-vec3(-0.02,0.19,0.)),vec3(0.16,0.055,0.01),0.01);
  float anal=sdBox(rotZ(0.3)*(p-vec3(-0.22,-0.15,0.)),vec3(0.09,0.04,0.008),0.008);
  float pect=sdEll(p-vec3(0.15,-0.06,0.1),vec3(0.09,0.03,0.03));
  float d=smin(body,min(t1,t2),0.06);
  d=smin(d,min(dorsal,anal),0.04);
  return smin(d,pect,0.03);
}
float sdWrench(vec3 p){
  float handle=sdBox(p-vec3(-0.05,0.,0.),vec3(0.36,0.055,0.028),0.024);
  vec3 h=p-vec3(0.4,0.,0.);
  float jaw=sdTorusZ(h,vec2(0.12,0.06));
  jaw=max(jaw,-sdBox(h-vec3(0.15,0.,0.),vec3(0.13,0.052,0.2),0.));
  float ring=sdTorusZ(p-vec3(-0.47,0.,0.),vec2(0.085,0.04));
  return smin(smin(handle,jaw,0.05),ring,0.04);
}
float sdScrew(vec3 p){
  float a=atan(p.z,p.y);
  float flute=0.008*cos(a*6.)*step(p.x,-0.12);
  float grip=sdCap(p,vec3(-0.5,0.,0.),vec3(-0.12,0.,0.),0.1)+flute;
  float collar=sdCap(p,vec3(-0.12,0.,0.),vec3(-0.06,0.,0.),0.065);
  float shaft=sdCap(p,vec3(-0.06,0.,0.),vec3(0.42,0.,0.),0.026);
  float tip=sdBox(p-vec3(0.46,0.,0.),vec3(0.05,0.034,0.008),0.006);
  return min(smin(min(grip,collar),shaft,0.03),tip);
}
float sdDrill(vec3 p){
  float body=sdBox(p-vec3(0.0,0.17,0.),vec3(0.3,0.11,0.1),0.07);
  float motor=sdCylX(p-vec3(-0.3,0.17,0.),0.05,0.1);
  float grip=sdBox(rotZ(-0.22)*(p-vec3(-0.07,-0.12,0.)),vec3(0.075,0.2,0.075),0.05);
  float batt=sdBox(p-vec3(-0.05,-0.36,0.),vec3(0.17,0.07,0.11),0.03);
  float chuck=sdCylX(p-vec3(0.36,0.17,0.),0.07,0.065);
  float bit=sdCap(p,vec3(0.42,0.17,0.),vec3(0.68,0.17,0.),0.016);
  float trig=sdBox(p-vec3(0.06,0.02,0.),vec3(0.03,0.04,0.03),0.015);
  float d=smin(body,motor,0.04);
  d=smin(d,grip,0.06); d=smin(d,batt,0.03); d=min(d,trig);
  d=smin(d,chuck,0.02);
  return min(d,bit);
}
float sdPipe(vec3 p){
  vec3 q=p-vec3(-0.1,-0.1,0.);
  float elbow=sdTorusZ(q,vec2(0.3,0.08));
  elbow=max(elbow,max(-q.x,-q.y));
  float a=sdCap(p,vec3(-0.1,0.2,0.),vec3(-0.5,0.2,0.),0.08);
  float b=sdCap(p,vec3(0.2,-0.1,0.),vec3(0.2,-0.5,0.),0.08);
  float fa=sdCylX(p-vec3(-0.42,0.2,0.),0.05,0.1);
  float fb=sdCap(p,vec3(0.2,-0.38,0.),vec3(0.2,-0.48,0.),0.1);
  return min(min(elbow,min(a,b)),min(fa,fb));
}
float sdFan(vec3 p){
  vec3 q=rotZ(uT*7.)*p;
  float sector=6.2831853/3.;
  float id=floor(atan(q.y,q.x)/sector+0.5);
  q=rotZ(-id*sector)*q;
  float blade=sdEll(rotX(0.45)*(q-vec3(0.27,0.,0.)),vec3(0.23,0.1,0.012));
  float hub=sdCylZ(p,0.05,0.085);
  float guard=sdTorusZ(p,vec2(0.52,0.02));
  float strut=sdBox(p,vec3(0.52,0.012,0.012),0.01);
  return min(min(smin(hub,blade,0.03),guard),strut);
}

float sdObj(int i, vec3 q){
  if(i==0) return sdFish(q,0.);
  if(i==1) return sdWrench(q);
  if(i==2) return sdScrew(q);
  if(i==3) return sdDrill(q);
  if(i==4) return sdPipe(q);
  if(i==5) return sdFan(q);
  return sdFish(q,2.1);
}

// World-space distance to object i, with a bounding-sphere skip.
// (WebGL1 only allows uniform arrays to be indexed by a loop counter, so the
// caller does the indexing and passes the object's transform in.)
float objD(int i, vec4 C, mat3 R, vec3 p){
  float bs=length(p-C.xyz)-0.8*C.w;
  if(bs>0.45) return bs;
  return sdObj(i,(R*(p-C.xyz))/C.w)*C.w;
}
float objs(vec3 p){
  float d=1e9;
  for(int i=0;i<7;i++){ d=smin(d,objD(i,uC[i],uR[i],p),uK); }
  return d;
}
float map(vec3 p){
  float d=objs(p);
  if(uM<=0.) return d;
  float e=sdE(uER*p);
  return mix(smin(d,e,0.3*(1.-uM)+0.02),e,uM);
}
vec3 calcNormal(vec3 p){
  const vec2 k=vec2(1.,-1.); const float h=0.0012;
  return normalize(k.xyy*map(p+k.xyy*h)+k.yyx*map(p+k.yyx*h)+k.yxy*map(p+k.yxy*h)+k.xxx*map(p+k.xxx*h));
}
float calcAO(vec3 p, vec3 n){
  float o=0.,s=1.;
  for(int i=1;i<5;i++){float h=0.03*float(i);o+=(h-map(p+n*h))*s;s*=0.7;}
  return clamp(1.-2.5*o,0.,1.);
}

// ---------- lighting ----------
vec3 crimson(){ return uLight>0.5?vec3(0.85,0.16,0.2):vec3(0.95,0.11,0.15); }
// Studio: dark room, a key soft box, a fill strip, a crimson rim from behind.
vec3 env(vec3 r){
  vec3 c=mix(vec3(0.02,0.01,0.012),vec3(0.2,0.15,0.16),smoothstep(-0.3,0.8,r.y));
  c+=vec3(0.55,0.5,0.5)*exp(-pow(r.y*7.,2.));
  c+=vec3(1.,0.96,0.94)*1.6*smoothstep(0.88,0.97,dot(r,normalize(vec3(0.55,0.7,0.45))));
  c+=vec3(1.)*0.8*smoothstep(0.9,0.985,dot(r,normalize(vec3(-0.7,0.25,0.65))));
  c+=crimson()*1.4*smoothstep(0.35,0.95,dot(r,normalize(vec3(0.,0.2,-1.))));
  c+=crimson()*0.25*smoothstep(0.,1.,-r.y);
  return c;
}
vec3 metal(vec3 base, vec3 n, vec3 v, vec3 rd, float rough){
  vec3 r=normalize(mix(reflect(rd,n),n,rough));
  float f=pow(1.-clamp(dot(n,v),0.,1.),5.);
  return env(r)*(base+(1.-base)*f);
}
vec3 plastic(vec3 alb, vec3 n, vec3 v, vec3 rd, float ao){
  vec3 l=normalize(vec3(0.55,0.75,0.5));
  float dif=clamp(dot(n,l),0.,1.);
  float sp=pow(clamp(dot(n,normalize(l+v)),0.,1.),60.);
  float f=0.04+0.96*pow(1.-clamp(dot(n,v),0.,1.),5.);
  return alb*(0.12+0.9*dif)*ao+env(reflect(rd,n))*f*0.8+vec3(sp)*0.6;
}

vec3 objColor(int i, vec4 C, mat3 R, vec3 p, vec3 n, vec3 v, vec3 rd, float ao){
  vec3 q=(R*(p-C.xyz))/C.w;
  if(i==0||i==6){
    vec3 fq=fishBend(q,i==0?0.:2.1);
    vec3 back=i==0?vec3(0.14,0.27,0.38):vec3(0.34,0.22,0.1);
    vec3 alb=mix(vec3(0.86,0.88,0.9),back,smoothstep(-0.05,0.12,fq.y));
    alb*=0.9+0.1*(0.5+0.5*sin(fq.x*70.)*sin(fq.y*70.));
    float f=pow(1.-clamp(dot(n,v),0.,1.),2.);
    vec3 irid=0.5+0.5*cos(6.28*(f*0.8+vec3(0.,0.33,0.67)));
    vec3 col=mix(plastic(alb,n,v,rd,ao),metal(alb*0.9+0.1,n,v,rd,0.25),0.45)+irid*f*0.25;
    float eye=smoothstep(0.035,0.025,length(fq.xy-vec2(0.38,0.05)));
    float lat=smoothstep(0.012,0.,abs(fq.y-0.02+fq.x*0.03))*step(fq.x,0.3);
    return mix(col,vec3(0.02),eye)+crimson()*lat*0.25;
  }
  if(i==1) return metal(vec3(0.95,0.93,0.9),n,v,rd,0.05)*ao;
  if(i==2){
    if(q.x<-0.07){
      vec3 h=mix(vec3(0.78,0.06,0.08),vec3(0.98,0.78,0.1),step(q.x,-0.44));
      return plastic(h,n,v,rd,ao);
    }
    return metal(vec3(0.9),n,v,rd,0.04)*ao;
  }
  if(i==3){
    if(q.x>0.29) return metal(vec3(0.85),n,v,rd,0.08)*ao;
    if(q.y<-0.27||(q.y<0.06&&q.x<0.02)) return plastic(vec3(0.05,0.05,0.06),n,v,rd,ao);
    return plastic(vec3(0.82,0.07,0.1),n,v,rd,ao);
  }
  if(i==4) return metal(vec3(0.96,0.6,0.42),n,v,rd,0.12)*ao;
  float hub=step(length(q.xy),0.09)*step(abs(q.z),0.06);
  return mix(metal(vec3(0.82,0.84,0.88),n,v,rd,0.3),plastic(vec3(0.07),n,v,rd,ao),hub)*ao;
}

vec3 glassE(vec3 p, vec3 n, vec3 v, vec3 rd){
  vec3 ep=uER*p;
  // Colours sampled from the static emblem so the hand-off is seamless.
  vec3 top=vec3(0.86,0.62,0.62), bot=vec3(0.74,0.43,0.43), spine=vec3(0.84,0.68,0.68);
  vec3 base=mix(bot,top,clamp(ep.y+0.5,0.,1.));
  base=mix(base,mix(spine*0.94,spine,clamp(ep.y+0.5,0.,1.)),step(ep.x,-0.175));
  float cosT=clamp(dot(n,v),0.,1.);
  float f=0.04+0.96*pow(1.-cosT,5.);
  vec3 l=normalize(vec3(0.55,0.75,0.5));
  float sp=pow(clamp(dot(n,normalize(l+v)),0.,1.),90.);
  vec3 body=base*(0.97+0.13*clamp(dot(n,l),0.,1.));
  vec3 col=mix(body,env(reflect(rd,n))*0.6+base*0.5,f*0.7)+vec3(sp)*0.45;
  col+=vec3(1.,0.94,0.95)*exp(-pow((ep.x+ep.y*0.45-uSweep)*5.,2.))*0.55*cosT;
  return col;
}

float hash(float n){return fract(sin(n)*43758.5453);}

void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;
  vec3 ro=uCam;
  vec3 fw=normalize(-ro);
  vec3 rt=normalize(cross(fw,vec3(0.,1.,0.)));
  vec3 up=cross(rt,fw);
  vec3 rd=normalize(fw+(uv.x*rt+uv.y*up)*0.72);

  float t=0.; float hit=0.; float glow=0.;
  for(int i=0;i<110;i++){
    vec3 p=ro+rd*t;
    float d=map(p);
    glow+=1./(1.+d*d*900.);
    if(d<0.0009*t){hit=1.;break;}
    t+=d*0.8;
    if(t>14.) break;
  }

  vec3 col=vec3(0.); float a=0.;
  if(hit>0.5){
    vec3 p=ro+rd*t; vec3 n=calcNormal(p); vec3 v=-rd;
    float ao=calcAO(p,n);
    vec3 c;
    if(uGlass>0.999){
      c=glassE(p,n,v,rd);
    } else {
      vec3 objc=vec3(0.); float ws=0.;
      for(int i=0;i<7;i++){
        float di=max(objD(i,uC[i],uR[i],p),0.0005);
        float w=1./(di*di*di*di);
        objc+=objColor(i,uC[i],uR[i],p,n,v,rd,ao)*w; ws+=w;
      }
      c=mix(objc/ws,metal(vec3(0.97,0.95,0.96),n,v,rd,0.02),uChrome);
      c=mix(c,glassE(p,n,v,rd),uGlass);
    }
    c+=crimson()*pow(1.-clamp(dot(n,v),0.,1.),3.)*0.35*(1.-uGlass);
    col=mix(c,vec3(0.03,0.005,0.01),smoothstep(4.,11.,t)*0.6);
    a=1.;
  }

  // embers drifting in the air, pulled into the hub as the objects merge
  float pull=smoothstep(2.3,3.6,uT);
  vec3 em=vec3(0.);
  for(int i=0;i<26;i++){
    float fi=float(i);
    vec3 pp=vec3(hash(fi*1.7)*2.-1.,hash(fi*3.1)*2.-1.,hash(fi*5.3)*2.-1.)*vec3(1.6,1.2,1.4);
    pp+=vec3(sin(uT*0.7+fi),cos(uT*0.5+fi*1.3),sin(uT*0.4+fi*0.7))*0.25;
    pp*=1.-pull*0.92;
    vec3 op=pp-ro; float tp=dot(op,rd);
    if(tp<0.||(hit>0.5&&tp>t)) continue;
    float dd=length(op-rd*tp);
    float sz=0.012+0.012*hash(fi*7.7);
    em+=mix(crimson(),vec3(1.,0.8,0.75),hash(fi*9.1))*(sz*sz/(dd*dd+sz*sz*0.25))*0.55*(0.6+0.4*sin(uT*4.+fi));
  }
  em*=1.-smoothstep(3.8,4.6,uT);

  float halo=clamp(glow*0.012,0.,1.)*(1.-hit);
  col=col*a+crimson()*halo*0.8+em;
  float alpha=clamp(a+halo*0.8+length(em)*0.8,0.,1.);
  // Soft circular vignette: the scene lives around the E and dissolves at the edge.
  float edge=smoothstep(0.5,0.34,length(uv));
  gl_FragColor=vec4(pow(col,vec3(mix(0.92,1.,uGlass)))*edge,alpha*edge);
}
`;

// ---------- CPU side: per-frame animation ----------

type V3 = [number, number, number];
type M3 = number[]; // column-major, like GLSL mat3

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bez = (a: V3, b: V3, c: V3, t: number): V3 => {
  const u = 1 - t;
  return [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]) as V3;
};
const mul = (a: M3, b: M3): M3 => {
  const r = new Array<number>(9).fill(0);
  for (let c = 0; c < 3; c++)
    for (let row = 0; row < 3; row++)
      for (let k = 0; k < 3; k++) r[c * 3 + row] += a[k * 3 + row] * b[c * 3 + k];
  return r;
};
const rx = (a: number): M3 => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
const ry = (a: number): M3 => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const rz = (a: number): M3 => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
const transpose = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
/** World-to-local rotation that points local +x along `dir` (a fish facing where it swims). */
const lookAlong = (dir: V3, roll: number): M3 => {
  const x = norm(dir);
  const z = norm(cross(x, Math.abs(x[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]));
  const y = cross(z, x);
  return mul(rx(roll), transpose([...x, ...y, ...z]));
};

type Flight = { from: V3; via: V3; start: number; size: number; swim?: boolean; spin: V3 };

// Entry points sit at or behind the frame edges, some near the camera, so
// objects sweep in large and from different depths.
const FLIGHTS: Flight[] = [
  {
    from: [-1.87, 0.39, 2.03],
    via: [-1.0, 0.75, 0.9],
    start: 0.0,
    size: 1.7,
    swim: true,
    spin: [0, 0, 0],
  },
  { from: [1.95, 1.33, 0.94], via: [1.1, 0.85, 0.3], start: 0.1, size: 1.5, spin: [0.9, 1.4, 0.6] },
  {
    from: [1.72, -1.48, 1.56],
    via: [1.0, -0.9, 0.7],
    start: 0.3,
    size: 1.45,
    spin: [1.3, 0.7, 1.1],
  },
  {
    from: [-2.03, -1.17, 0.78],
    via: [-1.15, -0.8, 0.2],
    start: 0.15,
    size: 1.6,
    spin: [0.6, 1.1, 0.4],
  },
  {
    from: [0.23, 1.87, -0.47],
    via: [0.15, 1.15, -0.2],
    start: 0.4,
    size: 1.45,
    spin: [1.0, 0.5, 0.9],
  },
  {
    from: [-0.31, -1.87, -0.94],
    via: [-0.15, -1.15, -0.4],
    start: 0.25,
    size: 1.4,
    spin: [0.4, 0.9, 0.3],
  },
  {
    from: [2.11, 0.12, 2.18],
    via: [1.25, 0.2, 1.0],
    start: 0.5,
    size: 1.3,
    swim: true,
    spin: [0, 0, 0],
  },
];
const ARRIVE = 3.45; // every object reaches the hub here

function objectState(i: number, T: number) {
  const f = FLIGHTS[i];
  const u = easeInOut((T - f.start) / (ARRIVE - f.start));
  const pos = bez(f.from, f.via, [0, 0, 0], u);
  const scale = T < f.start ? 0.0001 : lerp(f.size, 0.5, smooth(0.7, 1, u));
  let rot: M3;
  if (f.swim) {
    const ahead = bez(f.from, f.via, [0, 0, 0], clamp01(u + 0.02));
    const dir: V3 = [ahead[0] - pos[0], ahead[1] - pos[1], ahead[2] - pos[2]];
    rot = lookAlong(Math.hypot(...dir) > 1e-5 ? dir : [1, 0, 0], Math.sin(T * 1.3 + i) * 0.25);
  } else {
    const k = 1 - smooth(2.6, 3.4, T) * 0.7; // tumbling slows as they meet
    rot = mul(
      mul(ry(T * f.spin[1] * k + i), rx(T * f.spin[0] * k + i * 0.7)),
      rz(T * f.spin[2] * k + i),
    );
  }
  return { pos, scale, rot };
}

function frameUniforms(T: number) {
  const cam = easeInOut(T / 4.4);
  const eF = easeInOut((T - 3.0) / 1.5);
  return {
    cam: [lerp(-0.9, 0, cam), lerp(0.35, 0, cam), lerp(7.2, 5.06, cam)] as V3,
    k: smooth(2.4, 3.5, T) * 0.5,
    m: smooth(3.1, 4.15, T),
    chrome: smooth(2.55, 3.25, T),
    glass: smooth(3.5, 4.3, T),
    er: mul(ry(lerp(-1.0, 0, eF)), rx(lerp(0.4, 0, eF))),
    sweep: lerp(-1.6, 1.8, smooth(4.05, 5.0, T)),
  };
}

/** Sets every uniform for time T. Exported for the preview harness. */
export function setFrameUniforms(
  gl: WebGLRenderingContext,
  loc: (n: string) => WebGLUniformLocation | null,
  T: number,
) {
  const u = frameUniforms(T);
  gl.uniform1f(loc("uT"), T);
  gl.uniform3f(loc("uCam"), u.cam[0], u.cam[1], u.cam[2]);
  gl.uniform1f(loc("uK"), u.k);
  gl.uniform1f(loc("uM"), u.m);
  gl.uniform1f(loc("uChrome"), u.chrome);
  gl.uniform1f(loc("uGlass"), u.glass);
  gl.uniform1f(loc("uSweep"), u.sweep);
  gl.uniformMatrix3fv(loc("uER"), false, new Float32Array(u.er));
  const rots: number[] = [];
  const cs: number[] = [];
  for (let i = 0; i < N; i++) {
    const s = objectState(i, T);
    rots.push(...s.rot);
    cs.push(s.pos[0], s.pos[1], s.pos[2], s.scale);
  }
  gl.uniformMatrix3fv(loc("uR[0]"), false, new Float32Array(rots));
  gl.uniform4fv(loc("uC[0]"), new Float32Array(cs));
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export default function EmblemMorph3D({
  theme,
  onStart,
  onHandoff,
  onEnd,
}: {
  theme: string;
  /** First frame is on screen: the static emblem can step aside. */
  onStart: () => void;
  /** The 3D E has settled: bring the static emblem back underneath. */
  onHandoff: () => void;
  /** Done (or WebGL unavailable): unmount. */
  onEnd: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cb = useRef({ onStart, onHandoff, onEnd });
  cb.current = { onStart, onHandoff, onEnd };
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const bail = () => cb.current.onEnd();
    if (!canvas) return bail();
    const gl = canvas.getContext("webgl", {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) return bail();

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return bail();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    // Compile off the main thread where the browser supports it, so a slow
    // driver never freezes the page; until it's ready the static E stays up.
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    let raf = 0;
    let dead = false;
    let buf: WebGLBuffer | null = null;

    const begin = () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (import.meta.env.DEV)
          console.warn(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
        return bail();
      }
      gl.useProgram(prog);
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const cache = new Map<string, WebGLUniformLocation | null>();
      const loc = (n: string) => {
        if (!cache.has(n)) cache.set(n, gl.getUniformLocation(prog, n));
        return cache.get(n) ?? null;
      };
      gl.uniform1f(loc("uLight"), theme === "light" ? 1 : 0);

      // Adaptive resolution: start sharp, step down if the GPU can't keep up.
      let scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const size = () => {
        const w = Math.max(1, Math.round(canvas.clientWidth * scale));
        const h = Math.max(1, Math.round(canvas.clientHeight * scale));
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(loc("uRes"), w, h);
      };
      size();

      // Warm-up draw at 1x1 so any remaining driver work happens off-screen,
      // then start the clock on the next frame.
      gl.viewport(0, 0, 1, 1);
      setFrameUniforms(gl, loc, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      size();

      let T = 0;
      let last = 0;
      let slow = 0;
      let crawl = 0;
      let frames = 0;
      let handed = false;
      const frame = (now: number) => {
        if (dead) return;
        // Advance by real time, but never more than 50ms a frame: a hiccup
        // slows the scene for a moment instead of skipping part of it.
        const dt = last ? now - last : 16;
        last = now;
        if (frames > 0) T += Math.min(dt, 50) / 1000;
        frames++;
        if (frames > 3 && dt > 26) slow++;
        if (slow >= 3 && scale > 0.45) {
          scale = Math.max(0.45, scale * 0.72);
          slow = 0;
          size();
        }
        // Still crawling at the lowest resolution: hand back to the static E.
        if (scale <= 0.45 && dt > 90 && ++crawl >= 6) {
          // Cross-fade back to the static E rather than cutting out.
          cb.current.onHandoff();
          setFading(true);
          window.setTimeout(() => cb.current.onEnd(), 450);
          return;
        }
        setFrameUniforms(gl, loc, Math.min(T, MORPH_TOTAL));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (frames === 1) cb.current.onStart();
        if (!handed && T >= HANDOFF_AT) {
          handed = true;
          cb.current.onHandoff();
          setFading(true);
        }
        if (T >= MORPH_TOTAL) return cb.current.onEnd();
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(() => (raf = requestAnimationFrame(frame)));
    };

    const waitReady = () => {
      if (dead) return;
      if (parallel && !gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) {
        raf = requestAnimationFrame(waitReady);
        return;
      }
      begin();
    };
    raf = requestAnimationFrame(waitReady);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute aspect-square w-[26%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-[450ms] ease-out"
      style={{ left: "calc(53.8% - 5px)", top: "45.7%", opacity: fading ? 0 : 1 }}
    />
  );
}
