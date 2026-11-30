import { useEffect, useRef, useState } from "react";

/**
 * Homepage hero intro, desktop only, on every load.
 *
 * Seven large trade objects (two swimming fish, a chrome wrench, a
 * screwdriver, a cordless drill, a copper pipe elbow and an HVAC fan) fly in
 * from different depths, spiral into the hub, melt together like liquid
 * chrome and set as the glass "E". As it sets, the tools spin back out of it
 * and settle into a slow, tilted orbit, revolving around the E for as long
 * as the hero is on screen. Everything is generated in code: no model files,
 * textures or images are downloaded.
 *
 * Built as one raymarched fragment shader (signed distance fields with smooth
 * union) rather than a Three.js scene: there is no 3D library to download,
 * the morph is a real geometric blend instead of a crossfade, and every
 * per-object transform is computed once per frame on the CPU and passed in
 * as uniforms. After the intro the crisp static emblem image carries the E
 * and this canvas draws only the orbiting tools (using the E for depth, so a
 * tool behind it is seen through the glass). The canvas adapts its resolution
 * to the GPU, caps the orbit at 60fps, and stops rendering while the hero is
 * off screen.
 */

export const MORPH_TOTAL = 5.2; // seconds
/** Canvas box (36% of the web) over the 26% the scene was framed for. */
const FOVK = 36 / 26;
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
uniform float uDrop;     // radius of the liquid-chrome droplet the tools sink into
uniform float uOrbit;    // 1 once the tools have left the E and revolve around it
uniform float uEVis;     // how much of the glass E this canvas draws (the image takes over)
uniform float uHi;       // index of the tool in the spotlight
uniform float uHiAmt;    // how lit the spotlight is (0..1)
const float FOVK=${FOVK.toFixed(6)}; // canvas width over the width the scene was framed for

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
// The brand emblem as frosted glass panels: a spine of five stacked cells
// (three level with the arms, two filling the gaps) and three arms, each a
// thin glass slab separated by a hairline, so every panel gets its own
// luminous outline. Rects are (centre xy, half size xy) in emblem space.
#define EP0 vec4(-0.3275, 0.3605,0.148,0.1275)
#define EP1 vec4(-0.3275, 0.1685,0.148,0.0545)
#define EP2 vec4(-0.3275,-0.011, 0.148,0.115)
#define EP3 vec4(-0.3275,-0.171, 0.148,0.035)
#define EP4 vec4(-0.3275,-0.3505,0.148,0.1345)
#define EP5 vec4( 0.15525, 0.3605,0.32475,0.1275)
#define EP6 vec4( 0.14975,-0.011, 0.31925,0.115)
#define EP7 vec4( 0.15525,-0.3505,0.32475,0.1345)
const float EZ=0.032, ER=0.012;
float pan(vec3 p, vec4 r){return sdBox(p-vec3(r.xy,0.),vec3(r.zw,EZ),ER);}
float pan2(vec2 p, vec4 r){vec2 q=abs(p-r.xy)-r.zw+ER;return length(max(q,0.))+min(max(q.x,q.y),0.)-ER;}
float sdE(vec3 p){
  float d=min(pan(p,EP0),pan(p,EP1));
  d=min(d,min(pan(p,EP2),pan(p,EP3)));
  d=min(d,min(pan(p,EP4),pan(p,EP5)));
  return min(d,min(pan(p,EP6),pan(p,EP7)));
}
// 2D distance to the nearest panel outline, on the front face.
float sdE2(vec2 p){
  float d=min(pan2(p,EP0),pan2(p,EP1));
  d=min(d,min(pan2(p,EP2),pan2(p,EP3)));
  d=min(d,min(pan2(p,EP4),pan2(p,EP5)));
  return min(d,min(pan2(p,EP6),pan2(p,EP7)));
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
// A smooth mercury droplet that swells at the hub, so the tools sink into
// liquid instead of crumpling into each other. Its surface carries a slow
// ripple that dies away as it sets.
float sdDrop(vec3 p){
  if(uDrop<=0.) return 1e9;
  float rip=sin(p.x*9.+uT*5.)*sin(p.y*8.-uT*4.)*sin(p.z*7.+uT*3.);
  return length(p)-uDrop+rip*0.012*smoothstep(0.,0.4,uDrop)*(1.-uM);
}
float objs(vec3 p){
  float d=sdDrop(p);
  for(int i=0;i<7;i++){ d=smin(d,objD(i,uC[i],uR[i],p),uK); }
  return d;
}
float map(vec3 p){
  if(uM>=0.999) return sdE(uER*p);
  float d=objs(p);
  if(uM<=0.) return d;
  float e=sdE(uER*p);
  return mix(smin(d,e,0.3*(1.-uM)+0.02),e,uM);
}
// The orbiting tools: separate solid objects, no liquid blending.
float mapT(vec3 p){
  float d=1e9;
  for(int i=0;i<7;i++){ d=min(d,objD(i,uC[i],uR[i],p)); }
  return d;
}
vec3 normalT(vec3 p){
  const vec2 k=vec2(1.,-1.); const float h=0.0008;
  return normalize(k.xyy*mapT(p+k.xyy*h)+k.yyx*mapT(p+k.yyx*h)+k.yxy*mapT(p+k.yxy*h)+k.xxx*mapT(p+k.xxx*h));
}
float aoT(vec3 p, vec3 n){
  float o=0.,s=1.;
  for(int i=1;i<4;i++){float h=0.015*float(i);o+=(h-mapT(p+n*h))*s;s*=0.7;}
  return clamp(1.-3.*o,0.,1.);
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
// Product-shot studio: near-black room, a large key soft box, two long strip
// lights that draw clean highlight lines down polished metal, and a crimson
// rim from behind. High contrast is what makes chrome read as expensive.
vec3 env(vec3 r){
  vec3 c=mix(vec3(0.012,0.006,0.008),vec3(0.13,0.09,0.1),smoothstep(-0.2,0.9,r.y));
  c+=vec3(0.5,0.46,0.47)*exp(-pow(r.y*9.,2.))*0.8;
  c+=vec3(1.,0.97,0.95)*2.2*smoothstep(0.86,0.96,dot(r,normalize(vec3(0.55,0.7,0.45))));
  // vertical strip, left
  c+=vec3(1.)*1.5*exp(-pow((r.x+0.62)*14.,2.))*smoothstep(-0.1,0.5,r.z)*smoothstep(-0.7,0.2,r.y);
  // horizontal strip, high
  c+=vec3(1.,0.98,0.97)*1.1*exp(-pow((r.y-0.42)*16.,2.))*smoothstep(-0.2,0.6,r.z);
  c+=crimson()*0.9*smoothstep(0.55,0.97,dot(r,normalize(vec3(0.,0.2,-1.))));
  c+=crimson()*0.18*smoothstep(0.,1.,-r.y);
  return c;
}
// Filmic tone curve (ACES fit): rolls off hot highlights instead of clipping.
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);}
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
  // One restrained palette: polished chrome, black gunmetal, brand crimson
  // and a single warm copper. No toy colours.
  if(i==0||i==6){
    vec3 fq=fishBend(q,i==0?0.:2.1);
    // chrome belly, deep crimson back, fine scale texture
    vec3 back=i==0?vec3(0.42,0.04,0.07):vec3(0.16,0.13,0.14);
    vec3 alb=mix(vec3(0.92,0.92,0.94),back,smoothstep(-0.02,0.14,fq.y));
    alb*=0.93+0.07*(0.5+0.5*sin(fq.x*90.)*sin(fq.y*90.));
    float f=pow(1.-clamp(dot(n,v),0.,1.),2.);
    vec3 col=metal(alb,n,v,rd,0.12)*ao+crimson()*f*0.18;
    float eye=smoothstep(0.035,0.025,length(fq.xy-vec2(0.38,0.05)));
    float lat=smoothstep(0.01,0.,abs(fq.y-0.02+fq.x*0.03))*step(fq.x,0.3);
    return mix(col,vec3(0.01),eye)+vec3(1.,0.9,0.9)*lat*0.18;
  }
  if(i==1) return metal(vec3(0.96,0.95,0.94),n,v,rd,0.02)*ao;
  if(i==2){
    if(q.x<-0.07){
      // black handle with a crimson band
      float band=step(-0.36,q.x)*step(q.x,-0.24);
      return plastic(mix(vec3(0.03,0.03,0.035),crimson()*0.85,band),n,v,rd,ao);
    }
    return metal(vec3(0.92),n,v,rd,0.02)*ao;
  }
  if(i==3){
    if(q.x>0.29) return metal(vec3(0.9),n,v,rd,0.03)*ao;
    if(q.y<-0.27||(q.y<0.06&&q.x<0.02)) return metal(vec3(0.16,0.16,0.18),n,v,rd,0.35)*ao;
    return plastic(vec3(0.03,0.03,0.035),n,v,rd,ao)+crimson()*0.12*smoothstep(0.08,0.0,abs(q.y-0.17));
  }
  if(i==4) return metal(vec3(0.98,0.62,0.44),n,v,rd,0.06)*ao;
  float hub=step(length(q.xy),0.09)*step(abs(q.z),0.06);
  return mix(metal(vec3(0.3,0.3,0.33),n,v,rd,0.18),metal(crimson(),n,v,rd,0.1),hub)*ao;
}

// Frosted glass (glassmorphism): each panel is a faint, see-through white
// fill with fine line texture, a soft glow just inside its edges and a crisp
// luminous outline. The thin slab walls catch the light as bright edges.
// Returns premultiplied colour + alpha, so whatever is behind (the red web)
// shows through the glass.
vec4 glassE(vec3 p, vec3 n, vec3 v, vec3 rd){
  vec3 ep=uER*p;
  vec3 en=uER*n;
  float face=smoothstep(0.85,0.98,abs(en.z));
  float s=sdE2(ep.xy);
  float line=exp(-pow(s/0.005,2.))+exp(-abs(s)/0.014)*0.28;
  float inner=exp(min(s,0.)/0.04)*step(s,0.002);
  // gap cells of the spine sit a touch dimmer, as in the brand mark
  float gapc=step(ep.x,-0.17)*(step(abs(ep.y-0.1685),0.06)+step(abs(ep.y+0.171),0.04));
  float grad=clamp(0.55+0.45*ep.y-0.25*ep.x,0.,1.);
  float scan=0.5+0.5*sin(ep.y*540.);
  float spine=step(ep.x,-0.17);
  float fill=0.09+0.11*grad+0.035*scan+0.13*spine-0.06*gapc;
  float fr=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 l=normalize(vec3(0.55,0.75,0.5));
  float sp=pow(clamp(dot(n,normalize(l+v)),0.,1.),120.);
  float sweep=exp(-pow((ep.x+ep.y*0.45-uSweep)*5.,2.))*0.3*face;
  float a=face*(fill+inner*0.18+line*0.95)+(1.-face)*0.55+fr*0.15+sp*0.5+sweep;
  // Light theme: the pale page needs deeper crimson glass to hold its shape.
  a=clamp(a*(uLight>0.5?1.45:1.),0.,1.);
  vec3 tint=uLight>0.5?vec3(0.62,0.05,0.1):vec3(1.,0.97,0.97);
  return vec4(tint*a,a);
}

float hash(float n){return fract(sin(n)*43758.5453);}

void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;
  // The canvas box is 36% of the web, wider than the 26% the scene was
  // framed for, so the orbit has room. Widening the field of view by the same
  // ratio keeps the E at exactly the same size and perspective on screen.
  vec2 uq=uv*FOVK;
  vec3 ro=uCam;
  vec3 fw=normalize(-ro);
  vec3 rt=normalize(cross(fw,vec3(0.,1.,0.)));
  vec3 up=cross(rt,fw);
  vec3 rd=normalize(fw+(uq.x*rt+uq.y*up)*0.72);

  float t=0.; float hit=0.; float glow=0.; float tEnd=14.;
  // Once only the E is left, march just the rays that can reach it.
  if(uM>=0.999){
    float b=dot(ro,rd), h=b*b-(dot(ro,ro)-0.7);
    if(h<0.){ tEnd=-1.; } else { h=sqrt(h); t=max(-b-h,0.); tEnd=-b+h; }
  }
  // Shorter steps while the droplet blends into the E: a linear blend of two
  // distance fields over-estimates distance, which showed as dark seams.
  float stepK=mix(0.8,0.55,smoothstep(0.,0.2,uM)*(1.-smoothstep(0.85,1.,uM)));
  for(int i=0;i<140;i++){
    if(t>tEnd) break;
    vec3 p=ro+rd*t;
    float d=map(p);
    glow+=1./(1.+d*d*900.);
    if(d<0.0009*t){hit=1.;break;}
    t+=d*stepK;
  }

  vec3 col=vec3(0.); float a=0.;
  if(hit>0.5){
    vec3 p=ro+rd*t; vec3 n=calcNormal(p); vec3 v=-rd;
    float ao=calcAO(p,n);
    vec3 c=vec3(0.);
    if(uGlass<0.999){
      vec3 objc=vec3(0.); float ws=0.;
      if(uDrop>0.){
        float dd=max(length(p)-uDrop,0.0005);
        float w=1./(dd*dd*dd*dd);
        objc+=metal(vec3(0.97,0.95,0.96),n,v,rd,0.02)*w; ws+=w;
      }
      for(int i=0;i<7;i++){
        float di=max(objD(i,uC[i],uR[i],p),0.0005);
        float w=1./(di*di*di*di);
        objc+=objColor(i,uC[i],uR[i],p,n,v,rd,ao)*w; ws+=w;
      }
      c=mix(objc/ws,metal(vec3(0.97,0.95,0.96),n,v,rd,0.02),uChrome);
      c+=crimson()*pow(1.-clamp(dot(n,v),0.,1.),3.)*0.22;
      c=aces(mix(c,vec3(0.03,0.005,0.01),smoothstep(4.,11.,t)*0.6)*1.1);
    }
    vec4 g=uGlass>0.001?glassE(p,n,v,rd):vec4(0.);
    col=mix(c,g.rgb,uGlass);
    a=mix(1.,g.a,uGlass);
  }

  // ---- the tools revolving around the E ----
  // Marched only inside the orbit's bounding sphere. The closest approach of
  // each ray gives sub-pixel coverage, so silhouettes come out smooth rather
  // than stair-stepped.
  vec3 tc=vec3(0.); float tcov=0.; float tT=1e9;
  if(uOrbit>0.5){
    float b=dot(ro,rd), h=b*b-(dot(ro,ro)-3.4);
    if(h>0.){
      h=sqrt(h);
      float tt=max(-b-h,0.), tb=-b+h;
      float best=1e9, tbest=tt; float th=0.;
      for(int i=0;i<110;i++){
        vec3 p=ro+rd*tt;
        float d=mapT(p);
        float r=d/tt;
        if(r<best){best=r;tbest=tt;}
        if(d<0.0005*tt){th=1.;tbest=tt;break;}
        tt+=d*0.9;
        if(tt>tb) break;
      }
      float ang=0.72*FOVK/uRes.y;
      tcov=th>0.5?1.:1.-smoothstep(0.15*ang,1.25*ang,best);
      if(tcov>0.002){
        vec3 p=ro+rd*tbest; vec3 n=normalT(p); vec3 v=-rd;
        float ao=aoT(p,n);
        vec3 objc=vec3(0.); float ws=0.; float wh=0.;
        for(int i=0;i<7;i++){
          float di=max(objD(i,uC[i],uR[i],p),0.0005);
          float w=1./(di*di*di*di);
          objc+=objColor(i,uC[i],uR[i],p,n,v,rd,ao)*w; ws+=w;
          if(abs(float(i)-uHi)<0.5) wh=w;
        }
        // Small tools on a dark web need a clear edge to read at a glance:
        // a crimson rim plus a soft white edge light and a touch more exposure.
        float fr=pow(1.-clamp(dot(n,v),0.,1.),3.);
        // The tool in the spotlight gets a brighter edge light while its
        // caption is up: a quiet cue, not a glow.
        float hl=(wh/ws)*uHiAmt;
        vec3 c=objc/ws+crimson()*fr*0.5+vec3(1.,0.92,0.92)*pow(fr,1.4)*(0.32+0.55*hl);
        tc=aces(c*(1.4+0.25*hl)); tT=tbest;
      }
    }
  }

  // Composite: the glass E (only the share this canvas still draws) and the
  // tools, in depth order. A tool behind the E is seen through the glass.
  vec3 eC=col*uEVis; float eA=a*uEVis;
  if(tcov>0.002){
    if(hit>0.5&&t<tT){
      float through=(1.-a)*tcov;
      col=eC+tc*through; a=eA+through;
    } else {
      col=tc*tcov+eC*(1.-tcov); a=tcov+eA*(1.-tcov);
    }
  } else { col=eC; a=eA; }

  // embers drifting in the air, pulled into the hub as the objects merge
  float pull=smoothstep(2.3,3.6,uT);
  vec3 em=vec3(0.);
  for(int i=0;i<20;i++){
    float fi=float(i);
    vec3 pp=vec3(hash(fi*1.7)*2.-1.,hash(fi*3.1)*2.-1.,hash(fi*5.3)*2.-1.)*vec3(1.6,1.2,1.4);
    pp+=vec3(sin(uT*0.7+fi),cos(uT*0.5+fi*1.3),sin(uT*0.4+fi*0.7))*0.25;
    pp*=1.-pull*0.92;
    vec3 op=pp-ro; float tp=dot(op,rd);
    if(tp<0.||(hit>0.5&&tp>t)) continue;
    float dd=length(op-rd*tp);
    float sz=0.007+0.008*hash(fi*7.7);
    em+=mix(crimson(),vec3(1.,0.85,0.8),hash(fi*9.1))*(sz*sz/(dd*dd+sz*sz*0.25))*0.5*(0.6+0.4*sin(uT*4.+fi));
  }
  em*=1.-smoothstep(3.8,4.6,uT);

  // The moment the E sets: a soft flash behind it and one crimson ring
  // rolling out across the web. Both are gone well before the hand-off.
  float st=uT-4.05;
  float flash=exp(-st*st*22.)*step(-0.6,st);
  float rp=clamp(st,0.,1.);
  float rr=mix(0.1,0.46,1.-pow(1.-rp,3.));
  float ring=exp(-pow((length(uq)-rr)*90.,2.))*(1.-rp)*(1.-rp)*step(0.,st);
  vec3 fx=crimson()*ring*0.7+mix(crimson(),vec3(1.,0.85,0.85),0.4)*exp(-length(uq)*9.)*flash*0.45*(1.-a);

  float halo=clamp(glow*0.012,0.,1.)*(1.-hit)*uEVis;
  // The glow around the shape turns from crimson to a soft white bloom as the
  // glass E forms, like light leaking from the panel edges.
  vec3 haloC=mix(crimson()*0.8,(uLight>0.5?vec3(0.72,0.1,0.14):vec3(1.,0.95,0.95))*0.35,uGlass);
  col=col+haloC*halo+em+fx;
  float alpha=clamp(a+halo*mix(0.8,0.35,uGlass)+length(em)*0.8+ring*0.9+flash*exp(-length(uq)*9.)*0.45,0.,1.);
  // Soft circular vignette: the scene lives around the E and dissolves at the edge.
  float edge=smoothstep(0.5,0.38,length(uv));
  gl_FragColor=vec4(col*edge,alpha*edge);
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
  // Every path is wound into one vortex around the view axis, so the tools
  // spiral in together instead of arriving on straight lines.
  const swirl = (i % 2 ? 1 : -1) * 0.9 * (1 - u) * (1 - u);
  const p0 = bez(f.from, f.via, [0, 0, 0], u);
  const cs = Math.cos(swirl);
  const sn = Math.sin(swirl);
  const pos: V3 = [p0[0] * cs - p0[1] * sn, p0[0] * sn + p0[1] * cs, p0[2]];
  // Shrink as they arrive, then sink into the droplet.
  const scale =
    T < f.start ? 0.0001 : lerp(f.size, 0.55, smooth(0.7, 1, u)) * (1 - 0.55 * smooth(2.9, 3.4, T));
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

// ---------- the orbit: the tools come back out and revolve around the E ----
export const EMERGE = 4.05; // the E sets (flash + ring) and the tools spin out
// A true circle on screen, tipped back only slightly (~9°) for a hint of
// depth. Its centre is lifted by exactly what perspective takes away from the
// far (top) side, so the gap between the tools and the E is even all round.
const ORBIT_R = 1.32; // clear of the E's corners (half diagonal 0.69) with a tool's length to spare
const ORBIT_SIZE = 0.64; // each tool about two thirds of the E's width
const ORBIT_PERIOD = 22; // seconds per revolution: calm, never busy
const ORBIT_TILT = 0.15;
const CAM_Z = 5.06; // camera distance once the intro has settled
const ORBIT_LIFT = (() => {
  const dz = ORBIT_R * Math.tan(ORBIT_TILT);
  const kFar = CAM_Z / (CAM_Z + dz);
  const kNear = CAM_Z / (CAM_Z - dz);
  return (ORBIT_R * (kNear - kFar)) / (kNear + kFar);
})();
// Order around the ring, by tool index (0 fish, 1 wrench, 2 screwdriver,
// 3 drill, 4 copper pipe, 5 HVAC fan, 6 fish): fish, wrench, fan, drill,
// fish, screwdriver, pipe. The two fish never sit side by side, with the HVAC
// fan midway between them and the plumbing tools across the ring.
const SLOT = [0, 1, 5, 3, 6, 2, 4];
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

/** Point on the ring for angle th, at fraction r of its full size. */
const ringPoint = (th: number, r: number): V3 => {
  const x = r * ORBIT_R * Math.cos(th);
  const y = r * ORBIT_R * Math.sin(th);
  return [x, y + r * ORBIT_LIFT, -y * Math.tan(ORBIT_TILT)];
};

function orbitState(i: number, T: number) {
  // Staggered emergence: each tool spins out of the E a beat after the last.
  const e = easeOutCubic((T - EMERGE - i * 0.08) / 1.4);
  const th =
    (SLOT[i] * Math.PI * 2) / N + ((T - EMERGE) * Math.PI * 2) / ORBIT_PERIOD - (1 - e) * 1.4;
  const r = (0.08 + 0.92 * e) * (1 + 0.025 * Math.sin(T * 0.9 + i * 1.7));
  const p = ringPoint(th, r);
  const pos: V3 = [p[0], p[1] + 0.022 * Math.sin(T * 1.1 + i * 2.3), p[2]];
  const a = ringPoint(th + 0.01, r);
  const tangent: V3 = [a[0] - p[0], a[1] - p[1], a[2] - p[2]];
  const swim = FLIGHTS[i].swim;
  // Each tool travels nose-first along the ring and stays broadside to the
  // viewer, rocking gently, so its silhouette is readable all the way round.
  const rock = swim ? Math.sin(T * 1.3 + i) * 0.25 : Math.sin(T * 0.7 + i * 1.9) * 0.42;
  const rot = lookAlong(tangent, rock);
  return { pos, scale: Math.max(0.0001, ORBIT_SIZE * e), rot };
}

// ---------- the spotlight: one tool at a time gets a caption ----------
/** One short, honest line per tool, tied to the trades Ethixweb serves. */
export const TOOL_CAPTIONS = [
  { name: "Fishing guides", line: "Charter calendars, booked solid." },
  { name: "Wrench", line: "A plumber's everyday essential." },
  { name: "Screwdriver", line: "On every tech's belt, every job." },
  { name: "Cordless drill", line: "Where every install begins." },
  { name: "Copper pipe", line: "The backbone of every plumbing run." },
  { name: "HVAC fan", line: "Comfort in every season." },
  { name: "Marine & fishing", line: "From the dock to page one." },
] as const;

// The stage is the bottom of the ring: its front, where the tools are
// largest, and the open space between the hero's lower badges ("Map Pack
// ranking" on the left, "Revenue tracked" on the right). With seven tools on
// a 22s revolution one passes it about every 3s, so each takes its turn in
// order without any timers.
const STAGE = -1.4;
const SPOT_FROM = 6.4; // once every tool has settled into the orbit
const TAU = Math.PI * 2;
const wrapPi = (a: number) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

export function spotlight(T: number) {
  if (T < SPOT_FROM) return { i: 0, amt: 0 };
  let i = 0;
  let best = Infinity;
  for (let k = 0; k < N; k++) {
    const th = (SLOT[k] * TAU) / N + ((T - EMERGE) * TAU) / ORBIT_PERIOD;
    const d = Math.abs(wrapPi(th - STAGE));
    if (d < best) {
      best = d;
      i = k;
    }
  }
  // Full for ~1.7s around the stage, easing in and out over ~0.6s each side,
  // with a short rest between captions (tools are 0.9 rad apart).
  return { i, amt: (1 - smooth(0.22, 0.4, best)) * smooth(SPOT_FROM, SPOT_FROM + 0.8, T) };
}

/** Tool i on the canvas, as fractions of the canvas box, plus its radius. */
export function toolOnScreen(i: number, T: number) {
  const s = orbitState(i, T);
  const depth = frameUniforms(T).cam[2] - s.pos[2];
  const k = 1 / (depth * 0.72 * FOVK);
  return { x: 0.5 + s.pos[0] * k, y: 0.5 - s.pos[1] * k, r: s.scale * 0.5 * k };
}

/** Ease out with a small overshoot, for the E settling into place. */
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c1 = 1.3;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// Resting pose of the E: square to the viewer, like the brand mark. The
// static emblem image (emblem-hero-3d.webp) is a render of this exact frame,
// so the hand-off from canvas to image is invisible.
export const E_REST_Y = 0;
export const E_REST_X = 0;

function frameUniforms(T: number) {
  const cam = easeInOut(T / 4.4);
  const eF = easeOutBack(easeInOut((T - 3.0) / 1.25));
  return {
    cam: [lerp(-0.9, 0, cam), lerp(0.35, 0, cam), lerp(7.2, 5.06, cam)] as V3,
    k: smooth(2.3, 3.2, T) * 0.45,
    // Fully the E by the time the tools leave it, so they never blend back in.
    m: smooth(3.15, EMERGE, T),
    chrome: smooth(2.5, 3.1, T),
    glass: smooth(3.5, 4.2, T),
    er: mul(ry(lerp(-1.2, E_REST_Y, eF)), rx(lerp(0.45, E_REST_X, eF))),
    sweep: lerp(-1.6, 1.8, smooth(4.05, 5.0, T)),
    drop: 0.46 * smooth(2.3, 3.1, T),
  };
}

/** Sets every uniform for time T. Exported for the preview harness. */
export function setFrameUniforms(
  gl: WebGLRenderingContext,
  loc: (n: string) => WebGLUniformLocation | null,
  T: number,
) {
  const u = frameUniforms(T);
  // The shader's clock wraps after the intro, by a whole number of 2π so the
  // fan spin and fish tail stay continuous, and float precision never drifts.
  const W = 12;
  gl.uniform1f(loc("uT"), T < W ? T : W + ((T - W) % (Math.PI * 2)));
  gl.uniform1f(loc("uOrbit"), T >= EMERGE ? 1 : 0);
  gl.uniform1f(loc("uEVis"), 1 - smooth(HANDOFF_AT, MORPH_TOTAL, T));
  const sp = spotlight(T);
  gl.uniform1f(loc("uHi"), sp.i);
  gl.uniform1f(loc("uHiAmt"), sp.amt);
  gl.uniform3f(loc("uCam"), u.cam[0], u.cam[1], u.cam[2]);
  gl.uniform1f(loc("uK"), u.k);
  gl.uniform1f(loc("uM"), u.m);
  gl.uniform1f(loc("uChrome"), u.chrome);
  gl.uniform1f(loc("uGlass"), u.glass);
  gl.uniform1f(loc("uSweep"), u.sweep);
  gl.uniform1f(loc("uDrop"), u.drop);
  gl.uniformMatrix3fv(loc("uER"), false, new Float32Array(u.er));
  const rots: number[] = [];
  const cs: number[] = [];
  for (let i = 0; i < N; i++) {
    const s = T >= EMERGE ? orbitState(i, T) : objectState(i, T);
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
  // Scene clock, kept across effect re-runs (theme switch), so the orbit
  // carries on where it was instead of replaying the intro.
  const clock = useRef(0);
  // Spotlight caption: positioned straight from the frame loop through refs
  // (no React render per frame); only the text changes through state, once
  // per tool, while the caption is faded out.
  const [cap, setCap] = useState(0);
  const capWrap = useRef<HTMLDivElement>(null);
  const capLine = useRef<SVGLineElement>(null);
  const capDot = useRef<SVGCircleElement>(null);
  const capChip = useRef<HTMLDivElement>(null);
  const capShown = useRef(-1);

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
    let stopObserving = () => {};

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
      let scale = Math.min(window.devicePixelRatio || 1, 2);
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

      const placeCaption = (T: number) => {
        const wrap = capWrap.current;
        if (!wrap) return;
        const sp = spotlight(T);
        wrap.style.opacity = String(sp.amt);
        if (sp.amt <= 0.001) return;
        if (capShown.current !== sp.i) {
          capShown.current = sp.i;
          setCap(sp.i);
        }
        const t = toolOnScreen(sp.i, T);
        // Leader runs outward from the E's centre through the tool.
        const dx = t.x - 0.5;
        const dy = t.y - 0.5;
        const dl = Math.hypot(dx, dy) || 1;
        const ux = dx / dl;
        const uy = dy / dl;
        const x1 = t.x + ux * (t.r + 0.012);
        const y1 = t.y + uy * (t.r + 0.012);
        const x2 = t.x + ux * (t.r + 0.075);
        const y2 = t.y + uy * (t.r + 0.075);
        capLine.current?.setAttribute("x1", String(x1 * 100));
        capLine.current?.setAttribute("y1", String(y1 * 100));
        capLine.current?.setAttribute("x2", String(x2 * 100));
        capLine.current?.setAttribute("y2", String(y2 * 100));
        capDot.current?.setAttribute("cx", String(x1 * 100));
        capDot.current?.setAttribute("cy", String(y1 * 100));
        const chip = capChip.current;
        if (chip) {
          chip.style.left = `${x2 * 100}%`;
          chip.style.top = `${y2 * 100}%`;
          // Below the tool the chip hangs from the leader and reads to the
          // right; elsewhere it sits beside the leader's end.
          chip.style.transform =
            uy > 0.7
              ? "translate(-14px,4px)"
              : ux >= 0
                ? "translate(6px,-50%)"
                : "translate(calc(-100% - 6px),-50%)";
        }
      };

      let last = 0;
      let lastDraw = 0;
      let slow = 0;
      let crawl = 0;
      let frames = 0;
      let started = false;
      let handed = false;
      const frame = (now: number) => {
        if (dead) return;
        // Advance by real time, but never more than 50ms a frame: a hiccup
        // slows the scene for a moment instead of skipping part of it.
        const dt = last ? now - last : 16;
        last = now;
        if (frames > 0) clock.current += Math.min(dt, 50) / 1000;
        const T = clock.current;
        frames++;
        raf = requestAnimationFrame(frame);
        // The slow orbit needs no more than 60fps: on 120Hz screens every
        // other frame is skipped, halving the GPU work while it runs on.
        if (T > MORPH_TOTAL && now - lastDraw < 15) return;
        lastDraw = now;
        // Step resolution down only for sustained slowness: one-off hitches
        // while the page is still loading must not cost sharpness for good.
        slow = frames > 60 && dt > 26 ? slow + 1 : 0;
        if (slow >= 8 && scale > 0.45) {
          scale = Math.max(0.45, scale * 0.72);
          slow = 0;
          size();
        }
        // Still crawling at the lowest resolution: hand back to the static E.
        if (scale <= 0.45 && dt > 90 && ++crawl >= 6) {
          // Cross-fade back to the static E rather than cutting out.
          cancelAnimationFrame(raf);
          cb.current.onHandoff();
          setFading(true);
          window.setTimeout(() => cb.current.onEnd(), 450);
          return;
        }
        setFrameUniforms(gl, loc, T);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        placeCaption(T);
        // During the intro the canvas draws the E itself; from the hand-off
        // the static image carries the E and the canvas keeps the tools.
        if (!started && T < HANDOFF_AT) {
          started = true;
          cb.current.onStart();
        }
        if (!handed && T >= HANDOFF_AT) {
          handed = true;
          cb.current.onHandoff();
        }
      };

      // Run only while the hero is on screen: scrolled away, nothing renders.
      let visible = true;
      const io = new IntersectionObserver(([entry]) => {
        if (dead) return;
        const now = entry.isIntersecting;
        if (now === visible) return;
        visible = now;
        cancelAnimationFrame(raf);
        if (visible) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(canvas);
      stopObserving = () => io.disconnect();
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
      stopObserving();
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
      // No loseContext() here: React can re-run this effect on the same
      // <canvas> (StrictMode, theme change), and getContext() would then hand
      // back the dead context. The context is freed with the canvas on unmount.
    };
  }, [theme]);

  const caption = TOOL_CAPTIONS[cap];
  const light = theme === "light";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute aspect-square w-[36%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-[450ms] ease-out"
      style={{ left: "calc(53.8% - 5px)", top: "45.7%", opacity: fading ? 0 : 1 }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* Spotlight caption: a hairline from the tool to a small glass chip in
        the same style as the hero's badges. */}
      <div ref={capWrap} className="absolute inset-0" style={{ opacity: 0 }}>
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100">
          <line
            ref={capLine}
            stroke={light ? "rgba(192,39,45,0.55)" : "rgba(255,200,204,0.55)"}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
          <circle ref={capDot} r={0.55} fill={light ? "rgb(192,39,45)" : "rgb(255,214,217)"} />
        </svg>
        <div
          ref={capChip}
          className="glass absolute whitespace-nowrap rounded-xl px-3.5 py-2 leading-snug"
          style={{
            // Denser than the badges' glass: the caption sits over the web's
            // brightest strands and must stay readable at a glance.
            background: light
              ? "linear-gradient(135deg, rgba(255,255,255,0.94), rgba(252,244,244,0.9))"
              : "linear-gradient(135deg, rgba(46,14,18,0.94), rgba(20,10,11,0.92))",
            boxShadow: light ? "0 6px 18px rgba(120,20,25,0.14)" : "0 8px 24px rgba(0,0,0,0.45)",
          }}
        >
          <div
            className="text-[13px] font-semibold"
            style={{ color: light ? "rgba(20,16,15,0.92)" : "rgba(255,255,255,0.94)" }}
          >
            {caption.name}
          </div>
          <div
            className="text-[12px]"
            style={{ color: light ? "rgba(20,16,15,0.7)" : "rgba(255,255,255,0.72)" }}
          >
            {caption.line}
          </div>
        </div>
      </div>
    </div>
  );
}
