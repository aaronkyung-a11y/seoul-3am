import asyncio
from playwright.async_api import async_playwright
S='/home/claude/run3/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for w,h,n in((844,390,'L'),(390,844,'P')):
            cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:500]) if m.type=='error' and '404' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:700]))
            off="!document.getElementById('fade').classList.contains('on')"
            await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1');await pg.wait_for_function('window.ready>=2',timeout=150000);await pg.wait_for_timeout(1000)
            await pg.evaluate("()=>{T3.wins.A=3;T3.wins.C=1;T3.medal.At=1;T3.medal.Bt=3;T3.medal.Dt=2;T3.draws()}");await pg.tap('#lvb');await pg.wait_for_timeout(500);await pg.screenshot(path=S+f'x{n}0.jpg',type='jpeg',quality=88)
            await pg.tap('#go');await pg.wait_for_function("document.body.dataset.m==='play'&&"+off,timeout=90000);await pg.evaluate("()=>{T3.S.cd=.01}");await pg.wait_for_timeout(1500)
            JS="""(c)=>{const o=T3,G=o.GM,S=o.S,P=o.P;S.auto=true;const F=new Function('S','P','G','return '+c);let k=0;for(;k<60*90;k++){G.update(1/60);if(k%2)G.camera(1/30,innerWidth/innerHeight);if(F(S,P,G))break;if(S.st==='done')break;}S.auto=false;o.inp.st=0;return [k,S.atk&&S.atk.n,S.hitN,S.dodge]}"""
            print('strike',await pg.evaluate(JS,"S.atk&&S.atk.at.ph===0&&S.atk.at.t>.35"));await pg.wait_for_timeout(260);await pg.screenshot(path=S+f'x{n}1.jpg',type='jpeg',quality=88)
            print('tumble',await pg.evaluate(JS,"P.tum&&P.tum.t>.38"));await pg.wait_for_timeout(200);await pg.screenshot(path=S+f'x{n}2.jpg',type='jpeg',quality=88)
            await pg.evaluate("()=>{const o=T3;o.S.auto=true;o.GM.warp(o.S.J.len-200,80);}");await pg.wait_for_function("document.body.dataset.m==='end'",timeout=90000);await pg.wait_for_timeout(1300);await pg.screenshot(path=S+f'x{n}3.jpg',type='jpeg',quality=88)
            await pg.tap('#e2');await pg.wait_for_timeout(1500);await pg.tap('#md button:nth-child(4)');await pg.wait_for_timeout(500);await pg.screenshot(path=S+f'x{n}4.jpg',type='jpeg',quality=88);await pg.tap('#go');await pg.wait_for_timeout(1200);await pg.wait_for_function("document.body.dataset.m==='play'&&"+off,timeout=90000);await pg.evaluate("()=>{T3.S.cd=.01}");await pg.wait_for_timeout(1200);await pg.evaluate(JS,"S.t>40");await pg.wait_for_timeout(500);await pg.screenshot(path=S+f'x{n}5.jpg',type='jpeg',quality=88);print('ta',await pg.inner_text('#ta'))
            await pg.evaluate("()=>{const o=T3;o.S.auto=true;o.S.t=119;o.GM.warp(o.S.J.len-200,80);}");await pg.wait_for_function("document.body.dataset.m==='end'",timeout=90000);await pg.wait_for_timeout(1300);await pg.screenshot(path=S+f'x{n}6.jpg',type='jpeg',quality=88);print('end',await pg.inner_text('#es'),await pg.inner_text('#ew'),await pg.evaluate("()=>localStorage.getItem('s3am.med')"),n,errs[:5]);await cx.close()
        await b.close()
asyncio.run(main())
