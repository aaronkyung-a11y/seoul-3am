# 실제 크롬 창(가상 화면)에서 설치 신호와 앱 id를 확인한다. xvfb-run으로 실행
import asyncio,shutil,time
from playwright.async_api import async_playwright
U='http://localhost:8124/seoul-3am/'
async def main():
    async with async_playwright() as p:
        for bypass in (1,0):
            shutil.rmtree('/tmp/prof',ignore_errors=True)
            cx=await p.chromium.launch_persistent_context('/tmp/prof',executable_path='/usr/bin/google-chrome',headless=False,viewport={'width':844,'height':390},ignore_default_args=['--enable-automation'],args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--no-first-run']+(['--bypass-app-banner-engagement-checks'] if bypass else []))
            pg=cx.pages[0];errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));await pg.goto(U+'?logo=1');t=time.time();c=await cx.new_cdp_session(pg);await pg.wait_for_timeout(1500)
            print('bypass',bypass,await c.send('Page.getAppId'),await c.send('Page.getInstallabilityErrors'));await pg.evaluate("()=>{window.__p=0;const o=BeforeInstallPromptEvent.prototype.prompt;BeforeInstallPromptEvent.prototype.prompt=function(){window.__p++;return o.call(this)}}")
            await pg.click('#gate');await pg.wait_for_function("document.body.dataset.m==='title'&&!document.getElementById('logo')",timeout=200000);print('title',round(time.time()-t,1),'ASK',await pg.evaluate('!!window.S3ASK'));await pg.click('#ins');await pg.wait_for_timeout(700)
            print('panel',await pg.evaluate("()=>[document.getElementById('inp').className,document.getElementById('ip').innerText,window.__p]"));await pg.screenshot(path=f'/home/claude/run3/shots/in{bypass}.png')
            if not bypass:
                for _ in range(30):
                    a=await pg.evaluate("()=>[document.getElementById('ip').hidden,document.getElementById('ip').disabled,document.getElementById('ip').innerText,!!window.S3ASK]")
                    if a[0] or not a[1]: break
                    await pg.wait_for_timeout(1500)
                print(round(time.time()-t,1),a,await pg.inner_text('#it'));await pg.screenshot(path='/home/claude/run3/shots/in2.png')
                if not a[0]: await pg.click('#ip');await pg.wait_for_timeout(500);print('prompted',await pg.evaluate('window.__p'))
            print(errs);await cx.close()
asyncio.run(main())
