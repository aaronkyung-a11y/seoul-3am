import asyncio,base64,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':640});errs=[];pg.on('console',lambda m:errs.append(m.text[:600]) if m.type=='error' and '404' not in m.text else 0)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=200000)
        for k,(ci,s) in enumerate([(0,700),(2,8200)]):
            r=await pg.evaluate("""async([ci,s])=>{const o=T3,G=o.GM;o.applyTier('high');o.size();await o.open(ci);G.start({car:'tora',race:true,auto:false});o.S.demo=false;o.S.st='race';o.S.cd=0;G.warp(s,60);const f=o.CO.at(o.S.J,s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);for(let i=0;i<10;i++){G.update(.0167);G.camera(.0167,innerWidth/innerHeight);}for(let i=0;i<2;i++)o.step(.0167);for(let i=0;i<2;i++)o.draw(.0167,{blur:0});return document.getElementById('c').toDataURL('image/jpeg',.93)}""",[ci,s])
            open(f'/home/claude/run3/shots/s{k}.jpg','wb').write(base64.b64decode(r.split(',')[1]))
        print(errs[:3]);await b.close()
asyncio.run(main())
