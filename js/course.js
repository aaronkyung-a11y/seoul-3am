/* 코스: 실제 서울 도로 중심선을 따라 노면, 보도, 난간, 가로등, 터널, 표지판을 짓는다 */
import * as T from './three.min.js';
import { W, makeMat, structGeo, LAYER } from './world.js';
import { U, cur } from './env.js';
import { Build, PAT } from './solid.js';
export const C = { on: null, grp: null, chunks: [], blink: [] };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mod = (a, n) => ((a % n) + n) % n;
export const LAMP = 34; // 가로등 간격(m)

/* ---------- 중심선 ---------- */
export function prep(J) {
  const n = J.x.length, L = J.loop, tx = new Float64Array(n), tz = new Float64Array(n), kp = new Float64Array(n), gr = new Float64Array(n), S = new Float64Array(n + 1); let s = 0;
  for (let i = 0; i < n; i++) { const a = L ? (i + n - 1) % n : Math.max(0, i - 1), b = L ? (i + 1) % n : Math.min(n - 1, i + 1), dx = J.x[b] - J.x[a], dz = J.z[b] - J.z[a], l = Math.hypot(dx, dz) || 1; tx[i] = dx / l; tz[i] = dz / l; gr[i] = (J.y[b] - J.y[a]) / l; S[i] = s; const q = (i + 1) % n; s += (i < n - 1 || L) ? Math.hypot(J.x[q] - J.x[i], J.z[q] - J.z[i]) : 0; } S[n] = s;
  const r = new Float64Array(n); for (let i = 0; i < n; i++) { const a = L ? (i + n - 1) % n : Math.max(0, i - 1), b = L ? (i + 1) % n : Math.min(n - 1, i + 1); r[i] = (tx[i] * (tz[b] - tz[a]) - tz[i] * (tx[b] - tx[a])) / (2 * J.ds); }
  for (let i = 0; i < n; i++) { let v = 0, w = 0; for (let q = -4; q <= 4; q++) { const j = L ? mod(i + q, n) : clamp(i + q, 0, n - 1), g = 5 - Math.abs(q); v += r[j] * g; w += g; } kp[i] = v / w; } // + 오른쪽 굽이
  J.n = n; J.tx = tx; J.tz = tz; J.kap = kp; J.gr = gr; J.S = S; J.len = s; J.jd = new Float32Array(n).fill(999);
  for (const [c, w] of J.jn) for (let q = -30; q <= 30; q++) { const i = L ? mod(c + q, n) : c + q; if (i < 0 || i >= n) continue; J.jd[i] = Math.min(J.jd[i], Math.abs(q) * J.ds - w); }
  return J;
}
export const RUN = 420; // 도착선 뒤에 남겨 두는 길: 여기서 속도를 줄여 멈춘다
const O = () => ({ x: 0, y: 0, z: 0, tx: 0, tz: 1, h: 8, k: 0, g: 0, kap: 0, jd: 99, wl: 3, wr: 3, i: 0 });
export function at(J, s, o = O()) { // 진행 거리 s의 도로 상태
  const n = J.n; if (J.loop) s = mod(s, J.len); else s = clamp(s, 0, J.len - .01); let f = s / J.ds, i = Math.min(n - (J.loop ? 1 : 2), f | 0); f = clamp(f - i, 0, 1); const j = (i + 1) % n;
  const m = (a) => a[i] + (a[j] - a[i]) * f; o.x = m(J.x); o.y = m(J.y); o.z = m(J.z); o.tx = m(J.tx); o.tz = m(J.tz); const l = Math.hypot(o.tx, o.tz) || 1; o.tx /= l; o.tz /= l; o.h = m(J.h); o.g = m(J.gr); o.kap = m(J.kap); o.jd = m(J.jd); o.k = J.k[i]; o.wl = m(J.wl); o.wr = m(J.wr); o.i = i; return o;
}
export function lanes(J, h) { // 차로: [가운데 lat, 방향]
  const L = []; if (J.two && h > 6.8) { const n = Math.max(1, Math.floor((h - .5) / 3.15)), w = (h - .5) / n; for (let i = 0; i < n; i++) { L.push([w * (i + .5) + .15, 1]); L.push([-w * (i + .5) - .15, -1]); } } else { const n = Math.max(2, Math.floor(2 * (h - .7) / 3.3)), w = 2 * (h - .7) / n; for (let i = 0; i < n; i++) L.push([-(h - .7) + w * (i + .5), 1]); } return L;
}

/* ---------- 재질 ---------- */
const SSR = /* glsl */`
uniform sampler2D uPrev;uniform highp sampler2D uPrevD;uniform mat4 uPVP;uniform vec3 uPcam;uniform vec2 uPnf;uniform float uSsr,uWet,uTail;uniform vec4 uCarP;uniform vec3 uCarD;
float lz(float z){return uPnf.x*uPnf.y/(uPnf.y-z*(uPnf.y-uPnf.x));}
// 지난 화면을 되쏘아 젖은 노면에 비친 거리 풍경을 찾는다
vec4 ssr(vec3 p,vec3 r,float j){
  if(uSsr<.5)return vec4(0);
  float t=.9+j*.9,k=1.62;vec4 o=vec4(0);
  for(int i=0;i<11;i++){
    vec4 c=uPVP*vec4(p-uPcam+r*t,1.);if(c.w<.2)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;
    float z=lz(textureLod(uPrevD,u,0.).r),d=c.w-z;
    if(d>0.&&d<t*.55+1.2){vec2 e=smoothstep(vec2(0),vec2(.08,.06),u)*smoothstep(vec2(0),vec2(.08,.06),1.-u);return vec4(min(textureLod(uPrev,u,0.).rgb,vec3(5.)),e.x*e.y);}
    if(z>2200.&&i>8){vec2 e=smoothstep(vec2(0),vec2(.08),u)*smoothstep(vec2(0),vec2(.08),1.-u);return vec4(min(textureLod(uPrev,u,0.).rgb,vec3(3.5)),e.x*e.y);}
    t*=k;k*=1.03;}
  return o;}
vec3 head(vec3 p,vec3 n){ // 전조등과 미등이 비추는 자리
  vec3 d=p-uCarP.xyz;float a=dot(d,uCarD),l=length(d);vec3 s=vec3(-uCarD.z,0.,uCarD.x);float b=dot(d,s);
  float f=smoothstep(1.4,6.,a)*exp(-a*.022)*exp(-pow(b/(1.5+a*.23),2.))*uCarP.w*(.35+.65*max(0.,dot(n,-d/max(l,.1))+.25));
  float q=smoothstep(-1.6,-3.,a)*exp(-(a*a*.045+b*b*.10))*uTail;return vec3(1.,.95,.86)*f*2.6+vec3(1.,.035,.02)*q*1.5;}
`;
const LAMPS = /* glsl */`
// 가로등 웅덩이: 두 줄로 선 등을 (진행거리, 좌우) 좌표에서 바로 더한다
vec3 pools(float s,float lat,float h,float kd,vec3 lc){
  float sp=${LAMP}.,q=(fract(s/sp)-.5)*sp,o=max(h-1.2,3.),v=0.;
  for(int i=-1;i<=1;i++){float a=q+float(i)*sp;for(int k=0;k<2;k++){float b=lat-(k==0?o:-o);float d2=a*a+b*b+72.;v+=72.*8.5/(d2*sqrt(d2));}}
  return lc*(v*v*.62+v*.22)*kd;}
`;
export function materials() {
  const M = W.mats;
  M.crd = makeMat({
    po: -4, u: { uLc: { value: new T.Vector3(1, .72, .42) }, uTwo: { value: 1 }, uEnd: { value: 1e9 } },
    vs: `in vec3 aN;in vec4 aR;in vec4 aZ;out vec3 vP;out vec3 vN;out vec4 vR;out vec3 vZ;flat out float vk;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=aN;vR=aR;vZ=aZ.xyz;vk=aZ.w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fs: SSR + LAMPS + `in vec3 vP;in vec3 vN;in vec4 vR;in vec3 vZ;flat in float vk;uniform vec3 uLc;uniform float uTwo,uEnd; // vR: s,lat,h,교차로까지 / vZ: 구역,높이,폭
float ln(float d,float w,float p){return clamp((w-abs(d))/p+.5,0.,1.)*min(1.,w*2./p);}
void main(){
  float s=vR.x,lat=vR.y,h=vR.z,jd=vR.w,zn=vZ.x;vec3 V=normalize(uCam-vP),N=normalize(vN);float dist=distance(uCam,vP);
  float ps=max(length(vec2(dFdx(s),dFdy(s))),.002),pl=max(length(vec2(dFdx(lat),dFdy(lat))),.002);vec3 alb,em=vec3(0);float rough=.9,wet=uWet;bool tun=vk>2.5;
  float hh=.5; // 흔들지 않는다: 흔들면 젖은 길에 점무늬가 생기거나 지글거린다
  if(zn<.5){ // 노면
    vec2 q=vP.xz;float n=vn(q*.55),n2=vn(q*7.),n3=vn(vec2(lat*1.1,s*.012)+3.);
    gSn=0.;alb=vec3(.050,.051,.054)*(.72+.42*n+.26*n2)*(.82+.34*n3);
    float pt=h21(floor(vec2(s/23.,(lat+20.)/3.2)));alb*=pt>.90?.84:pt<.06?1.12:1.;            // 땜질한 자국
    float jt=vk>1.5&&vk<2.5?ln((fract(s/24.)-.5)*24.,.11,ps):0.;alb*=1.-.7*jt;                 // 다리 이음새
    bool two=uTwo>.5&&h>6.8;float m=0.;vec3 mc=vec3(.62);float x=abs(lat);
    if(jd>-.5){
      float e=two?h-.45:h-.5;m=max(m,ln(x-e,.07,pl));
      float nl,w,li;if(two){nl=max(1.,floor((h-.5)/3.15));w=(h-.5)/nl;li=(x-.15)/w;}else{nl=max(2.,floor(2.*(h-.7)/3.3));w=2.*(h-.7)/nl;li=(lat+h-.7)/w;}
      float id=floor(li+.5),lf=(li-id)*w;if(id>.5&&id<nl-.2){float ds=clamp((abs(fract(s/12.)-.5)*12.-3.5)/max(ps,.03)+.5,0.,1.);m=max(m,ln(lf,.075,pl)*ds*step(3.,jd));}
      if(two){float y=max(ln(x-.17,.07,pl),0.);mc=mix(mc,vec3(.72,.42,.03),step(x,.6));m=max(m,y*step(8.2,jd));}
      if(jd<8.4&&jd>1.&&!tun){float z=smoothstep(1.4-ps,1.4+ps,jd)*smoothstep(5.4+ps,5.4-ps,jd);float st=clamp((abs(fract(lat/.95)-.5)*.95-.24)/max(pl,.02)+.5,0.,1.);m=max(m,z*mix(st,.5,smoothstep(.3,.9,pl)));mc=mix(mc,vec3(.36),z);
        if(jd>5.4)m=max(m,ln(jd-7.4,.22,ps)*step(two?-.2:-99.,lat*1.));}
    }
    if(uSnow>.01&&!tun){ // 눈길: 바퀴 자국은 녹고 사이와 가장자리에 쌓인다
      float nl2=two?max(1.,floor((h-.5)/3.15)):max(2.,floor(2.*(h-.7)/3.3)),w2=two?(h-.5)/nl2:2.*(h-.7)/nl2,l2=two?(x-.15)/w2:(lat+h-.7)/w2;float dl=abs(l2-floor(l2+.5))*w2;
      float tr=smoothstep(.95,.25,abs(dl-(w2*.5-.78)));float pt=vn(q*.045)*.5+vn(vec2(lat*.8,s*.07))*.5;float sn=(1.-tr*.80)*smoothstep(.34,.74,pt*.75+vn(q*1.7)*.25);sn=max(sn*.40,.95*smoothstep(h-2.1,h-.5,x+vn(vec2(s*.25,3.))*.9));sn=max(sn,two?.55*smoothstep(1.1,.5,x)*pt*1.6:0.);sn*=mix(1.,.35,step(jd,0.));alb=mix(alb,vec3(.44,.48,.56),clamp(sn,0.,1.)*uSnow);m*=1.-.55*clamp(sn,0.,1.)*uSnow;
    }
    float ed=uEnd-s;if(abs(ed)<3.2){float ck=mod(floor(lat/.8)+floor(ed/.8),2.);alb=mix(alb,vec3(.7)*ck,1.);m=0.;}
    float wr=.70+.30*vn(vec2(lat*9.,s*2.));alb=mix(alb,mc,m*.80*wr);
    float snd=dot(alb,vec3(.333));float pud=smoothstep(.50,.72,vn(q*.085)*.65+vn(q*.31)*.35+uWet*.16);wet*=(.55+.45*pud);if(tun)wet*=.35;rough=mix(.85,.12,wet);if(uSnow>.01)wet*=smoothstep(.34,.08,snd);alb*=1.-.45*wet;
    vec2 g=(vec2(vn(q*2.7),vn(q*2.7+9.))-.5)*mix(.030,.006,pud);
    N=normalize(vec3(vN.x+g.x,1.,vN.z+g.y));
    vec3 lc=tun?vec3(.95,.98,1.05):uLc;float day=smoothstep(.1,.6,uNight);
    vec3 il=tun?lc*(.55+.5*pow(.5+.5*cos(s*6.2832/8.),2.)):pools(s,lat,h,11.,lc)*day;
    vec3 c=pbr(alb,max(rough,.4),0.,normalize(vN),V,vP,tun?0.:1.,tun?.2:1.)+alb*(il+head(vP,vec3(0,1,0))*2.2);
    if(uNight>.05&&!tun)c+=alb*uNight*cityL(vP)*.45;
    if(wet>.03){
      // 물막 반사: 세로로 길게 번진다
      float fr=.022+.978*pow(1.-max(dot(vec3(0,1,0),V),0.),5.);float bl=mix(.13,.030,pud);vec3 R0=reflect(-V,N);R0.y=max(R0.y,.012);vec3 e=vec3(0);
      for(int i=0;i<2;i++){vec3 R=R0;float jj=i==0?hh:1.-hh,q=(float(i)+.1+jj*.42)*.5; /* 두 번의 흔들림이 서로 지워져 점무늬가 생기지 않는다 */R.y*=1.+(q-.45)*bl*7.;R.y=max(R.y,.010);R=normalize(R);vec3 b=tun?vec3(.10,.105,.11):envCity(R,vP)*.8;vec4 r=ssr(vP+vec3(0,.03,0),R,jj*.22);e+=.5*mix(b,r.rgb,r.a);}
      c=mix(c,e,clamp(fr*wet*1.15,0.,.92));
    }
    O=vec4(tun?c:aerial(c+em,vP),1.);return;
  }
  vec3 il=tun?vec3(.95,.98,1.05)*1.1:pools(s,lat,h,8.,uLc)*smoothstep(.1,.6,uNight);
  if(zn<1.5){ // 보도와 연석
    float cb=step(abs(lat),h+.22);vec2 g=vec2(s,abs(lat)-h);float w=max(ps,pl);vec2 t=abs(fract(g/.6)-.5)*.6;float jl=clamp((.012-min(t.x,t.y))/max(w,.01)+.5,0.,1.)*smoothstep(.5,.1,w);
    vec3 pv=mix(vec3(.17,.155,.145),vec3(.22,.205,.19),h21(floor(g/.6)));float tac=step(abs(g.y-1.35),.3);pv=mix(pv,vec3(.40,.27,.05),tac*.85); // 점자 블록
    alb=mix(pv*(1.-.4*jl),vec3(.27,.265,.255),cb)*(.8+.4*vn(vP.xz*1.7));if(vZ.y<-.02)alb=vec3(.12);rough=.75-.35*wet;alb*=1.-.3*wet;
  }else if(zn<2.5){ // 콘크리트 중앙분리대, 다리 난간벽
    float v=vZ.y;alb=vec3(.30,.295,.28)*(.72+.35*vn(vec2(s*.7,v*3.)))*(.75+.35*vn(vec2(s*.05,7.)));float sm=smoothstep(.0,.35,v);alb*=.45+.55*sm;alb*=1.-.35*ln((fract(s/6.)-.5)*6.,.03,ps);
    float dr=vn(vec2(s*2.2,v*.4));alb*=.75+.35*dr;
    // 벽면 반사지(노랑·하양)
    float a=fract(s/6.);if(v>.52&&v<.66){float k=ln((a-.5)*6.,.11,ps);em+=mix(vec3(1.,.62,.08),vec3(1.),step(.5,fract(s/12.)))*k*(.5+7.*uCarP.w*exp(-dist*.012));}
    rough=.8;
  }else if(zn<3.5){ // 터널 벽
    float v=vZ.y;vec2 g=vec2(s/1.2,v/.6),t=abs(fract(g)-.5);float w=max(ps/1.2,fwidth(v)/.6);float jl=clamp((max(t.x,t.y)-.485)/max(w,.01)+.5,0.,1.);
    vec3 tl=v<1.05?vec3(.20,.21,.22):v<3.1?vec3(.60,.62,.62):vec3(.24,.24,.235);alb=mix(tl,tl*.6,jl*.7*smoothstep(.8,.2,w))*(.82+.28*vn(vec2(s*.4,v*1.5)));if(v>1.05&&v<1.35)alb=vec3(.02,.16,.48);
    float day=.5+.5*pow(.5+.5*cos(s*6.2832/8.),2.);il=vec3(.95,.98,1.05)*day*mix(.8,1.5,smoothstep(1.,4.5,v));rough=.35;
    // 벽등과 대피 유도등
    if(v>.72&&v<.86){float k=ln((fract(s/10.)-.5)*10.,.18,ps);em+=vec3(1.,.55,.06)*k*7.;}
    float ex=abs(fract(s/50.)-.5)*50.;if(ex>24.2&&v>1.9&&v<2.45)em+=vec3(.05,1.,.35)*2.2;
  }else if(zn<4.5){ // 터널 천장과 줄조명
    float x=lat/h;alb=vec3(.10,.10,.105)*(.7+.5*vn(vec2(s*.3,lat)));il*=.35;float a=(fract(s/8.)-.5)*8.;float k=ln(abs(x)-.52,.055,pl/h)*mix(ln(a,2.6,ps),.65,smoothstep(1.,5.,ps));em+=vec3(1.,1.02,1.08)*k*9.;
  }else{alb=vec3(.20,.198,.19)*(.7+.4*vn(vP.xz*.5+vP.y));}
  vec3 c=pbr(alb,rough,0.,N,V,vP,tun?0.:1.,tun?.25:1.);c+=alb*(il*(.35+.65*max(N.y,.25))+head(vP,N)*1.5);if(uNight>.05&&!tun)c+=alb*uNight*cityL(vP)*.9;
  if(zn>2.5&&zn<3.5){float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);float a=pow(.5+.5*cos((s+R.y*3.)*6.2832/8.),6.);c+=vec3(1.)*fr*a*smoothstep(.0,.5,R.y+.2)*.7;}
  O=vec4(tun?c+em:aerial(c+em,vP),1.);
}` });
  // 난간 띠: 무늬로 뚫린 울타리. 기둥이 촘촘해 스쳐 지나갈 때 속도가 보인다
  M.fence = makeMat({
    side: T.DoubleSide, tr: 1, u: { uLc: M.crd.uniforms.uLc },
    vs: `in vec3 aN;in vec4 aR;out vec3 vP;out vec3 vN;out vec4 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=aN;vR=aR;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fs: SSR + `in vec3 vP;in vec3 vN;in vec4 vR;uniform vec3 uLc; // vR: s, v(높이), 종류, 도로 쪽(±1)
float bx(float f,float a,float b,float w){return clamp((f-a)/w+.5,0.,1.)*clamp((b-f)/w+.5,0.,1.);}
void main(){float s=vR.x,v=vR.y,ty=vR.z;float ps=max(length(vec2(dFdx(s),dFdy(s))),.002),pv=max(length(vec2(dFdx(v),dFdy(v))),.002);vec3 V=normalize(uCam-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float dist=distance(uCam,vP);
  float a=0.;vec3 alb=vec3(.4),em=vec3(0);float rough=.45,metal=0.;float near=uCarP.w*exp(-dist*.010);
  if(ty<.5){ // 보행자 방호울타리
    float p=bx(fract(s/2.)*2.,0.,.10,ps),r=max(bx(v,.90,.98,pv),bx(v,.16,.22,pv)),b=mix(bx(fract(s/.16)*.16,0.,.03,ps)*bx(v,.2,.92,pv),.18*step(v,.92),smoothstep(.05,.14,ps));a=max(max(p*bx(v,0.,1.04,pv),r),b);alb=mix(vec3(.50,.52,.52),vec3(.04,.20,.13),step(.5,p));if(v>.98)alb=vec3(.5);em+=vec3(1.,.75,.2)*p*bx(v,.80,.90,pv)*near*3.;
  }else if(ty<1.5){ // 가드레일(W형)
    float p=bx(fract(s/2.)*2.,0.,.14,ps)*bx(v,0.,.82,pv),b=bx(v,.44,.80,pv);a=max(p,b);float w=sin((v-.44)/.36*12.566);N=normalize(N+vec3(0,w*.75,0));alb=mix(vec3(.26),vec3(.52,.53,.55),b);metal=.6*b;rough=.38;float rf=bx(fract(s/8.)*8.,0.,.10,ps)*bx(v,.58,.68,pv);em+=mix(vec3(1.,.6,.05),vec3(1.,.1,.05),step(.5,fract(s/16.)))*rf*(near*14.+.25);
  }else if(ty<2.5){ // 다리 난간 + 줄조명
    float p=bx(fract(s/2.5)*2.5,0.,.12,ps),r=max(bx(v,1.12,1.22,pv),max(bx(v,.80,.86,pv),bx(v,.48,.54,pv)));a=max(p*bx(v,0.,1.22,pv),r);alb=vec3(.42,.43,.45);metal=.4;float l=bx(v,1.14,1.20,pv);em+=mix(vec3(.25,.55,1.),vec3(.75,.35,1.),.5+.5*sin(s*.006+uTime*.25))*l*2.6*uNight;
  }else if(ty<3.5){ // 막은 길: 화살표 전광판(진행 방향으로 흐른다)
    float d=vR.w;float f=fract((s*d-abs(v-.75)*1.0)/1.7-uTime*2.2*0.),k=bx(f,.0,.42,ps/1.7)*bx(v,.18,1.32,pv);a=bx(v,.06,1.44,pv);float fl=.88+.12*sin(uTime*3.-s*d*.22);alb=vec3(.03);em+=vec3(1.,.42,.03)*k*fl*2.3; /* 번쩍이지 않게: 코앞의 큰 벽이라 껐다 켜면 화면 전체가 깜빡인다 */a=max(a,bx(fract(s/3.)*3.,0.,.12,ps));
  }else if(ty<4.5){ // 교차로 물막이: 주황·하양 방호벽
    float w=.045*sin(v*9.);a=bx(v,0.,.86,pv)*bx(fract(s/1.5)*1.5,.03,1.47,ps);alb=mix(vec3(.62,.13,.02),vec3(.62),step(.5,fract(s/3.)));alb*=.7+.4*smoothstep(0.,.8,v);em+=vec3(1.,.5,.05)*bx(fract(s/3.)*3.,.1,.35,ps)*bx(v,.70,.80,pv)*(.6+.4*sin(uTime*3.+floor(s/3.)*3.1416))*5.;
  }else{ // 방음벽
    float p=bx(fract(s/4.)*4.,0.,.16,ps);a=1.;alb=mix(mix(vec3(.10,.13,.14),vec3(.24,.27,.26),step(v,1.6)),vec3(.3),p)*(.8+.3*vn(vec2(s*.3,v)));rough=.2;
  }
  if(a<.03)discard;
  float sp=${LAMP}.,q=(fract(s/sp)-.5)*sp;vec3 c=pbr(alb,rough,metal,N,V,vP,1.,.8)+alb*(uLc*uNight*(.35+1.6*exp(-q*q*.018))+head(vP,N)*1.7+cityL(vP)*uNight*.8);O=vec4(aerial(c+em,vP),a);}` });
  // 등·간판 빛점
  M.glow = makeMat({ tr: 1, dw: false, bl: T.AdditiveBlending, u: { uPx: { value: 900 } }, vs: `in vec4 aG;out vec3 vC;out vec3 vP;uniform float uPx;void main(){vec4 e=modelViewMatrix*vec4(position,1.);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*e;float z=max(.5,-e.z),r=aG.w*uPx/z;gl_PointSize=clamp(r,3.,190.);vC=aG.rgb*min(1.,r/3.)*smoothstep(1.5,9.,z)*(.35+.65*smoothstep(6.,60.,z));}`, fs: `in vec3 vC;in vec3 vP;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float a=pow(1.-d,3.)*.30+exp(-d*34.)*1.3+.10*exp(-abs(p.y)*22.)*(1.-abs(p.x));float f=exp(-fogOD(uCam,vP));O=vec4(vC*a*f*uNight,0.);}` });
}

/* ---------- 노면·벽 ---------- */
class Rib { // s를 따라 늘어나는 띠 묶음
  constructor() { this.p = []; this.n = []; this.r = []; this.z = []; this.i = []; }
  row(P, ox, oz) { const b = this.p.length / 3; for (const v of P) { this.p.push(v[0] - ox, v[1], v[2] - oz); this.n.push(v[3], v[4], v[5]); this.r.push(v[6], v[7], v[8], v[9]); this.z.push(v[10], v[11], v[12], v[13]); } return b; }
  join(a, b, pr) { for (const [i, j] of pr) this.i.push(a + i, b + i, a + j, a + j, b + i, b + j); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('aN', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('aR', new T.BufferAttribute(new Float32Array(this.r), 4)); if (this.z.length) g.setAttribute('aZ', new T.BufferAttribute(new Float32Array(this.z), 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
/* 자유 주행: 여러 길을 한꺼번에 짓는다. 교차로 바닥은 원판으로 먼저 깔고, 그 위에 길을 폭 넓은 순서로 얹는다 */
export function buildNet(scene, N, D) {
  dispose(scene); const grp = new T.Group(), M = W.mats, V = new T.Vector3(); C.grp = grp; C.on = N.J[0]; C.net = N; C.chunks = []; C.blink = []; scene.add(grp); M.crd.uniforms.uTwo.value = 1; M.crd.uniforms.uEnd.value = 1e9; M.crd.uniforms.uLc.value.set(...D.lamp);
  const rank = [0, 1, 2].map(i => { const m = M.crd.clone(); m.uniforms = M.crd.uniforms; m.polygonOffsetFactor = m.polygonOffsetUnits = -4 - i * 3; return m; }), add = (m, s0, s1, far = 1500) => { m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); let x = m.position.x, z = m.position.z, r = 0; if (m.isPoints) r = 1e9; else { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; V.copy(b.center).applyMatrix4(m.matrix); x = V.x; z = V.z; r = b.radius; } C.chunks.push([m, x, z, r, Math.min(far, 1700)]); return m; };
  const fl = M.crd.clone(); fl.uniforms = M.crd.uniforms; fl.polygonOffsetFactor = fl.polygonOffsetUnits = -2; for (const q of N.nodes) { const R = new Rib(), K = 36, L = []; const v = (a, r) => [q.x + Math.cos(a) * r, q.y - .035, q.z + Math.sin(a) * r, 0, 1, 0, q.x + Math.cos(a) * r, Math.sin(a) * r, zn ? -40 : 13, -9, zn, 0, 0, 0]; let zn = 0; for (const r of [0, .5, 1, 1.001, 1 + 3.4 / q.R]) { zn = r > 1 ? 1 : 0; L.push(R.row(Array.from({ length: K + 1 }, (_, i) => v(i / K * 6.28318, r * q.R)), q.x, q.z)); } for (const k of [0, 1, 3]) for (let i = 0; i < K; i++) R.i.push(L[k] + i, L[k] + i + 1, L[k + 1] + i, L[k + 1] + i, L[k] + i + 1, L[k + 1] + i + 1); const m = new T.Mesh(R.geo(), fl); fl.side = T.DoubleSide; m.position.set(q.x, 0, q.z); m.renderOrder = 4.5; add(m, 0, 0, 1500); }
  for (const q of N.nodes) { // 길이 없는 쪽 가장자리에는 화살표 방호벽을 두른다
    const K = 96, r = q.R + .25, F = new Rib(), inn = a => { const x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; return q.r.some(e => { const J = N.J[e.r]; for (let i = Math.max(0, e.i - 9); i <= Math.min(J.n - 1, e.i + 9); i++) { const dx = x - J.x[i], dz = z - J.z[i], al = dx * J.tx[i] + dz * J.tz[i]; if (Math.abs(al) < J.ds * .6 && Math.abs(-dx * J.tz[i] + dz * J.tx[i]) < J.h[0] + .5) return true; } return false; }); }, on = Array.from({ length: K }, (_, i) => !inn((i + .5) / K * 6.28318)); let run = 0, best = 0; for (let i = 0; i < K * 2; i++) { run = on[i % K] ? run + 1 : 0; best = Math.max(best, Math.min(K, run)); } if (best / K * 6.28318 * r < 5) continue;
    for (let i = 0; i <= K; i++) { const a = i / K * 6.28318; for (const v of [0, 1.5]) { F.p.push(Math.cos(a) * r, q.y + v, Math.sin(a) * r); F.n.push(-Math.cos(a), 0, -Math.sin(a)); F.r.push(a * r, v, 3, 1); } if (i < K && on[i]) { const b = i * 2; F.i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } } const m = new T.Mesh(F.geo(), M.fence); m.position.set(q.x, 0, q.z); m.renderOrder = 92; add(m, 0, 0, 700);
  }
  for (const J of N.J) { ribbon(J, add, rank[J.rk], 5 + J.rk * .1); furniture(J, D, add, M.solid, 1); furniture(J.rev, D, add, M.solid, 2); bladesOf(J, D, add); } C.ov = O();
}
export function visibleNet(p) { for (const [m, x, z, r, far] of C.chunks) m.visible = Math.hypot(x - p.x, z - p.z) - r < far; }
export function build(scene, J, D) { // D: 표지·이름 등
  dispose(scene); const grp = new T.Group(); C.grp = grp; C.on = J; C.net = null; C.chunks = []; C.blink = []; scene.add(grp); const M = W.mats; M.crd.uniforms.uTwo.value = J.two ? 1 : 0; M.crd.uniforms.uEnd.value = J.loop ? 1e9 : J.len - RUN; M.crd.uniforms.uLc.value.set(...(D.lamp || [1, .72, .42]));
  const add = (m, s0, s1, far = 1500) => { m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); C.chunks.push([m, s0, s1, far]); return m; };
  ribbon(J, add, M.crd, 5); furniture(J, D, add, M.solid); bladesOf(J, D, add); C.ov = O(); return J;
}
function ribbon(J, add, road, ro) {
  const n = J.n, M = W.mats, CH = 48, end = J.loop ? n : n - 1;
  for (let c = 0; c < end; c += CH) {
    const e = Math.min(end, c + CH), i0 = c % n, ox = J.x[i0], oz = J.z[i0], R = new Rib(), F = new Rib(); let pa = -1, pr = null, fa = null;
    for (let q = c; q <= e; q++) {
      const i = J.loop ? q % n : q, s = q * J.ds, x = J.x[i], y = J.y[i], z = J.z[i], h = J.h[i], k = J.k[i], tx = J.tx[i], tz = J.tz[i], rx = -tz, rz = tx, jd = J.jd[i];
      for (const kk of pa >= 0 && pr[2] !== k ? [pr[2], k] : [k]) { // 종류가 바뀌는 자리(터널 문, 다리 끝)는 앞 종류로 한 번 닫고 새로 시작한다. 그러지 않으면 한 칸이 비어 검은 구멍이 난다
      const P = [], pp = []; const vt = (la, up, nx, ny, nz, zn, v, w = 0) => { P.push([x + rx * la, y + up, z + rz * la, nx * rx + ny * 0, ny, nx * rz, s, la, h, jd, zn, v, w, kk]); return P.length - 1; }; const str = (...a) => { for (let j = 1; j < a.length; j++) pp.push([a[j], a[j - 1]]); };
      str(vt(-h, 0, 0, 1, 0, 0, 0), vt(-h * .5, 0, 0, 1, 0, 0, 0), vt(0, 0, 0, 1, 0, 0, 0), vt(h * .5, 0, 0, 1, 0, 0, 0), vt(h, 0, 0, 1, 0, 0, 0));
      if (kk === 3) { // 터널: 벽, 둥근 천장
        const w = h + .5, H0 = 4.4, HT = 7.2; for (const sd of [-1, 1]) { const a = vt(sd * h, 0, 0, 1, 0, 1, 0), b = vt(sd * w, .22, 0, 1, 0, 1, .1), a1 = vt(sd * w, .22, -sd, 0, 0, 3, .22), b1 = vt(sd * w, H0, -sd, 0, 0, 3, H0); sd > 0 ? (str(a, b), str(a1, b1)) : (str(b, a), str(b1, a1)); }
        const A = []; for (let j = 0; j <= 8; j++) { const t = Math.PI * j / 8, la = Math.cos(t) * w, up = H0 + Math.sin(t) * (HT - H0); A.push(vt(la, up, -Math.cos(t) * .6, -Math.sin(t) - .1, 0, 4, up)); } str(...A);
      } else if (kk === 2) { // 다리: 턱, 상판 옆면
        for (const sd of [-1, 1]) { const w = h + .55, L = [vt(sd * h, 0, -sd, .1, 0, 2, 0), vt(sd * h, .42, -sd, .1, 0, 2, .42), vt(sd * h, .42, 0, 1, 0, 2, .4), vt(sd * w, .42, 0, 1, 0, 2, .4), vt(sd * w, .42, sd, 0, 0, 5, 0), vt(sd * w, -2, sd, 0, 0, 5, 0), vt(sd * w, -2, 0, -1, 0, 5, 0), vt(0, -2.2, 0, -1, 0, 5, 0)]; const p4 = (a, b) => sd > 0 ? str(a, b) : str(b, a); p4(L[0], L[1]); p4(L[2], L[3]); p4(L[4], L[5]); p4(L[6], L[7]); while (P.length < 21) vt(0, 0, 0, 1, 0, 0, 0); }
      } else for (const sd of [-1, 1]) {
        const w = sd > 0 ? J.wr[i] : J.wl[i];
        if (!J.two && sd < 0) { // 고속화도로 왼쪽: 콘크리트 분리대
          const L = [vt(sd * h, 0, -sd, .35, 0, 2, 0), vt(sd * (h + .22), .32, -sd, .35, 0, 2, .32), vt(sd * (h + .22), .32, -sd, .1, 0, 2, .32), vt(sd * (h + .34), .92, -sd, .1, 0, 2, .92), vt(sd * (h + .34), .92, 0, 1, 0, 2, .9), vt(sd * (h + .56), .92, 0, 1, 0, 2, .9), vt(sd * (h + .8), -.8, sd, .2, 0, 2, .3)]; const p4 = (a, b) => sd > 0 ? str(a, b) : str(b, a); p4(L[0], L[1]); p4(L[2], L[3]); p4(L[4], L[5]); p4(L[5], L[6]);
        } else { const cu = J.two ? .17 : .02, L = [vt(sd * h, 0, -sd, .1, 0, 1, .05), vt(sd * h, cu, -sd, .1, 0, 1, .1), vt(sd * h, cu, 0, 1, 0, 1, .1), vt(sd * (h + w), cu, 0, 1, 0, 1, .1), vt(sd * (h + w + 1.6), -.55, sd * .4, .9, 0, 1, -.1)]; const cq = J.cl && (sd > 0 ? J.cr : J.cl), p4 = (a, b) => cq && (cq[i] || cq[Math.max(0, i - 1)]) ? 0 : sd > 0 ? str(a, b) : str(b, a); p4(L[0], L[1]); p4(L[2], L[3]); p4(L[3], L[4]); }
      }
      const b = R.row(P, ox, oz); if (pa >= 0 && pr[2] === kk) R.join(pa, b, pp); pa = b; pr = [pp, 0, kk]; }
      // 울타리
      const fr = []; for (const sd of [-1, 1]) { let ty = -1, hi = 1.1, of = .32; const cv = J.kap[i], out = cv * sd < 0; if (k === 3) ty = -1; else if (k === 2) { ty = 2; hi = 1.25; of = .3; } else if (!J.two) { if (sd > 0) { ty = 1; hi = .85; of = .35; } } else if (J.id === 'D' && sd > 0 && jd > 6) { ty = 1; hi = .85; } else { ty = jd < 6 ? 4 : 0; hi = jd < 6 ? .88 : 1.06; } if (k !== 3 && Math.abs(cv) > 1 / 125 && out) { ty = 3; hi = 1.5; of = .2; } if (J.cl) { ty = (sd > 0 ? J.cr : J.cl)[i] ? -1 : Math.abs(cv) > 1 / 90 && out ? 3 : 0; hi = ty === 3 ? 1.5 : 1.06; } fr.push([sd, ty, hi, of]); }
      const fb = F.p.length / 3; for (const [sd, ty, hi, of] of fr) for (const v of [0, hi]) { const la = sd * (h + of), base = k === 2 ? .42 : J.two && ty !== 4 ? .17 : 0; F.p.push(x + rx * la - ox, y + base + v, z + rz * la - oz); F.n.push(-sd * rx, 0, -sd * rz); F.r.push(s, v, ty, 1); }
      if (fa) for (let j = 0; j < 2; j++) if (fr[j][1] >= 0 && fa[1][j][1] === fr[j][1]) { const a = fa[0] + j * 2, d = fb + j * 2; F.i.push(a, d, a + 1, a + 1, d, d + 1); } fa = [fb, fr];
    }
    const s0 = c * J.ds, s1 = e * J.ds; let m = new T.Mesh(R.geo(), road); m.position.set(ox, 0, oz); m.renderOrder = ro; add(m, s0, s1, 2600); if (F.i.length) { m = new T.Mesh(F.geo(), M.fence); m.position.set(ox, 0, oz); m.renderOrder = 92; add(m, s0, s1, 700); }
  }
}
export function dispose(scene) { if (!C.grp) return; scene.remove(C.grp); C.grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); C.grp = null; }
export function visible(s) { const J = C.on; if (!J) return; for (const [m, a, b, far] of C.chunks) { let d = a - s, e = b - s; if (J.loop) { if (e < -J.len / 2) { d += J.len; e += J.len; } else if (d > J.len / 2) { d -= J.len; e -= J.len; } } m.visible = e > -260 && d < far; } }

/* 세로 돌출 간판: 실제 건물 앞면 위치에 매단다. 상호는 흔한 업종 이름 */
let blades = null; function bladeTex() {
  if (blades) return blades; const N = 32, c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), w = ['노래연습장', '24시국밥', '피시방', '약국', '당구장', '호프', '찜질방', '치과', '김밥', '한의원', '카페', '횟집', '만화카페', '순대국', '포차', '안경', '영어학원', '곱창', '편의점', '독서실', '미용실', '갈비', '해장국', '스크린골프', '떡볶이', '세탁소', '족발보쌈', '헬스', '꽃집', '분식', '칼국수', '사진관'], P = [['#0a0a0c', '#ff2d55'], ['#0a0a0c', '#39d5ff'], ['#c8141c', '#fff'], ['#0a0a0c', '#ffd23c'], ['#0f3fae', '#fff'], ['#0a0a0c', '#5dff8a'], ['#f3efe4', '#c8141c'], ['#0a0a0c', '#ff8a2a'], ['#0b7a42', '#fff'], ['#0a0a0c', '#ff5cf0'], ['#ffcf1f', '#1a1a1a'], ['#0a0a0c', '#f6f3ea']];
  for (let i = 0; i < N; i++) { const x = (i % 16) * 128, y = (i >> 4) * 512, [b, f] = P[(i * 5 + (i >> 2)) % P.length], t = w[i], neon = b === '#0a0a0c'; g.fillStyle = b; g.fillRect(x, y, 128, 512); if (neon) { g.strokeStyle = f; g.lineWidth = 7; g.strokeRect(x + 9, y + 9, 110, 494); } g.fillStyle = f; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = t.length, sz = Math.min(100, 460 / n); g.font = `400 ${sz}px ${FONT}`; [...t].forEach((q, k) => { if (neon) { g.shadowColor = f; g.shadowBlur = 14; } g.fillText(q, x + 64, y + 256 + (k - (n - 1) / 2) * sz * 1.06); g.shadowBlur = 0; }); }
  const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.colorSpace = T.NoColorSpace; return blades = t;
}
function bladesOf(J, D, add) {
  if (!D.neon) return; const o = O(), KM = 500, h = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }; const mt = W.mats.blade || (W.mats.blade = makeMat({ side: T.DoubleSide, u: { uT: { value: bladeTex() } }, vs: `in vec2 aU;in float aF;out vec2 vU;out vec3 vP;flat out float vF;void main(){vU=aU;vF=aF;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fs: `in vec2 vU;in vec3 vP;flat in float vF;uniform sampler2D uT;void main(){vec3 c=vU.x<0.?vec3(.03):texture(uT,vU).rgb;c*=c;float fl=vF>.94?step(.35,h11(floor(uTime*13.)+vF*77.)):1.;c*=(vF>1.5?1.:2.6*mix(.35,1.,uNight))*fl;O=vec4(aerial(c,vP),1.);}` }));
  for (let a = 0; a < J.len; a += KM) {
    at(J, a, o); const ox = o.x, oz = o.z, P = [], Uv = [], Fl = [], I = [], q = (A, B, C2, D2, u, f) => { const b = P.length / 3; P.push(...A, ...B, ...C2, ...D2); Uv.push(...u); Fl.push(f, f, f, f); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (let s = a; s < Math.min(a + KM, J.len); s += 7) for (const sd of [1, -1]) { at(J, s, o); const fr = (sd > 0 ? J.fr : J.fl)[o.i], r = h(s, sd + 3); if (o.k !== 0 || !(fr < 26) || r > D.neon || o.jd < 3) continue; const n = 1 + (h(s, sd + 9) * 2.4 | 0); let y = 3.6 + h(s, sd) * 1.6; const bh = (sd > 0 ? J.br : J.bl)[o.i]; for (let k = 0; k < n; k++) { const id = h(s + k * 3, sd + 17) * 32 | 0, w = 1.0 + h(s, k + 40) * .5, H = w * (2.6 + h(s, k + 50) * 1.6), la = sd * (o.h + fr - .25), lb = la - sd * w, u0 = (id % 16) / 16, Ht = y + H, v0 = (id >> 4) / 2, u1 = u0 + 1 / 16, v1 = v0 + .5, X = (l, d) => [o.x - o.tz * l + o.tx * d - ox, o.z + o.tx * l + o.tz * d - oz], Y = o.y + y, e = .14, no = Ht > bh - .5, fl = h(s, k + 60), pt = (l, d, yy) => { const t = X(l, d); return [t[0], yy, t[1]]; }; const L = sd > 0 ? lb : la, R = sd > 0 ? la : lb; if (no) break;
      q(pt(L, -e, Y), pt(R, -e, Y), pt(R, -e, Y + H), pt(L, -e, Y + H), [u0, v1, u1, v1, u1, v0, u0, v0], fl); q(pt(R, e, Y), pt(L, e, Y), pt(L, e, Y + H), pt(R, e, Y + H), [u0, v1, u1, v1, u1, v0, u0, v0], fl); q(pt(lb, e, Y), pt(lb, -e, Y), pt(lb, -e, Y + H), pt(lb, e, Y + H), [-1, 0, -1, 0, -1, 0, -1, 0], 2); y += H + .5; if (y > 15) break; } }
    if (!I.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aU', new T.BufferAttribute(new Float32Array(Uv), 2)); g.setAttribute('aF', new T.BufferAttribute(new Float32Array(Fl), 1)); g.setIndex(I); g.computeBoundingSphere(); const m = new T.Mesh(g, mt); m.position.set(ox, 0, oz); add(m, a, a + KM, 800);
  }
}
/* ---------- 가로등, 신호등, 표지판, 터널 문, 관문 ---------- */
const FONT = '"Black Han Sans","IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
function signTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.colorSpace = T.NoColorSpace; return t; }
const signMat = (t, em) => { const m = makeMat({ side: T.DoubleSide, u: { uT: { value: t }, uE: { value: em } }, vs: `out vec2 vU;out vec3 vP;void main(){vU=uv;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fs: `in vec2 vU;in vec3 vP;uniform sampler2D uT;uniform float uE;uniform vec4 uCarP;void main(){vec4 t=texture(uT,vU);if(t.a<.5)discard;vec3 c=t.rgb*t.rgb;if(!gl_FrontFacing){O=vec4(aerial(vec3(.03),vP),1.);return;}float d=distance(uCam,vP);c*=uE*mix(.7,1.,uNight)+uCarP.w*2.6*exp(-d*.012)*(1.-step(2.,uE));O=vec4(aerial(c,vP),1.);}` }); return m; };
function furniture(J, D, add, solid, md = 0) { // md 1: 자유 주행의 길, 2: 그 반대 방향(신호등과 표지만)
  const o = O(), n = J.n, KM = 600; const place = (B, s, la, up = 0, yaw = 0) => { at(J, s, o); B.push(o.x - o.tz * la - B.ox, o.y + up, o.z + o.tx * la - B.oz, Math.atan2(-o.tx, -o.tz) + yaw); return o; }; // 지역 -z가 진행 방향
  const G = [];
  if (md < 2) for (let a = 0; a < J.len; a += KM) {
    const e = Math.min(J.len, a + KM); at(J, a, o); const B = new Build(), K = new Build(); B.ox = K.ox = o.x; B.oz = K.oz = o.z;
    for (let s = Math.ceil(a / LAMP) * LAMP; s < e; s += LAMP) { // 노면 셰이더의 빛웅덩이와 같은 간격
      const ss = s + 0; at(J, ss, o); if (o.k === 3 || o.jd < (md ? 5 : 2)) continue; const hh = 9.2; for (const sd of [-1, 1]) { const of = o.h + (J.two ? .85 : .75); B.push(o.x - o.tz * of * sd - B.ox, o.y, o.z + o.tx * of * sd - B.oz, Math.atan2(-o.tx, -o.tz)); B.hex(J.two ? 0x3a3f42 : 0x70757a).mat(.5, .3).tube([0, 0, 0], [0, hh - .7, 0], .11, 5, .07).tube([0, hh - .7, 0], [-sd * 2.3, hh, 0], .06, 4, .05); B.hex(0x2a2c2e).mat(.5).box(-sd * 2.5, hh, 0, .95, .12, .34); B.hex(D.lampHex || 0xffd9a0).mat(.4, 0, 1).box(-sd * 2.5, hh - .05, 0, .85, .05, .28); B.pop(); G.push(o.x - o.tz * (of - 2.5) * sd, o.y + hh - .1, o.z + o.tx * (of - 2.5) * sd, ...(D.glow || [2.6, 1.7, .85]), 3.6); }
    }
    // 연석 앞 볼라드·델리네이터: 낮은 눈높이에서 스치는 물체
    if (J.two) for (let s = a + 6; s < e; s += 12) { at(J, s, o); if (o.k !== 0 || o.jd < 9 || o.h < 8) continue; const y = 0; B.push(o.x - B.ox, o.y + y, o.z - B.oz, Math.atan2(-o.tx, -o.tz)); B.hex(0xd8571a).mat(.6).tube([0, 0, 0], [0, .78, 0], .045, 5); B.hex(0xffffff).mat(.4, 0, .28).tube([0, .5, 0], [0, .62, 0], .05, 5); B.pop(); }
    if (B.i.length) { const m = new T.Mesh(B.geo(), solid); m.position.set(B.ox, 0, B.oz); m.renderOrder = 1; add(m, a, e, 1500); }
  }
  if (G.length) { const c = G.length / 7, p = new Float32Array(c * 3), g = new Float32Array(c * 4); for (let i = 0; i < c; i++) { p.set(G.slice(i * 7, i * 7 + 3), i * 3); g.set(G.slice(i * 7 + 3, i * 7 + 7), i * 4); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(p, 3)); q.setAttribute('aG', new T.BufferAttribute(g, 4)); const m = new T.Points(q, W.mats.glow); m.frustumCulled = false; m.renderOrder = 96; add(m, 0, J.len, 1e9); }
  // 신호등(새벽 점멸)
  for (const [c, w] of J.jn) { const s = c * J.ds + w + 3; if (md && s > J.len - 4) continue; at(J, s, o); if (o.k !== 0) continue; const B = new Build(), Y = new Build(); B.ox = Y.ox = o.x; B.oz = Y.oz = o.z; for (const sd of [1, -1]) { place(B, s, sd * (o.h + .9)); B.hex(0x4a5053).mat(.5, .3).tube([0, 0, 0], [0, 6.6, 0], .13, 6, .1).tube([0, 6.3, 0], [-sd * 6.4, 6.7, 0], .09, 5, .06); B.hex(0x17191a).mat(.6).box(-sd * 5.2, 6.15, .1, 1.5, .44, .22); B.pop(); place(Y, s, sd * (o.h + .9)); Y.hex(0xffae1a).mat(.4, 0, 1).push(-sd * 5.2, 6.37, .24, 0, Math.PI / 2).cyl(0, 0, 0, .15, .02, 12).pop(); Y.pop(); } let m = new T.Mesh(B.geo(), solid); m.position.set(B.ox, 0, B.oz); add(m, s - 5, s + 5, 700); m = new T.Mesh(Y.geo(), solid); m.position.set(B.ox, 0, B.oz); add(m, s - 5, s + 5, 700); C.blink.push([m, s * .37]); }
  // 도로 표지
  for (const q of (md ? J.signs : D.signs) || []) { const s = q[0], L = q[1], bg = q[2] || (J.two ? '#0b4ea2' : '#0a7a46'); at(J, s, o); const w = 6.4, h = 2.7, B = new Build(); B.ox = o.x; B.oz = o.z; const la = Math.min(o.h * .52, o.h - 3.4); place(B, s, 0); B.hex(0x8f969b).mat(.45, .4).tube([o.h + .7, 0, 0], [o.h + .7, 7.9, 0], .2, 8, .15).tube([o.h + .7, 7.2, 0], [la - 3, 7.2, 0], .11, 6).tube([o.h + .7, 5.9, 0], [la - 3, 5.9, 0], .09, 6); B.pop(); let m = new T.Mesh(B.geo(), solid); m.position.set(B.ox, 0, B.oz); add(m, s - 5, s + 5, 900);
    const t = signTex(512, 216, (g, W_, H_) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, W_, H_, 16); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, W_ - 12, H_ - 12, 12); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; const ar = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(0, -34); g.lineTo(26, -2); g.lineTo(9, -2); g.lineTo(9, 34); g.lineTo(-9, 34); g.lineTo(-9, -2); g.lineTo(-26, -2); g.fill(); g.restore(); }; ar(62, H_ / 2, (q[3] || 0) * Math.PI / 180); const f = (tx, x, y, sz, mw) => { g.font = `700 ${sz}px "IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR",sans-serif`; const k = g.measureText(tx).width; if (k > mw) g.font = g.font.replace(sz + 'px', Math.floor(sz * mw / k) + 'px'); g.fillText(tx, x, y); }; f(L[0], 118, L[1] ? 82 : 108, 74, 370); if (L[1]) f(L[1], 120, 158, 40, 370); });
    m = new T.Mesh(new T.PlaneGeometry(w, h), signMat(t, .55)); m.userData.own = 1; at(J, s, o); m.position.set(o.x - o.tz * la, o.y + 6.6, o.z + o.tx * la); m.rotation.y = Math.atan2(-o.tx, -o.tz); m.translateZ(.25); add(m, s - 5, s + 5, 900); }
  // 터널 문
  for (let i = 1; i < n; i++) if (J.k[i] === 3 !== (J.k[i - 1] === 3)) { const s = i * J.ds, inn = J.k[i] === 3; at(J, s, o); const h = J.h[i], B = new Build(); B.ox = o.x; B.oz = o.z; place(B, s, 0, 0, inn ? 0 : Math.PI); const w = h + .5, H0 = 4.4, HT = 7.2, X = h + 26, Y = 13.5, dz = .2; B.hex(0x8d8a82).mat(.85, 0, 0, PAT.STONE); const A = []; for (let j = 0; j <= 12; j++) { const t = Math.PI * j / 12; A.push([Math.cos(t) * w, H0 + Math.sin(t) * (HT - H0)]); } for (let j = 0; j < 12; j++) { const a = A[j], b = A[j + 1]; B.quad([b[0], b[1], dz], [a[0], a[1], dz], [a[0], Y, dz], [b[0], Y, dz]); } for (const sd of [1, -1]) { const q = [[sd * w, -1, dz], [sd * X, -1, dz], [sd * X, Y - 3, dz], [sd * w, Y, dz]]; sd > 0 ? B.quad(...q) : B.quad(q[1], q[0], q[3], q[2]); } B.hex(0xb9b5aa).mat(.7).box(0, Y, 0, 2 * w + 3, .7, 1.4); B.hex(0xffe9c8).mat(.4, 0, .95); for (let j = 0; j < 12; j++) { const a = A[j], b = A[j + 1]; B.tube([a[0] * 1.02, a[1], dz + .15], [b[0] * 1.02, b[1], dz + .15], .07, 4); } for (const sd of [1, -1]) B.tube([sd * w * 1.02, .3, dz + .15], [sd * w * 1.02, H0, dz + .15], .07, 4); B.pop(); let m = new T.Mesh(B.geo(), solid); m.position.set(B.ox, 0, B.oz); add(m, s - 10, s + 10, 1500);
    if (inn && D.tunnel) { const t = signTex(1024, 160, (g, a, b) => { g.clearRect(0, 0, a, b); g.fillStyle = '#12304f'; g.fillRect(0, 0, a, b); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 104px ${FONT}`; g.fillText(D.tunnel, a / 2, b / 2 + 6); }); m = new T.Mesh(new T.PlaneGeometry(11.5, 1.8), signMat(t, 1.5)); m.userData.own = 1; m.position.set(o.x, o.y + 9.4, o.z); m.rotation.y = Math.atan2(-o.tx, -o.tz); m.translateZ(.5); add(m, s - 10, s + 10, 1500); } }
  // 출발·도착 관문
  const gate = (s, tx, col, c2) => { at(J, s, o); const B = new Build(); B.ox = o.x; B.oz = o.z; place(B, s, 0); const w = o.h + 1.3; B.hex(0x1a1b1e).mat(.4, .3); for (const sd of [1, -1]) { for (const [a, b] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) B.tube([sd * w + a, 0, b], [sd * w + a, 9.4, b], .06, 4); for (let y = 0; y < 9; y += 1) B.tube([sd * w - .4, y, .4], [sd * w + .4, y + 1, .4], .04, 3); B.hex(col).mat(.3, 0, 1).box(sd * w, .3, .46, .16, 8.6, .06); B.hex(0x1a1b1e).mat(.4, .3); } B.box(0, 7.2, 0, 2 * w + 1, 2.4, .7); B.pop(); let m = new T.Mesh(B.geo(), solid); m.position.set(B.ox, 0, B.oz); add(m, s - 5, s + 5, 1500); const t = signTex(2048, 224, (g, a, b) => { g.fillStyle = c2; g.fillRect(0, 0, a, b); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 170px ${FONT}`; for (const k of [.17, .5, .83]) g.fillText(tx, a * k, b / 2 + 10); }); m = new T.Mesh(new T.PlaneGeometry(2 * w + .8, 2.2), signMat(t, 2.4)); m.userData.own = 1; at(J, s, o); m.position.set(o.x, o.y + 8.4, o.z); m.rotation.y = Math.atan2(-o.tx, -o.tz); m.translateZ(.4); add(m, s - 5, s + 5, 1500); };
  if (md) return; gate(J.start, '출발', 0x35d0ff, '#0b2a6b'); if (!J.loop) gate(J.len - RUN, '도착', 0xff3a2a, '#c81e1e');
}
export function tick(t) { for (const [m, p] of C.blink) m.scale.setScalar(1), m.visible = m.visible && Math.sin(t * 5.6 + p * 0) > 0; }
