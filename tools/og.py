import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':1200,'height':630});await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        print(await pg.evaluate("""async()=>{const o=T3,G=o.GM,S=o.S,P=o.P,K=o.CP.K,cops=o.CP.cops;document.querySelectorAll('#hd,#ti,#load,#fade').forEach(e=>e.style.display='none');o.applyTier('high');o.size();S.demo=false;await o.open(0);G.start({car:'tora',race:false,chase:true,auto:true});S.cd=.02;S.cam=1;let n=0;while(n++<9000){G.update(1/60);if(n%2)G.camera(1/30,1200/630);K.hp=1;K.heat=Math.max(K.heat,4);K.hx=4;if(P.s>8200&&cops.filter(c=>!c.fly&&c.s-P.s>-1&&c.s-P.s<9&&Math.abs(c.lat-P.lat)>2.4).length>=1&&P.v>60)break;if(S.st==='done')break;}const f=o.CO.at(S.J,P.s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);for(let i=0;i<4;i++)o.step(.012);const h=document.createElement('h1');h.innerHTML='서울<em style="font-style:normal;color:#ff9a3d">3AM</em>';h.style.cssText='position:absolute;left:52px;top:34px;font-size:170px;transform:skewX(-10deg);letter-spacing:-.03em;text-shadow:0 3px 34px #000c;z-index:50';document.body.append(h);return [n,P.s|0,P.v*3.6|0,cops.map(c=>(c.s-P.s).toFixed(0)+' '+(c.lat-P.lat).toFixed(1))]}"""))
        await pg.screenshot(path='/home/claude/run3/pwa/icons/og.jpg',type='jpeg',quality=86);await b.close()
asyncio.run(main())
