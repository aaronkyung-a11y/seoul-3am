import asyncio,sys,base64
from playwright.async_api import async_playwright
import cv2,numpy as np
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':720,'height':440});errs=[];pg.on('console',lambda m:errs.append(m.text[:600]) if m.type=='error' and '404' not in m.text else 0);pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=120000)
        await pg.evaluate("async()=>{const o=T3;o.applyTier('high');o.size();await o.open(3);}")
        I=[]
        for cid in (sys.argv[1] if len(sys.argv)>1 else 'tora,geum,volt').split(','):
            for az,h,d,f in [(0.0,1.25,5.2,48),(.75,1.0,5.6,46),(1.57,.7,6.0,42),(2.5,1.0,5.6,46)]:
                r=await pg.evaluate("""([cid,az,h,d,f])=>{const o=T3,G=o.GM;if(o.cid!==cid){o.cid=cid;G.start({car:cid,race:false,auto:true});o.S.st='race';}G.warp(3000,0);const P=o.P;P.v=0;o.S.demo=false;G.update(.0001);const y=P.th+az;const c=o.cam;c.position.set(P.x-Math.sin(y)*d,P.y+h,P.z+Math.cos(y)*d);c.up.set(0,1,0);c.lookAt(P.x,P.y+.55,P.z);c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld();o.EN.U.uCam.value.copy(c.position);G.camS.px_=600;o.CO.visible(P.s);o.S.cutc=0;for(let i=0;i<3;i++)o.draw(.016,{blur:0});return document.getElementById('c').toDataURL('image/jpeg',.92)}""",[cid,az,h,d,f])
                I.append(cv2.imdecode(np.frombuffer(base64.b64decode(r.split(',')[1]),np.uint8),1))
        n=len(I)//2;cv2.imwrite('/home/claude/run3/shots/car.jpg',np.vstack([np.hstack(I[i*2:i*2+2]) for i in range(n)]),[1,90]);print(errs[:4]);await b.close()
asyncio.run(main())
