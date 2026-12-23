# 라이벌 다섯 명과 자동 주행으로 여러 판 겨뤄 본다: boss.py <판 수> <차:강화> ...
import asyncio,sys
from playwright.async_api import async_playwright
N=int(sys.argv[1]);CS=[a.split(':') for a in sys.argv[2:] if ':' in a];B0=[int(q) for a in sys.argv[2:] if a[0]=='b' for q in a[1:]] or range(5)
JS="""async([bi,sk,car,up])=>{const o=T3,BB=o.BOSS[bi],ci=BB.ci,lv=BB.lv,mode='r';const G=o.GM,S=o.S,P=o.P;let ld=0;await o.open(ci);S.demo=false;S.mute=true;S.assist=.15;S.show=0;S.traf=1;S.lv=lv;const J=S.J;let ends=null;const K={};for(const k of ['end','crash','pop','warn'])K[k]=S.hooks[k];S.hooks.end=f=>{ends=f};S.hooks.crash=S.hooks.pop=S.hooks.warn=()=>{};G.start({car,race:true,boss:BB,auto:false,up});S.cd=.02;
 const LAG=sk?6:10,NZ=sk?.05:.12,R=()=>Math.random();let t=0,lag=[],tum=0,seen=null,go=0,vs=0,n=0,dv=0;const led=[];
 while(!ends&&t<420){const dt=1/60;t+=dt;const la=P.v*(sk?.48:.55)+9,a=o.CO.at(J,P.s+la);let want=J.two?a.h*.45:0,foe=null;const L=a.h-1.5;
  for(const r of G.riv){const g=r.s-P.s;if(!r.fly&&g>4&&g<(sk?55:26)&&(!foe||g<foe.s-P.s))foe=r;}
  if(foe&&(P.nos||P.nosT>.3)&&R()<1)want=foe.lat;
  else for(const c of P.nos?[]:G.tr){if(c.fly)continue;const ds=c.s-P.s;if(ds>0&&ds<P.v*1.1&&Math.abs(c.lat-want)<2.6){want=c.lat+(c.lat>a.h*.45?-3.4:3.4);break;}}
  if(S.atk&&S.atk.at&&S.atk.at.ph>=0){if(seen!==S.atk.at){seen=S.atk.at;go=R()<(sk?.8:.5)?1:0;}if(go&&(S.atk.at.ph===1||S.atk.at.t>S.L.w-.25)){want=P.lat>(J.two?a.h*.4:0)?P.lat-6:P.lat+6;}}
  want=Math.max(J.two?-L*.6:-L,Math.min(L,want));const x=a.x-a.tz*want,z=a.z+a.tx*want;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));lag.push(Math.max(-1,Math.min(1,d*4.3+(R()-.5)*NZ)));let s=lag.length>LAG?lag.shift():0;if(go&&S.atk&&S.atk.at===seen&&(seen.ph===1||seen.t>S.L.w-.15)&&seen.ph>=0){if(!dv)dv=P.lat>(J.two?a.h*.3:0)?-1:1;s=dv;}else dv=0;o.inp.st=s;
  const i=Math.floor(((P.s+P.v)%J.len)/J.ds)%J.n,vm=J.v[Math.min(J.n-1,i)],hot=P.v>vm*(sk?1.16:1.1)+2;o.inp.br=hot&&Math.abs(s)<.4?1:0;o.inp.dr=hot&&Math.abs(s)>=.4?1:0;o.inp.gas=1;o.inp.nos=(P.nosT>(foe?.25:sk?.4:.55)&&vm>64)||P.nos&&vm>56?1:0;
  const b=P.tum;G.update(dt);if(!isFinite(P.x+P.v+P.s))return 'NaN at '+t;for(const r of G.riv)if(!isFinite(r.x+r.s+r.lat+r.v))return 'riv NaN '+t;n++;vs+=P.v;if(P.s>G.riv[0].s)ld++;}
 for(const k in K)S.hooks[k]=K[k];return ends?{t:+S.t.toFixed(1),rank:ends.rank,hit:S.hitN,dodge:S.dodge,blown:S.blown,gap:Math.round(P.s-G.riv[0].s),lead:Math.round(ld/n*100)}:{t:'timeout'}}"""
SOLO="async([bi,k])=>{const o=T3,S=o.S,P=o.P,G=o.GM,B={...o.BOSS[bi],k};await o.open(B.ci);S.demo=false;S.mute=true;S.lv=B.lv;S.traf=1;S.show=0;S.solo=1;const h=S.hooks;S.hooks={};G.start({car:'tora',paint:null,race:true,boss:B,auto:true});let n=0,t=0;const r=G.riv[0],end=o.CP.goalOf(S.J);while(n++<14000&&r.s<end-2){G.update(1/40);S.atk=null;r.at=null;r.lun=0;S.ac=9;P.inv=9;if(S.st==='race'||S.st==='done')t+=1/40;P.s=Math.min(P.s,r.s-500);if(P.s<20){P.s=20}}S.solo=0;S.hooks=h;return +t.toFixed(1)}"
TG=[84,78,86,138,124]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);pg=await b.new_page(viewport={'width':300,'height':160});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        if N==0:
            for bi in range(5):
                a,b2=.55,1.15
                for _ in range(8):
                    m=(a+b2)/2;t=await pg.evaluate(SOLO,[bi,m])
                    if t>TG[bi]: a=m
                    else: b2=m
                print(bi,'k',round(m,3),'시간',t,'목표',TG[bi])
            await b.close();return
        for bi in B0:
            for sk in (0,1):
                for car,up in CS:
                    R=[await pg.evaluate(JS,[bi,sk,car,[int(up)]*4]) for _ in range(N)];print(bi,'SP'[sk],car,up,'이긴 판',sum(r.get('rank')==1 for r in R),'/',N,' '.join(f"{r['t']}s {r.get('gap')}m 앞{r.get('lead')}% 받힘{r.get('hit')} 피함{r.get('dodge')} 날림{r.get('blown')}" for r in R[:3]))
        print(errs);await b.close()
asyncio.run(main())
