import asyncio
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
JS="""async([wait,kind])=>{const o=T3,G=o.GM,S=o.S,P=o.P,K=o.CP.K;let n=0,done=false;const st=n=>{for(let i=0;i<n;i++){G.update(1/60);if(i%2==0)G.camera(1/30,innerWidth/innerHeight);}};
 if(kind){ // 준비
  const s0={car:G.tr.filter(c=>!c.fly&&!c.pk&&c.dir>0&&c.k!=='bus'&&c.s-P.s>10),bus:G.tr.filter(c=>!c.fly&&(c.k==='truck'||c.k==='bus')&&c.s-P.s>10)}[kind];
  let c=s0&&s0[0];if(kind==='riv')c=G.riv.sort((a,b)=>a.s-b.s)[2];if(kind==='blk'){let m=0;while(!(K.blk&&K.blk.s-P.s<90&&K.blk.s>P.s)&&m++<15000){K.hp=1;K.heat=Math.max(2,K.heat);G.update(1/60);}c=K.blk.cars[1]||K.blk.cars[0];}
  if(!c)return 'none';const s=c.s-46;const f=o.CO.at(S.J,s);P.s=s;P.lat=c.lat;P.x=f.x-f.tz*P.lat;P.z=f.z+f.tx*P.lat;P.y=f.y;P.th=Math.atan2(f.tx,-f.tz);P.v=88;S.auto=false;o.inp.st=0;o.inp.gas=1;o.inp.nos=1;P.nosT=1;await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);const b=S.blown,v0=P.v;let k=0;while(S.blown===b&&k++<200)st(1);wait+=0;window.V0=v0;}
 st(wait);for(let i=0;i<2;i++)o.step(.0167);return [P.v.toFixed(0),S.blown,S.bc,K.hp.toFixed(2),P.nosT.toFixed(2)]}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:400]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000);k=0
        for kind,ci,m in (('car',2,'r'),('bus',2,'r'),('riv',0,'r'),('blk',1,'c')):
            await pg.evaluate(f"async()=>{{const o=T3;o.applyTier('mid');o.size();o.S.demo=false;o.S.traf=2.2;await o.open({ci});o.mode('play');document.getElementById('wt').hidden={'false' if m=='c' else 'true'};document.getElementById('rk').hidden={'true' if m=='c' else 'false'};o.GM.start({{car:'tora',race:{'true' if m=='r' else 'false'},chase:{'true' if m=='c' else 'false'},auto:true}});o.S.cd=.02;o.S.cam=0;for(let i=0;i<60*14;i++)o.GM.update(1/60);}}")
            for w,kd in ((9,kind),(16,'')):
                print(kind,await pg.evaluate(JS,[w,kd]));await pg.screenshot(path=S+f'bm{k}.jpg',type='jpeg',quality=88);k+=1
        print(errs[:3]);await b.close()
asyncio.run(main())
