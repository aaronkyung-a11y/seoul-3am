import asyncio
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for w,h,n in((844,390,'L'),(390,844,'P')):
            cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:500]) if m.type=='error' and '404' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:700]))
            off="!document.getElementById('fade').classList.contains('on')"
            await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1');await pg.wait_for_function('window.ready>=2',timeout=150000);await pg.evaluate("()=>{T3.gar.w=9200;T3.draws()}");await pg.wait_for_timeout(1500)
            for _ in range(3): await pg.tap('#cr');await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(1200);await pg.screenshot(path=S+f'v{n}0.jpg',type='jpeg',quality=88);print('title',await pg.inner_text('#go'),await pg.inner_text('#cd'))
            await pg.tap('#go');await pg.wait_for_timeout(1200);await pg.wait_for_function("document.body.dataset.m==='garage'&&"+off,timeout=60000);await pg.wait_for_timeout(1500);await pg.screenshot(path=S+f'v{n}1.jpg',type='jpeg',quality=88)
            await pg.tap('#gp');await pg.wait_for_timeout(500);await pg.tap('#gu button[data-i="0"]');await pg.wait_for_timeout(200);await pg.tap('#gu button[data-i="0"]');await pg.wait_for_timeout(200);await pg.tap('#gu button[data-i="2"]');await pg.tap('#gpt button:nth-child(6)');await pg.wait_for_timeout(1500);await pg.screenshot(path=S+f'v{n}2.jpg',type='jpeg',quality=88);print('gar',await pg.evaluate("()=>JSON.stringify(T3.gar)+localStorage.getItem('s3am.gar')"))
            await pg.tap('#gr');await pg.wait_for_timeout(1800);await pg.screenshot(path=S+f'v{n}3.jpg',type='jpeg',quality=88);await pg.tap('#gl');await pg.wait_for_timeout(600);await pg.tap('#gg');await pg.wait_for_timeout(1500);print('mode',await pg.evaluate('document.body.dataset.m'),await pg.inner_text('#go'))
            await pg.tap('#cs button:nth-child(3)');await pg.wait_for_timeout(1500);await pg.wait_for_function(off,timeout=90000);await pg.tap('#md button:nth-child(3)');await pg.wait_for_timeout(400);await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'&&"+off,timeout=90000);await pg.evaluate("()=>{T3.S.cd=.01}");await pg.wait_for_timeout(2500)
            # 화면에 그리며 진행: 사람처럼 앞차를 쫓는다
            await pg.evaluate("""()=>{const o=T3,G=o.GM,S=o.S,P=o.P;S.auto=false;let k=0;for(let i=0;i<60*12;i++){const la=P.v*.45+8,a=o.CO.at(S.J,P.s+la);let want=a.h*.4,b=1e9;for(const c of G.tr){if(c.fly)continue;const ds=c.s-P.s;if(ds>P.v*.25&&ds<P.v*1.5&&ds<b){b=ds;want=c.lat;}}const x=a.x-a.tz*want,z=a.z+a.tx*want;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));o.inp.st=Math.max(-1,Math.min(1,d*4.4));o.inp.gas=1;o.inp.nos=1;G.update(1/60);if(i%2)G.camera(1/30,innerWidth/innerHeight);if(i>300&&S.bc>4&&G.tr.some(c=>c.fly&&c.fly.t>.15&&c.fly.t<.5))break;}}""");await pg.wait_for_timeout(700);await pg.screenshot(path=S+f'v{n}4.jpg',type='jpeg',quality=88);print('riot',await pg.evaluate("()=>[T3.S.score,T3.S.left,T3.S.bc]"))
            await pg.evaluate("()=>{T3.S.left=.3;T3.S.score=Math.max(T3.S.score,184300)}");await pg.wait_for_function("document.body.dataset.m==='end'",timeout=60000);await pg.wait_for_timeout(1500);await pg.screenshot(path=S+f'v{n}5.jpg',type='jpeg',quality=88);print('end',await pg.inner_text('#ew'),await pg.evaluate("()=>localStorage.getItem('s3am.best')"))
            await pg.tap('#e3');await pg.wait_for_timeout(1500);print('to garage',await pg.evaluate("()=>[document.body.dataset.m,T3.S.gar,T3.S.riot]"));await pg.tap('#gx');await pg.wait_for_timeout(1500);print(await pg.evaluate("()=>[document.body.dataset.m,T3.GM.riv.length,T3.S.gar]"),n,errs[:5]);await cx.close()
        await b.close()
asyncio.run(main())
