import asyncio,sys,json
from playwright.async_api import async_playwright
JS="""async([ci,car,sk,up])=>{const o=T3,G=o.GM,S=o.S,P=o.P;await o.open(ci);S.demo=false;S.mute=true;S.assist=1;S.traf=1;const J=S.J;let ends=null;const e0=S.hooks.end,lp=S.hooks.lap,ep=S.hooks.pop;S.hooks.lap=null;S.hooks.pop=()=>{};S.hooks.end=f=>{ends=f};G.start({car,race:false,riot:true,auto:!sk,up});S.cd=.02;let n=0,nos=0,vs=0,lag=[],mt=0,md=0,mp=0;const R=()=>Math.random();
 while(!ends&&n<60*240){n++;const t0=performance.now();if(sk){const la=P.v*.45+8,a=o.CO.at(J,P.s+la);let want=J.two?a.h*.4:0;const L=a.h-1.6;let best=1e9;for(const c of G.tr){if(c.fly)continue;const ds=c.s-P.s;if(ds>P.v*.25&&ds<P.v*1.5&&ds<best&&Math.abs(c.lat-P.lat)<(sk>1?9:5)){best=ds;want=c.lat;}}want=Math.max(-L,Math.min(L,want));const x=a.x-a.tz*want,z=a.z+a.tx*want;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));lag.push(Math.max(-1,Math.min(1,d*4.4+(R()-.5)*.14)));const s=lag.length>8?lag.shift():0;o.inp.st=s;const i=Math.floor(((P.s+P.v)%J.len)/J.ds)%J.n,vm=J.v[Math.min(J.n-1,i)];const hot=P.v>vm*1.12+2;o.inp.br=hot&&Math.abs(s)<.4?1:0;o.inp.dr=hot&&Math.abs(s)>=.4?1:0;o.inp.gas=1;o.inp.nos=(P.nosT>.3||P.nos)&&!hot?1:0;}
  G.update(1/60);if(!isFinite(P.x+P.v+P.s+S.score))return 'NaN';vs+=P.v;if(P.nos)nos++;mt=Math.max(mt,G.tr.length);}
 S.hooks.end=e0;S.hooks.lap=lp;S.hooks.pop=ep;o.set.mode='d';return {c:J.id,car,sk,t:+ends.t.toFixed(0),score:ends.score,blown:ends.blown,chain:ends.chain,props:ends.props,prize:o.prize(ends),nos:(nos/n*100|0)+'%',avg:vs/n*3.6|0,mt}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':320,'height':200});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:500]));pg.on('console',lambda m:errs.append(m.text[:600]) if m.type=='error' and '404' not in m.text else None)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=120000)
        for ci in range(7):
            for a in (['tora',1,None],['geum',2,None],['hae',2,[2,2,2,2]]) if ci in (0,2,6) else (['tora',2,None],): print(json.dumps(await pg.evaluate(JS,[ci,*a]),ensure_ascii=False),flush=True)
        print(errs[:4]);await b.close()
asyncio.run(main())
