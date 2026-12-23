import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':640,'height':360});errs=[];pg.on('console',lambda m:errs.append(m.text[:900]) if '404' not in m.text else 0)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=200000)
        print(await pg.evaluate("""async()=>{const o=T3,G=o.GM;await o.open(0);G.start({car:'tora',race:true,auto:false});o.S.demo=false;o.S.st='race';G.warp(700,60);for(let i=0;i<3;i++)o.step(.0167);const L=o.CO.C.chunks.filter(c=>c[0].isPoints);const m=L[0][0],g=m.geometry,P=o.P;const pos=g.attributes.position,ag=g.attributes.aG;let near=[];for(let i=0;i<pos.count;i++){const d=Math.hypot(pos.getX(i)-P.x,pos.getZ(i)-P.z);if(d<60)near.push([d|0,(pos.getY(i)-P.y).toFixed(1),ag.getX(i),ag.getW(i)]);}
          return {n:L.length,vis:m.visible,cnt:pos.count,near:near.slice(0,4),prem:m.material.premultipliedAlpha,bl:m.material.blending,tr:m.material.transparent,px:m.material.uniforms.uPx.value,night:o.EN.U.uNight.value,parent:!!m.parent,pp:!!(m.parent&&m.parent.parent),gl:m.material.uniforms.uNight===o.EN.U.uNight, isP:m.isPoints,prog:o.r.info.programs.length, fs:m.material.fragmentShader.slice(-420)}}"""));print(errs[:4]);await b.close()
asyncio.run(main())
