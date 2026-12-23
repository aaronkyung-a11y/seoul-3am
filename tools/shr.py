import asyncio
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
UA={'android':None,'ios':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1','kakao':'Mozilla/5.0 (Linux; Android 15; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0 Mobile Safari/537.36 KAKAOTALK 11.0'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        for (w,h,n,ua) in ((844,390,'L','android'),(390,844,'P','kakao'),(667,375,'S','ios')):
            cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,user_agent=UA[ua],permissions=['clipboard-read','clipboard-write']);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
            await pg.add_init_script("navigator.share=undefined")
            await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1');await pg.wait_for_function('window.ready>=2',timeout=150000);await pg.wait_for_timeout(900);await pg.screenshot(path=S+f'y{n}0.png')
            await pg.tap('#ins');await pg.wait_for_timeout(400);await pg.screenshot(path=S+f'y{n}1.png');print(ua,await pg.evaluate("()=>[document.getElementById('ia').href,document.getElementById('il').innerText]"));await pg.tap('#ix')
            await pg.tap('#shr');await pg.wait_for_timeout(500);print(await pg.evaluate("navigator.clipboard.readText()"),'|',await pg.inner_text('#toast'));await pg.screenshot(path=S+f'y{n}2.png')
            if n=='P':
                await pg.evaluate("()=>{window.__s=null;navigator.share=async o=>{window.__s=o};const o=T3;o.set.mode='d'}");await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=90000);await pg.evaluate("()=>{T3.S.cd=.01}");await pg.wait_for_timeout(900);await pg.evaluate("()=>{T3.S.score=512300;T3.S.left=.1}");await pg.wait_for_function("document.body.dataset.m==='end'",timeout=60000);await pg.wait_for_timeout(900);await pg.screenshot(path=S+f'y{n}3.png');await pg.tap('#e4');await pg.wait_for_timeout(300);print(await pg.evaluate("()=>JSON.stringify(window.__s)"))
            print(errs);await cx.close()
        await b.close()
asyncio.run(main())
