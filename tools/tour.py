# 코스를 따라가며 폰 가로 화면 크기로 찍는다: tour.py <코스> <간격 m> <등급> [시작] [끝] [배율]
import asyncio,sys,base64,glob,os
from playwright.async_api import async_playwright
ci=int(sys.argv[1]);st=float(sys.argv[2]);ti=sys.argv[3];a0=float(sys.argv[4]) if len(sys.argv)>4 else 130;a1=float(sys.argv[5]) if len(sys.argv)>5 else 1e9;dpr=float(sys.argv[6]) if len(sys.argv)>6 else 1
JS="""async([ci,s,ti,first])=>{const o=T3,G=o.GM,S=o.S,P=o.P;if(first){o.applyTier(ti);o.size();await o.open(ci);G.start({car:'tora',paint:null,race:true,auto:true});S.demo=false;S.st='race'}
const J=S.J;if(s>J.len-440)return null;S.st='race';G.warp(s,55);const f=o.CO.at(J,s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);for(let i=0;i<14;i++)G.update(1/60),G.camera(1/60,innerWidth/innerHeight);for(let i=0;i<4;i++){o.step(1/60);await new Promise(q=>setTimeout(q,0))}return o.r.domElement.toDataURL('image/jpeg',.9)}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=dpr);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        for f in glob.glob('/home/claude/run3/shots/to_*.jpg'): os.remove(f)
        s=a0;i=0;L=[]
        while s<a1:
            u=await pg.evaluate(JS,[ci,s,ti,i==0])
            if not u: break
            open(f'/home/claude/run3/shots/to_{i:03d}.jpg','wb').write(base64.b64decode(u.split(',')[1]));L.append(round(s));s+=st;i+=1
        print(len(L),L,errs[:6]);await b.close()
asyncio.run(main())
