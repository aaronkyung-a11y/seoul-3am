import asyncio,base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':960,'height':444});errs=[];pg.on('console',lambda m:errs.append(m.text[:600]) if m.type=='error' and '404' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:600]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1');await pg.wait_for_function('window.ready>=1',timeout=200000)
        for k,(ci,s,cam,tier) in enumerate([(0,1500,0,'high'),(1,9000,0,'mid'),(1,5200,2,'mid'),(2,7300,1,'low'),(0,6900,0,'ultra'),(3,2300,0,'mid')]):
            r=await pg.evaluate("""async([ci,s,cm,tier])=>{const o=T3,G=o.GM;o.applyTier(tier);o.size();await o.open(ci);G.start({car:['tora','geum','volt','tora'][ci],race:true,auto:false});o.S.demo=false;o.S.st='race';o.S.cd=0;G.warp(s,78);G.tr.length=0;G.riv.forEach((r,i)=>{r.s=s+30+i*22;r.lat+=i%2*3});o.S.cam=cm;o.P.nosT=1;o.inp.nos=1;const f=o.CO.at(o.S.J,s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);for(let i=0;i<70;i++){o.inp.st=0;o.inp.nos=1;G.update(.0167);G.camera(.0167,innerWidth/innerHeight);}for(let i=0;i<3;i++)o.step(.0167);return [(o.P.v*3.6)|0,o.P.nos,o.cam.fov|0,o.P.lat,document.getElementById('c').toDataURL('image/jpeg',.9)]}""",[ci,s,cam,tier])
            open(f'/home/claude/run3/shots/n{k}.jpg','wb').write(base64.b64decode(r[4].split(',')[1]));print(r[:4])
        print(errs[:5]);await b.close()
asyncio.run(main())
