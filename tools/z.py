# 한 장면 찍기: z.py <코스> <거리> <이름> [끼울 코드] [화질] [속도] [dpr] [모드 r|t|c|d] [차]
import asyncio,sys,base64
from playwright.async_api import async_playwright
A=sys.argv[1:]+['']*9;ci=int(A[0]);s=float(A[1]);nm=A[2];pre=A[3];ti=A[4] or 'mid';sp=float(A[5] or 0);dp=float(A[6] or 1);md=A[7] or 'r';car=A[8] or 'tora'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=dp);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        u=await pg.evaluate("""async([ci,s,ti,pre,sp,md,car])=>{const o=T3,G=o.GM,S=o.S,P=o.P;o.applyTier(ti);o.size();await o.open(ci);G.start({car,paint:null,race:md==='r',chase:md==='c',riot:md==='d',auto:true});S.demo=false;S.st='race';const J=S.J;G.warp(s,sp||30);const f=o.CO.at(J,s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);for(let i=0;i<14;i++)G.update(1/60),G.camera(1/60,innerWidth/innerHeight);if(!sp){P.v=0;o.S.auto=false}if(pre)await (new Function('o','return (async()=>{'+pre+'})()'))(o);for(let i=0;i<6;i++){if(!sp)P.v=0;o.step(1/60);await new Promise(q=>setTimeout(q,0))}return o.r.domElement.toDataURL('image/png')}""",[ci,s,ti,pre,sp,md,car])
        open(f'/home/claude/run3/shots/{nm}.png','wb').write(base64.b64decode(u.split(',')[1]));print(errs);await b.close()
asyncio.run(main())
