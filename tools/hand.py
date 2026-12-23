# 핸들링 재기: 곧은 길에서 끝까지 꺾었을 때 옆으로 얼마나 가나, 차로 하나(3.3 m)를 바꾸는 데 몇 초, 손가락 30px의 효과, 드리프트로 도는 반지름
import asyncio,sys
from playwright.async_api import async_playwright
JS="""async()=>{const o=T3,G=o.GM,S=o.S,P=o.P,out=[];await o.open(4);const J=S.J;S.assist=.15;
let s0=0,b=1e9;for(let s=1500;s<9000;s+=50){let k=0;for(let q=0;q<400;q+=8)k=Math.max(k,Math.abs(o.CO.at(J,s+q).kap));if(k<b){b=k;s0=s}}
const run=(v,dr,car)=>{G.start({car,race:false,auto:false});S.demo=false;S.st='race';S.traf=0;G.warp(s0,v);G.tr.length=0;P.lat=-4;const a=o.CO.at(J,s0);P.x=a.x-a.tz*-4;P.z=a.z+a.tx*-4;P.v=v;const L=[];let t33=null,th0=P.th,w=0;for(let i=0;i<72;i++){o.inp.st=1;o.inp.gas=1;o.inp.br=0;o.inp.nos=0;o.inp.dr=dr;G.tr.length=0;const t0=P.th;G.update(1/60);w=Math.max(w,(P.th-t0)*60);const d=P.lat+4;if(t33===null&&d>=3.3)t33=(i+1)/60;if(i===17||i===29)L.push(+d.toFixed(1));if(d>8)break}return [L.join('/'),t33&&t33.toFixed(2),'반지름 '+Math.round(v/Math.max(.01,w))]};
for(const as of [0,.15]){S.assist=as;G.start({car:'tora',race:false,auto:false});S.demo=false;S.st='race';S.traf=0;G.warp(s0,62);const a=o.CO.at(J,s0);P.lat=-5;P.x=a.x+a.tz*5;P.z=a.z-a.tx*5;const L=[];for(let i=0;i<150;i++){o.inp.st=i<14?1:0;o.inp.gas=1;o.inp.dr=0;G.tr.length=0;G.update(1/60);if(i%15===14)L.push(+(P.lat+5).toFixed(1))}out.push('0.23초 톡 치고 놓기(보조 '+as+'): 0.25초마다 옆으로 '+L.join(' '))}S.assist=.15;
for(const v of [28,45,62,80])out.push(Math.round(v*3.6)+' km/h  그냥 '+run(v,0,'tora').join(', ')+'  |  드리프트 '+run(v,1,'tora').join(', '));return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);pg=await b.new_page(viewport={'width':320,'height':180});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        print('속도 | 0.3초/0.5초 뒤 옆으로 간 m, 차로 하나 바꾸는 초, 도는 반지름 m');print('\n'.join(await pg.evaluate(JS)),errs);await b.close()
asyncio.run(main())
