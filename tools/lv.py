# lv.py <코스들> <판 수> [차]: 난이도별 등수. 봇 S는 보통 실력, P는 잘하는 사람
import asyncio,sys,json
from playwright.async_api import async_playwright
JS="""async([ci,sk,car,up,lv,mode])=>{const o=T3,G=o.GM,S=o.S,P=o.P;await o.open(ci);S.demo=false;S.mute=true;S.assist=1;S.traf=1;S.lv=lv;const J=S.J;let ends=null;const K={};for(const k of ['end','crash','pop','warn'])K[k]=S.hooks[k];S.hooks.end=f=>{ends=f};S.hooks.crash=S.hooks.pop=S.hooks.warn=()=>{};G.start({car,race:mode==='r',auto:false,up});S.cd=.02;
 const LAG=sk?6:10,NZ=sk?.05:.12,R=()=>Math.random();let t=0,lag=[],tum=0,seen=null,go=0,vs=0,n=0,dv=0;const led=[];
 while(!ends&&t<420){const dt=1/60;t+=dt;const la=P.v*(sk?.48:.55)+9,a=o.CO.at(J,P.s+la);let want=J.two?a.h*.45:0,foe=null;const L=a.h-1.5;
  for(const r of G.riv){const g=r.s-P.s;if(!r.fly&&g>4&&g<(sk?55:26)&&(!foe||g<foe.s-P.s))foe=r;}
  if(foe&&(P.nos||P.nosT>.3)&&R()<1)want=foe.lat;
  else for(const c of P.nos?[]:G.tr){if(c.fly)continue;const ds=c.s-P.s;if(ds>0&&ds<P.v*1.1&&Math.abs(c.lat-want)<2.6){want=c.lat+(c.lat>a.h*.45?-3.4:3.4);break;}}
  if(S.atk&&S.atk.at&&S.atk.at.ph>=0){if(seen!==S.atk.at){seen=S.atk.at;go=R()<(sk?.8:.5)?1:0;}if(go&&(S.atk.at.ph===1||S.atk.at.t>S.L.w-.25)){want=P.lat>(J.two?a.h*.4:0)?P.lat-6:P.lat+6;}}
  want=Math.max(J.two?-L*.6:-L,Math.min(L,want));const x=a.x-a.tz*want,z=a.z+a.tx*want;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));lag.push(Math.max(-1,Math.min(1,d*4.3+(R()-.5)*NZ)));let s=lag.length>LAG?lag.shift():0;if(go&&S.atk&&S.atk.at===seen&&(seen.ph===1||seen.t>S.L.w-.15)&&seen.ph>=0){if(!dv)dv=P.lat>(J.two?a.h*.3:0)?-1:1;s=dv;}else dv=0;o.inp.st=s;
  const i=Math.floor(((P.s+P.v)%J.len)/J.ds)%J.n,vm=J.v[Math.min(J.n-1,i)],hot=P.v>vm*(sk?1.16:1.1)+2;o.inp.br=hot&&Math.abs(s)<.4?1:0;o.inp.dr=hot&&Math.abs(s)>=.4?1:0;o.inp.gas=1;o.inp.nos=(P.nosT>(foe?.25:sk?.4:.55)&&vm>64)||P.nos&&vm>56?1:0;
  const b=P.tum;G.update(dt);if(!isFinite(P.x+P.v+P.s))return 'NaN at '+t;for(const r of G.riv)if(!isFinite(r.x+r.s+r.lat+r.v))return 'riv NaN '+t;n++;vs+=P.v;}
 for(const k in K)S.hooks[k]=K[k];return ends?{t:+S.t.toFixed(1),rank:ends.rank,hit:S.hitN,dodge:S.dodge,blown:S.blown,avg:vs/n*3.6|0}:{t:'timeout'}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':320,'height':200});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:500]));pg.on('console',lambda m:errs.append(m.text[:600]) if m.type=='error' and '404' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=120000)
        N=int(sys.argv[2]);cars=[('tora',None),('geum',[2,2,2,1])] if len(sys.argv)<4 else [(sys.argv[3],[4,4,4,4])]
        for lv in range(4):
            for sk in (0,1):
                R=[]
                for ci in [int(c) for c in sys.argv[1]]:
                    for car,up in cars:
                        for _ in range(N):
                            r=await pg.evaluate(JS,[ci,sk,car,up,lv,'r'])
                            if isinstance(r,str): print('!!',r);continue
                            R.append(r)
                rk=[r['rank'] for r in R];print('쉬움 보통 어려움 지옥'.split()[lv],'P' if sk else 'S','등수',sorted(rk),'평균',round(sum(rk)/len(rk),2),'맞음',round(sum(r['hit'] for r in R)/len(R),1),'피함',round(sum(r['dodge'] for r in R)/len(R),1),'날림',round(sum(r['blown'] for r in R)/len(R),1),'시간',round(sum(r['t'] for r in R)/len(R),1),flush=True)
        print(errs[:4]);await b.close()
asyncio.run(main())
