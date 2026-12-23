import asyncio,sys,json
from playwright.async_api import async_playwright
JS="""async([ci,human,car,up])=>{const o=T3,G=o.GM,S=o.S,P=o.P;await o.open(ci);S.demo=false;S.mute=true;S.assist=1;S.hard=0;const J=S.J;let ends=null;const e0=S.hooks.end;S.hooks.end=f=>{ends=f};let cr=0;S.hooks.crash=()=>cr++;G.start({car,race:true,auto:!human,up});S.cd=.02;
 let t=0,wall=0,vs=0,n=0,low=0,nos=0,dr=0,lt=0,st=0,hist=[],lastS=P.s,stuck=0,imp=0,k0=0,offs=0,rmax=0;const R=()=>Math.random();let lag=[];
 while(!ends&&t<420){const dt=1/60;t+=dt;
  if(human){ // 사람처럼: 0.13초 늦게 보고, 손이 거칠고, 코너 앞에서만 감속
   const la=P.v*.55+10,a=o.CO.at(J,P.s+la);let want=J.two?a.h*.5:0;for(const c of P.nos?[]:G.tr){if(c.fly)continue;const ds=c.s-P.s;if(ds>0&&ds<P.v*1.1&&Math.abs(c.lat-want)<2.6){want=c.lat+(c.lat>a.h*.45?-3.4:3.4);break;}}
   const L=a.h-1.6;want=Math.max(J.two?-2:-L,Math.min(L,want));const x=a.x-a.tz*want,z=a.z+a.tx*want;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));lag.push(Math.max(-1,Math.min(1,d*4.2+ (R()-.5)*.1)));const s=lag.length>8?lag.shift():0;P;o.inp.st=s;const i=Math.floor(((P.s+P.v*1.0)%J.len)/J.ds)%J.n,vm=J.v[Math.min(J.n-1,i)];const hot=P.v>vm*1.12+2;o.inp.br=hot&&Math.abs(s)<.4?1:0;o.inp.dr=hot&&Math.abs(s)>=.4?1:0;o.inp.gas=1;o.inp.nos=P.nosT>.5&&vm>70||P.nos&&vm>60?1:0;}
  G.update(dt);const f=o.CO.at(J,P.s);if(P.sc>.9)wall++;if(!isFinite(P.x+P.v+P.s))return 'NaN at '+t;n++;vs+=P.v;if(P.nos)nos++;if(P.dr)dr++;if(P.v<8&&t>4)low++;if(P.s-lastS<.02&&t>5)stuck++;lastS=P.s;}
 S.hooks.end=e0;return {course:J.id,len:J.len|0,t:+S.t.toFixed(1),rank:P.rank,avg:(vs/n*3.6)|0,max:(S.maxV*3.6)|0,wall:(wall/n*100).toFixed(1)+'%',crash:cr,near:S.nearN,blown:S.blown,nos:(nos/n*100|0)+'%',drift:(dr/n*100|0)+'%',low,stuck,done:!!ends,riv:G.riv.map(r=>(r.s-P.s)|0)}}"""
UPS=[('tora',None),('geum',None),('volt',None)] if len(sys.argv)<3 else [('je',None),('hae',None),('mae',None),('tora',[4,4,4,4]),('mae',[4,4,4,4])]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':320,'height':200});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:500]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=120000)
        for ci in ([int(c) for c in sys.argv[1]] if len(sys.argv)>1 else range(7)):
            for hu in (0,1):
                for car,up in ([('tora',None)] if not hu else UPS): print('H' if hu else 'A',car,up,json.dumps(await pg.evaluate(JS,[ci,hu,car,up]),ensure_ascii=False),flush=True)
        print(errs[:3]);await b.close()
asyncio.run(main())
