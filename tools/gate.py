import asyncio,time
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        for early in (1,0):
            cx=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
            await pg.goto('http://127.0.0.1:8123/index.html?logo=1&test=1&nofar=1',wait_until='commit');await pg.wait_for_selector('#gate');
            if not early: await pg.wait_for_function("document.getElementById('lt').textContent==='준비됐습니다'",timeout=90000)
            await pg.wait_for_timeout(300);await pg.screenshot(path=S+f'gt{early}.png');print('before',await pg.evaluate("()=>[!!window.S3AC,document.body.dataset.m]"));await pg.tap('#gate')
            await pg.wait_for_timeout(1500);print('logo',await pg.evaluate("()=>{const v=document.querySelector('#logo img');return v&&[v.naturalWidth,+getComputedStyle(v).opacity,S3AC.state]}"))
            t=time.time();await pg.wait_for_function("document.body.dataset.m==='title'&&!document.getElementById('logo')",timeout=90000);await pg.wait_for_timeout(1500)
            print('title',await pg.evaluate("""async()=>{const A=T3.AU.A,c=A.ctx,an=c.createAnalyser();an.fftSize=4096;const o=c.destination;A.mus&&A.mus.s.connect(an);const d=new Float32Array(4096);await new Promise(r=>setTimeout(r,700));an.getFloatTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));return [c===S3AC,c.state,A.mus&&A.mus.n,+m.toFixed(2)]}"""),errs);await pg.screenshot(path=S+f'gu{early}.png');await cx.close()
        await b.close()
asyncio.run(main())
