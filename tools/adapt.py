# 화질 자동 조절을 가상의 폰으로 시험한다
import asyncio
from playwright.async_api import async_playwright
JS="""()=>{const o=T3,ad=o.ad,out=[];const MP=o.LAD.map(([t,s])=>({high:1.5,mid:.8,low:.44}[t]*s*s));
const dev={'절전으로 30장에 묶인 빠른 폰':()=>33.4,'CPU가 느린 폰(26ms)':()=>26,'그래픽이 느린 폰':i=>Math.max(16.7,8+MP[i]*32),'아주 느린 폰':i=>Math.max(16.7,12+MP[i]*70),'빠른 폰':()=>16.7,'중간(high만 느림)':i=>Math.max(16.7,6+MP[i]*14)};
for(const k in dev){Object.assign(ad,{q:[],t:0,i:2,good:0,age:99,lock:0,hold:0,from:-1,ms0:0,wait:0});const L=[ad.i];for(let n=0;n<120;n++){o.judge(dev[k](ad.i)*(1+(n*7919%13-6)*.004));if(L[L.length-1]!==ad.i)L.push(ad.i)}out.push(k+': '+L.map(i=>o.LAD[i].join('·')).join(' → ')+'  ('+dev[k](ad.i).toFixed(0)+'ms)')}return out.join('\\n')}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);pg=await b.new_page(viewport={'width':400,'height':200});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000);print(await pg.evaluate(JS),errs);await b.close()
asyncio.run(main())
