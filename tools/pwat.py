import asyncio,re,time
from playwright.async_api import async_playwright
U='http://127.0.0.1:8124/seoul-3am/';R='/home/claude/run3/repo/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        cx=await b.new_context(viewport={'width':640,'height':320});pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:400]));pg.on('response',lambda r:errs.append(f'{r.status} {r.url}') if r.status>=400 else 0)
        await pg.goto(U+'?logo=1');await pg.click('#gate');await pg.wait_for_timeout(1800);print('logo',await pg.evaluate("()=>{const l=document.getElementById('logo'),v=l&&l.querySelector('video');return [!!l,l&&l.className,v&&v.currentTime]}"));await pg.screenshot(path='/home/claude/run3/shots/logo.png')
        t=time.time();await pg.wait_for_function("document.body.dataset.m==='title'",timeout=200000);await pg.wait_for_timeout(6000);print('title',round(time.time()-t,1))
        t=time.time()
        while not await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active&&r.active.state==='activated'))") and time.time()-t<100: await pg.wait_for_timeout(500)
        print('sw active',await pg.evaluate("caches.open('s3am-files').then(c=>c.keys()).then(k=>k.length)"),'logo gone',await pg.evaluate("!document.getElementById('logo')"))
        await cx.set_offline(True);n=len(errs);await pg.goto(U+'?logo=1');await pg.click('#gate');await pg.wait_for_timeout(2600);print('offline logo',await pg.evaluate("()=>{const l=document.getElementById('logo'),v=l&&l.querySelector('video');return [!!l,l&&l.className,v&&v.currentTime]}"));await pg.wait_for_function("document.body.dataset.m==='title'",timeout=200000);print('offline title OK',errs[n:][:4]);await cx.set_offline(False)
        # 새 판
        s=open(R+'sw.js').read();j=open(R+'pwa.js').read();open(R+'sw.js','w').write(re.sub(r'("pwa.js": ")\w+',r'\g<1>0000000000',s))
        try:
            await pg.goto(U);await pg.wait_for_function("document.body.dataset.m==='title'",timeout=200000);await pg.wait_for_function("document.getElementById('ins').textContent==='새 판으로 바꾸기'&&!document.getElementById('ins').hidden",timeout=60000);print('update button');await pg.screenshot(path='/home/claude/run3/shots/upd.png');
            async with pg.expect_navigation(timeout=60000): await pg.click('#ins')
            await pg.wait_for_function("document.body.dataset.m==='title'",timeout=200000);print('updated',await pg.evaluate("caches.open('s3am-files').then(c=>c.keys()).then(k=>[k.length,k.filter(x=>/0000000000/.test(x.url)).length])"))
        finally: open(R+'sw.js','w').write(s)
        print(errs[:5]);await b.close()
asyncio.run(main())
