# 가로 고정: 세로면 안내, 가로로 돌리면 사라짐, 달리다 세로가 되면 멈춤, 첫 터치에 전체 화면+가로 잠금을 부르는지
import asyncio
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        cx=await b.new_context(viewport={'width':384,'height':678},has_touch=True,is_mobile=True);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.add_init_script("window.__L=[];Element.prototype.requestFullscreen=function(o){__L.push('전체 화면 '+navigator.userActivation.isActive);window.__fs=1;return Promise.resolve()};ScreenOrientation.prototype.lock=function(k){__L.push('잠금 '+k+(window.__fs?' 됨':' 거절'));return window.__fs?Promise.resolve():Promise.reject(new Error('x'))}")
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&rot=1&nofar=1&real=1&logo=1');await pg.wait_for_timeout(500);print('켤 때',await pg.evaluate("[__L,document.getElementById('rot').hidden]"));await pg.screenshot(path=S+'r0.png');await pg.tap('#gate');await pg.wait_for_timeout(300);print('첫 터치',await pg.evaluate("__L"))
        await pg.wait_for_function("document.body.dataset.m==='title'&&!document.getElementById('logo')",timeout=200000);await pg.wait_for_timeout(700);print('세로 첫 화면: 안내 숨김?',await pg.evaluate("document.getElementById('rot').hidden"));await pg.screenshot(path=S+'r1.png')
        await pg.set_viewport_size({'width':844,'height':384});await pg.wait_for_timeout(1200);print('가로: 숨김?',await pg.evaluate("document.getElementById('rot').hidden"));await pg.screenshot(path=S+'r2.png')
        await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=90000);await pg.wait_for_timeout(1500);await pg.screenshot(path=S+'r3.png');await pg.evaluate("T3.S.cd=.01");await pg.wait_for_timeout(2500);await pg.screenshot(path=S+'r4.png')
        await pg.set_viewport_size({'width':384,'height':678});await pg.wait_for_timeout(800);print('달리다 세로',await pg.evaluate("[document.body.dataset.m,document.getElementById('rot').hidden]"));await pg.tap('#r1');print(await pg.evaluate("__L.slice(-2)"));await pg.tap('#r2');await pg.wait_for_timeout(300);print('세로로 계속',await pg.evaluate("[document.body.dataset.m,document.getElementById('rot').hidden]"));await pg.set_viewport_size({'width':844,'height':384});await pg.wait_for_timeout(500);await pg.tap('#rs');await pg.wait_for_timeout(300);print(await pg.evaluate("document.body.dataset.m"),errs);await b.close()
asyncio.run(main())
