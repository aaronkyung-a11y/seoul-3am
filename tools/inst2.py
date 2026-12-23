import asyncio,shutil
from playwright.async_api import async_playwright
U='http://localhost:8124/seoul-3am/'
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--no-first-run','--bypass-app-banner-engagement-checks']
async def main():
    async with async_playwright() as p:
        shutil.rmtree('/tmp/prof',ignore_errors=True)
        cx=await p.chromium.launch_persistent_context('/tmp/prof',executable_path='/usr/bin/google-chrome',headless=False,viewport={'width':844,'height':390},ignore_default_args=['--enable-automation'],args=A)
        pg=cx.pages[0];errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        async def old(r): 
            t=open('/home/claude/run3/repo/manifest.webmanifest').read().replace('"id": "/seoul-3am/"','"id": "./"',1);await r.fulfill(body=t,content_type='application/manifest+json')
        await pg.route('**/manifest.webmanifest',old);await pg.goto(U+'?logo=1');c=await cx.new_cdp_session(pg);await pg.wait_for_timeout(1500);print('예전 id →',(await c.send('Page.getAppId'))['appId']);await pg.unroute('**/manifest.webmanifest')
        await pg.goto(U+'?install=1&logo=1');await pg.evaluate("()=>{window.__p=0;BeforeInstallPromptEvent.prototype.prompt=function(){window.__p++;return Promise.resolve()}}");await pg.wait_for_function('!!window.S3ASK',timeout=60000);print('문 글자',await pg.inner_text('#gate'));await pg.screenshot(path='/home/claude/run3/shots/in3.png');await pg.click('#gate');await pg.wait_for_timeout(300);print('문에서 바로 설치창',await pg.evaluate('window.__p'))
        await pg.wait_for_function("document.body.dataset.m==='title'&&!document.getElementById('logo')",timeout=100000);print('주소',pg.url,'패널',await pg.evaluate("document.getElementById('inp').className"))
        await pg.evaluate("window.S3ASK=null");await pg.click('#ins');await pg.wait_for_timeout(900);print('대기',await pg.inner_text('#it'),'|',await pg.inner_text('#ip'),await pg.evaluate("document.getElementById('ip').disabled"));await pg.screenshot(path='/home/claude/run3/shots/in4.png')
        await pg.evaluate("()=>{window.S3ASK={prompt(){window.__p+=10},userChoice:Promise.resolve({outcome:'accepted'})}}");await pg.wait_for_timeout(700);await pg.screenshot(path='/home/claude/run3/shots/in5.png');await pg.click('#ip');await pg.wait_for_timeout(300);print('켜진 뒤',await pg.evaluate("[window.__p,document.getElementById('inp').className,document.getElementById('toast').textContent]"))
        await pg.evaluate("window.S3ASK=null");await pg.click('#ins');await pg.wait_for_timeout(1200);await pg.wait_for_function("document.getElementById('ip').hidden",timeout=60000);print('못 띄울 때',await pg.inner_text('#it'),await pg.evaluate("document.getElementById('il').innerText"),errs);await pg.click('#ix')
        # 아티팩트 쪽
        await pg.goto('http://localhost:8125/index.html?logo=1&nofar=1');await pg.click('#gate');await pg.wait_for_function("document.body.dataset.m==='title'&&!document.getElementById('logo')",timeout=100000)
        async with cx.expect_page() as np: await pg.click('#ins')
        q=await np.value;print('아티팩트에서 열린 주소',q.url or await q.evaluate('location.href'),errs);await cx.close()
asyncio.run(main())
