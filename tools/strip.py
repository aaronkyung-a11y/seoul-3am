# 연속 장면: strip.py <코스> <거리> <이름> <준비 코드> <프레임 수> <몇 프레임마다 찍기> [모드] [속도] [화질] [매 프레임 코드] [dt분모]
import asyncio,sys,base64
from playwright.async_api import async_playwright
A=sys.argv[1:]+['']*12;ci=int(A[0]);s=float(A[1]);nm=A[2];pre=A[3];n=int(A[4]);ev=int(A[5]);md=A[6] or 'r';sp=float(A[7] or 55);ti=A[8] or 'mid';fr=A[9];hz=float(A[10] or 30)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':844,'height':390});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and '404' not in m.text else 0)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        await pg.evaluate("""async([ci,s,ti,pre,sp,md])=>{const o=T3,G=o.GM,S=o.S,P=o.P;o.applyTier(ti);o.size();await o.open(ci);G.start({car:'tora',paint:null,race:md==='r',chase:md==='c',riot:md==='d',auto:true});S.demo=false;S.st='race';const J=S.J;G.warp(s,sp);const f=o.CO.at(J,s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);for(let i=0;i<14;i++)G.update(1/60),G.camera(1/60,innerWidth/innerHeight);S.auto=true;if(pre)await (new Function('o','return (async()=>{'+pre+'})()'))(o)}""",[ci,s,ti,pre,sp,md])
        k=0
        for i in range(n):
            u=await pg.evaluate("""async([i,g,fr,hz])=>{const o=T3;if(fr)(new Function('o','i',fr))(o,i);o.step(1/hz);await new Promise(q=>setTimeout(q,0));return g?[o.r.domElement.toDataURL('image/jpeg',.9),o.log||'']:null}""",[i,i%ev==0,fr,hz])
            if u: open(f'/home/claude/run3/shots/{nm}{k:02d}.jpg','wb').write(base64.b64decode(u[0].split(',')[1]));k+=1;u[1] and print(i,u[1])
        print(k,errs);await b.close()
asyncio.run(main())
