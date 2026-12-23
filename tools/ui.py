import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for (w,h,n) in [(390,844,'P')]:
            cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1.5);pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:500]) if m.type=='error' and '404' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:500]))
            await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1')
            try:await pg.wait_for_function('window.ready>=2',timeout=150000)
            except Exception:print('fail',await pg.inner_text('#lt'),errs[:4]);continue
            await pg.wait_for_timeout(3500);await pg.screenshot(path=f'/home/claude/run3/shots/ui{n}0.png');await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=90000)
            await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/home/claude/run3/shots/ui{n}1.png')
            await pg.evaluate("()=>{const o=T3;o.S.st='race';o.S.cd=0;o.GM.warp(o.S.J.start+500,60);o.S.st='race';o.P.nosT=.8;}");await pg.wait_for_timeout(5000);await pg.evaluate("()=>{T3.S.hooks.pop('아슬아슬',3)}");await pg.wait_for_timeout(300);await pg.screenshot(path=f'/home/claude/run3/shots/ui{n}2.png');print(n,await pg.evaluate("()=>[T3.P.s|0,(T3.P.v*3.6)|0,T3.S.st]"),errs[:3]);await cx.close()
        await b.close()
asyncio.run(main())
