import asyncio,sys,json
from playwright.async_api import async_playwright
# ui.py <out> <w> <h> <js...>
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        cx=await b.new_context(viewport={'width':int(sys.argv[2]),'height':int(sys.argv[3])},has_touch=True,is_mobile=True,device_scale_factor=1.5);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:400]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and '404' not in m.text else 0)
        await pg.add_init_script("localStorage.setItem('s3am.tut','9');localStorage.setItem('s3am.tutr','9');"+(sys.argv[5] if len(sys.argv)>5 else ''))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&real=1&nofar=1'+(sys.argv[6] if len(sys.argv)>6 else ''));await pg.wait_for_function('window.ready>=2',timeout=240000)
        k=0
        for step in json.loads(sys.argv[4]):
            if isinstance(step,(int,float)): await pg.wait_for_timeout(int(step*1000))
            elif step.startswith('#') or step.startswith('.'): await pg.click(step)
            elif step=='shot': await pg.screenshot(path=f'/home/claude/run3/shots/{sys.argv[1]}{k}.png');k+=1
            else: print(await pg.evaluate(step))
        print(errs);await b.close()
asyncio.run(main())
