import asyncio,sys,json
from playwright.async_api import async_playwright
JS="""async([ci,human,car,hard])=>{const o=T3,G=o.GM,S=o.S,P=o.P,CP=o.CP,K=CP.K;await o.open(ci);S.demo=false;S.mute=true;S.assist=1;S.lv=hard;const J=S.J;let ends=null;const e0=S.hooks.end,ep=S.hooks.pop,es=S.hooks.say;const ev={};S.hooks.pop=t=>{const k=t.replace(/[0-9.]+/g,'#');ev[k]=(ev[k]||0)+1};S.hooks.say=t=>{ev[t]=(ev[t]||0)+1};S.hooks.end=f=>{ends=f};const why={};S.hooks.crash=()=>{};
 const h0=K.hp;G.start({car,race:false,chase:true,auto:!human});S.cd=.02;let t=0,n=0,vs=0,minhp=1,lag=[],lp=1,near=0,mx=0;const R=()=>Math.random();
 while(!ends&&t<420){const dt=1/60;t+=dt;
  if(human){const la=P.v*.55+10,a=o.CO.at(J,P.s+la);let want=J.two?a.h*.5:0;const B=K.blk;if(B&&B.s>P.s-2&&B.s-P.s<P.v*3.2)want=B.gap+(human>1?0:(R()-.5)*3);else for(const c of P.nos?[]:G.tr){if(c.fly||c.pk)continue;const ds=c.s-P.s;if(ds>0&&ds<P.v*1.1&&Math.abs(c.lat-want)<2.6){want=c.lat+(c.lat>a.h*.45?-3.4:3.4);break;}}
   let kick=0;if(human>1&&!B)for(const c of CP.cops){if(!c.fly&&Math.abs(c.s-P.s)<3.2&&Math.abs(c.lat-P.lat)<3.4)kick=Math.sign(c.lat-P.lat)*.7;}
   const L=a.h-1.6;want=Math.max(J.two?-2:-L,Math.min(L,want));const x=a.x-a.tz*want,z=a.z+a.tx*want;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));lag.push(Math.max(-1,Math.min(1,d*4.2+(R()-.5)*.1+kick)));const s=lag.length>8?lag.shift():0;o.inp.st=s;const i=Math.floor(((P.s+P.v)%J.len)/J.ds)%J.n,vm=J.v[Math.min(J.n-1,i)];const hot=P.v>vm*1.12+2;o.inp.br=hot&&Math.abs(s)<.4?1:0;o.inp.dr=hot&&Math.abs(s)>=.4?1:0;o.inp.gas=1;o.inp.nos=P.nosT>.5&&vm>70||P.nos&&vm>60?1:0;}
  G.update(dt);if(!isFinite(P.x+P.v+P.s+K.hp))return 'NaN at '+t;for(const c of CP.cops)if(!isFinite(c.x+c.s+c.lat+c.v))return 'cop NaN '+JSON.stringify(c.role);n++;vs+=P.v;minhp=Math.min(minhp,K.hp);mx=Math.max(mx,CP.cops.length);if(K.near<30)near++;}
 S.hooks.end=e0;S.hooks.pop=ep;S.hooks.say=es;return {c:J.id,end:ends?(ends.bust?'BUST '+(ends.f*100|0)+'%':'OUT'):'timeout',t:+S.t.toFixed(0),avg:(vs/n*3.6)|0,kills:K.kills,heat:K.heat,blown:S.blown,minhp:+minhp.toFixed(2),near:(near/n*100|0)+'%',mx,ev}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':320,'height':200});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:500]));pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=120000)
        cs=[int(c) for c in sys.argv[1]] if len(sys.argv)>1 else range(7)
        for ci in cs:
            for hu,hd in ((1,0),(1,1),(2,1),(2,1),(2,2),(2,2),(2,3),(2,3)):
                print(['A','H-','H+'][hu],['쉬움','보통','어려움','지옥'][hd],json.dumps(await pg.evaluate(JS,[ci,hu,'geum',hd]),ensure_ascii=False),flush=True)
        print(errs[:4]);await b.close()
asyncio.run(main())
