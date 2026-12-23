# 고스트: 완주 → 저장 → 다시 달리기 → 링크로 받기까지
import asyncio
from playwright.async_api import async_playwright
RUN="""async(k)=>{const o=T3,S=o.S,P=o.P;for(let i=0;i<200&&S.st!=='race';i++){o.GM.update(1/30)}S.auto=true;let n=0;const tr=[];while(S.st==='race'&&n++<9000){P.nosT=Math.min(P.nosT,k);o.GM.update(1/30);if(n%30===0)tr.push([+S.t.toFixed(3),P.s,P.lat]);if(n%300===0)await new Promise(q=>setTimeout(q,0))}window.TRK=tr;return [S.st,+S.t.toFixed(2),n]}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:400]))
        await pg.add_init_script("localStorage.setItem('s3am.set',JSON.stringify({look:{tora:{wrap:3,wheel:20,neon:5,wing:3,fin:2,wcol:12}},plate:'한글판9자까지'}));for(const k of ['tut','tutr'])localStorage.setItem('s3am.'+k,'9')")
        U='http://127.0.0.1:8123/index.html?test=1&real=1&nofar=1';await pg.goto(U);await pg.wait_for_function('window.ready>=2',timeout=240000)
        await pg.click('#md [data-v=t]');print('처음',await pg.inner_text('#lvb'),'|',await pg.inner_text('#shr'));await pg.click('#lvb');print(await pg.inner_text('#toast'))
        await pg.click('#go');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=60000);print(await pg.evaluate(RUN,1))
        r=await pg.evaluate("""()=>{const G=T3.GS,g=T3.myG(T3.set.course),out={len:localStorage.getItem('s3am.ghA').length};let e=0,f=0;for(const[t,s,l]of TRK){const a=G.pos(g,t);e=Math.max(e,Math.abs(a.s-s));f=Math.max(f,Math.abs(a.lat-l))}out.saved=[e,f];for(const st of[1]){const q=G.encode(g,st),d=G.decode(q);let e=0,f=0,h=0;for(const[t,s,l]of TRK){if(t>g.t-1)continue;const a=G.pos(d,t);e=Math.max(e,Math.abs(a.s-s));f=Math.max(f,Math.abs(a.lat-l));h=Math.max(h,Math.abs(G.timeAt(d,s)-t))}out.look=JSON.stringify(d.look)===JSON.stringify(g.look)&&d.look;out.link=[q.length,e,f,h,d.t,g.t];window.LNK=q}
        const bad=[LNK.slice(0,-3),LNK+'AA','AAAA'.repeat(40),LNK.replace(/^./,'Z'),'','<script>'];out.bad=bad.map(x=>G.decode(x)===null);return out}""");print(r)
        await pg.wait_for_function("document.body.dataset.m==='end'",timeout=60000);print(await pg.inner_text('#eh'),'|',await pg.inner_text('#es'),'|',await pg.inner_text('#e4'));await pg.wait_for_timeout(500);await pg.screenshot(path='/home/claude/run3/shots/gh0.png')
        await pg.click('#e4');await pg.fill('#gsn','지훈<b>');await pg.screenshot(path='/home/claude/run3/shots/gh1.png')
        await pg.evaluate("()=>{window.SH=null;Object.defineProperty(navigator,'share',{value:async d=>{window.SH=d},configurable:true})}");await pg.click('#gs2');sh=await pg.evaluate('SH');print(sh['text'],len(sh['url']),sh['url'][:70])
        await pg.click('#e1');await pg.wait_for_function("document.body.dataset.m==='play'",timeout=60000)
        await pg.evaluate("async()=>{const o=T3;for(let i=0;i<150&&o.S.st!=='race';i++)o.GM.update(1/30);o.S.auto=true;for(let i=0;i<340;i++){o.P.nosT=Math.min(o.P.nosT,.1);o.GM.update(1/30)}}");await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/run3/shots/gh2.png');print('두 번째',await pg.inner_text('#tg'),await pg.inner_text('#td'))
        # 친구 쪽
        c2=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);p2=await c2.new_page();p2.on('pageerror',lambda e:errs.append('2 '+str(e)[:400]))
        await p2.goto(U+'#'+sh['url'].split('#')[1]);await p2.wait_for_function('window.ready>=2',timeout=240000);await p2.wait_for_timeout(700);await p2.screenshot(path='/home/claude/run3/shots/gh3.png');print('받은 쪽',await p2.inner_text('#ch1'),'|',await p2.inner_text('#ch2'),'|',await p2.inner_text('#ch3'),await p2.evaluate('location.hash'),await p2.inner_text('#lvb'))
        await p2.click('#ch4');await p2.wait_for_function("document.body.dataset.m==='play'",timeout=60000);print(await p2.evaluate(RUN,.05));await p2.wait_for_function("document.body.dataset.m==='end'",timeout=60000);print(await p2.inner_text('#eh'),'|',await p2.inner_text('#es'))
        await p2.evaluate("location.hash='g=xxxxx'");await p2.wait_for_timeout(300);print('깨진 링크',await p2.inner_text('#toast'));print(errs);await b.close()
asyncio.run(main())
