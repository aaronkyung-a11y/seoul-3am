import asyncio
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for w,h,n in((844,390,'L'),(390,844,'P')):
            cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:500]) if m.type=='error' else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:700]));pg.on('response',lambda r:errs.append(f'{r.status} {r.url}') if r.status>=400 else 0)
            await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1');await pg.wait_for_function('window.ready>=2',timeout=150000);await pg.wait_for_timeout(1500)
            await pg.tap('#cs button:nth-child(6)');await pg.wait_for_timeout(1500);await pg.wait_for_function("!document.getElementById('fade').classList.contains('on')",timeout=90000);await pg.tap('#md button:nth-child(2)');await pg.wait_for_timeout(1500);await pg.screenshot(path=S+f'u{n}0.jpg',type='jpeg',quality=88)
            await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=90000);print(await pg.evaluate("()=>[T3.S.J.id,T3.S.chase,T3.S.race,T3.GM.riv.length]"))
            await pg.evaluate("()=>{T3.S.cd=.01;}");await pg.wait_for_timeout(3500)
            # 바리케이드 들이받기
            r=await pg.evaluate("""()=>{const o=T3,K=o.CP.K,G=o.GM,P=o.P;o.S.auto=true;let n=0;while(!(K.blk&&K.blk.s-P.s<60)&&n++<12000){G.update(1/60);K.hp=1;K.heat=Math.max(2,K.heat);if(o.S.st==='done')break;}const c=K.blk&&K.blk.cars[0];const v0=P.v,h0=K.hp;if(c){const f=o.CO.at(o.S.J,P.s);P.lat=c.lat;P.x=f.x-f.tz*P.lat;P.z=f.z+f.tx*P.lat;o.S.auto=false;}return [n,c&&c.lat,v0,h0]}""");await pg.wait_for_timeout(3000);print('block',r,await pg.evaluate("()=>[T3.P.v,T3.CP.K.hp,T3.CP.K.blk&&T3.CP.K.blk.hit,T3.CP.cops.length]"));await pg.screenshot(path=S+f'u{n}1.jpg',type='jpeg',quality=88)
            await pg.evaluate("()=>{T3.CP.K.hp=.01;T3.CP.hurt(.5,'x')}");await pg.wait_for_timeout(1500);await pg.screenshot(path=S+f'u{n}2.jpg',type='jpeg',quality=88);await pg.wait_for_function("document.body.dataset.m==='end'",timeout=60000);await pg.wait_for_timeout(1500);await pg.screenshot(path=S+f'u{n}3.jpg',type='jpeg',quality=88)
            await pg.tap('#e1');await pg.wait_for_timeout(1500);await pg.wait_for_function("document.body.dataset.m==='play'&&!document.getElementById('fade').classList.contains('on')",timeout=90000);print('again',await pg.evaluate("()=>[T3.CP.K.hp,T3.CP.K.kills,T3.CP.cops.length,T3.S.st]"));await pg.evaluate("()=>{T3.S.cd=.01;T3.S.auto=true;}");await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>{const o=T3;o.GM.warp(o.CP.goalOf(o.S.J)-120,80);o.S.st='race';o.CP.K.kills=4}");await pg.wait_for_function("document.body.dataset.m==='end'",timeout=90000);await pg.wait_for_timeout(1200);await pg.screenshot(path=S+f'u{n}4.jpg',type='jpeg',quality=88)
            await pg.tap('#e2');await pg.wait_for_timeout(1500);print('home',await pg.evaluate("()=>[document.body.dataset.m,T3.S.chase,T3.CP.cops.length,T3.GM.riv.length]"));await pg.tap('#ob');await pg.wait_for_timeout(400);await pg.screenshot(path=S+f'u{n}5.jpg',type='jpeg',quality=88);print(n,errs[:6]);await cx.close()
        await b.close()
asyncio.run(main())
