import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        cx=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:500]) if m.type in('error',) and '404' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:700]))
        S='/home/claude/run3/shots/'
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1');await pg.wait_for_function('window.ready>=2',timeout=150000);await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=90000)
        await pg.evaluate("""()=>{const o=T3;o.S.cd=0;o.S.st='race';const A=o.AU.A,c=A.ctx;const an=c.createAnalyser();an.fftSize=2048;A.sfx.connect(an);window.AN=an;o.GM.warp(o.S.J.start+600,75);}""")
        await pg.wait_for_timeout(2500);lv=[]
        for i in range(12):
            lv.append(await pg.evaluate("()=>{const d=new Float32Array(2048);AN.getFloatTimeDomainData(d);let m=0,r=0;for(const v of d){m=Math.max(m,Math.abs(v));r+=v*v}return [+m.toFixed(2),+Math.sqrt(r/2048).toFixed(3)]}"));await pg.wait_for_timeout(180)
        print('audio peak/rms',lv,await pg.evaluate("()=>[T3.AU.A.ctx.state,Object.keys(T3.AU.A.buf).length,T3.AU.A.eng.length,!!T3.AU.A.mus]"))
        # 니트로 장면
        await pg.evaluate("()=>{T3.P.nosT=1;T3.S.auto=false;}");await pg.keyboard.down('ShiftLeft');await pg.wait_for_timeout(6000);await pg.screenshot(path=S+'f0.png');await pg.keyboard.up('ShiftLeft');print(await pg.evaluate("()=>[(T3.P.v*3.6)|0,T3.P.nos,T3.cam.fov|0]"))
        await pg.evaluate("()=>{const o=T3;o.GM.warp(o.S.J.len-150,75);o.S.st='race';}");await pg.wait_for_function("document.body.dataset.m==='end'",timeout=90000);await pg.wait_for_timeout(1500);await pg.screenshot(path=S+'f1.png')
        await pg.tap('#e1');await pg.wait_for_timeout(800);await pg.wait_for_function("document.body.dataset.m==='play'",timeout=90000);await pg.wait_for_timeout(1500);await pg.tap('#pz');await pg.wait_for_timeout(500);await pg.screenshot(path=S+'f2.png');await pg.tap('#ob2');await pg.wait_for_timeout(300);await pg.screenshot(path=S+'f3.png');await pg.tap('#ox');await pg.tap('#qt');await pg.wait_for_timeout(1500)
        await pg.tap('#cs button:nth-child(3)');await pg.wait_for_timeout(1500);await pg.wait_for_function("!document.getElementById('fade').classList.contains('on')",timeout=90000);await pg.wait_for_timeout(1500);await pg.tap('#cr');await pg.wait_for_timeout(1500);await pg.screenshot(path=S+'f4.png')
        print(await pg.evaluate("()=>[T3.S.J.id,document.body.dataset.m,T3.r.info.memory.geometries,T3.r.info.memory.textures]"),errs[:5]);await b.close()
asyncio.run(main())
