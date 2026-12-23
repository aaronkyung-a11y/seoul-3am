# 차를 앞뒤에서 찍는다: cars.py <차 id들> [끼울 코드]
import asyncio,sys,base64
from playwright.async_api import async_playwright
ids=sys.argv[1].split(',');ex=sys.argv[2] if len(sys.argv)>2 else ''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':500,'height':560},device_scale_factor=1.6);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' and '404' not in m.text else 0)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        await pg.evaluate("async()=>{const o=T3;o.applyTier('ultra');o.size();await o.open(0);const f=o.CO.at(o.CJ[0],700);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true)}")
        for i,id in enumerate(ids):
            for k,y in enumerate((2.45,-.62)):
                u=await pg.evaluate("""async([car,y,ex,i])=>{const o=T3,G=o.GM;const opt={car,paint:null,race:false,auto:true};if(ex)(new Function('o','opt','i',ex))(o,opt,i);G.start(opt);o.S.demo=true;o.S.st='race';o.S.gar=1;const f=o.CO.at(o.S.J,700);o.P.s=700;o.P.lat=f.h*.5;o.P.x=f.x-f.tz*o.P.lat;o.P.z=f.z+f.tx*o.P.lat;o.P.y=f.y;o.P.th=Math.atan2(f.tx,-f.tz);for(let q=0;q<4;q++){G.orb.y=y;o.step(1/60);await new Promise(r=>setTimeout(r,0))}return o.r.domElement.toDataURL('image/jpeg',.92)}""",[id,y,ex,i])
                open(f'/home/claude/run3/shots/car_{i}_{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        print(errs);await b.close()
asyncio.run(main())
import cv2,numpy as np
A=[]
for i in range(len(ids)):
    for k in (0,1):
        a=cv2.imread(f'/home/claude/run3/shots/car_{i}_{k}.jpg');h,w=a.shape[:2];A.append(cv2.resize(a[int(h*.10):int(h*.62)],(620,int(620*.52*h/w)),interpolation=cv2.INTER_AREA))
n=int(sys.argv[3]) if len(sys.argv)>3 else 2
while len(A)%n:A.append(A[0]*0)
cv2.imwrite('/home/claude/run3/shots/g.jpg',np.vstack([np.hstack(A[i:i+n]) for i in range(0,len(A),n)]))
