# 골인 뒤 장면: goal.py <코스들> <모드 r|t|d|c>. 골인 앞 350 m에서 실제처럼 달려 들어간다
import asyncio,sys,base64
from playwright.async_api import async_playwright
CS=[int(c) for c in sys.argv[1].split(',')];MD=sys.argv[2] if len(sys.argv)>2 else 'r'
JS="""async([ci,md])=>{const o=T3,G=o.GM,S=o.S,P=o.P,out=[],log=[];o.applyTier('mid');o.size();await o.open(ci);const J=S.J;G.start({car:'tora',paint:null,race:md==='r',chase:md==='c',riot:md==='d',auto:false});S.demo=false;S.st='race';
const goal=J.loop?J.len+J.start:J.len-420;G.warp(goal-350,62);const f=o.CO.at(J,P.s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);let fin=-1;
for(let i=0;i<60*9+30*24&&(fin<0||i<fin+30*24);i++){const a=o.CO.at(J,P.s+40);let d=Math.atan2(a.x-P.x,-(a.z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));o.inp.st=S.auto?0:Math.max(-1,Math.min(1,d*4));o.inp.gas=1;o.step(fin<0?1/60:1/30);await new Promise(q=>setTimeout(q,i%6?0:10));
 if(fin<0&&S.st==='done')fin=i;if(fin>=0&&(i-fin)%60===5||fin<0&&i%200===60){out.push(o.r.domElement.toDataURL('image/jpeg',.82));log.push([+((i-(fin<0?i:fin))/30).toFixed(1),S.st,Math.round(P.s-goal),Math.round(P.v*3.6),+P.lat.toFixed(1),G.riv.map(r=>Math.round(r.s-goal)).join('/'),Math.round(J.len-goal),o.S.cam])}}
return [out,log]}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':384,'height':216});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000);await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        for ci in CS:
            a,l=await pg.evaluate(JS,[ci,MD]);print('코스',ci,MD);[print('  ',i,x) for i,x in enumerate(l)]
            for i,u in enumerate(a): open(f'/home/claude/run3/shots/go{ci}_{i:02d}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        print(errs);await b.close()
asyncio.run(main())
