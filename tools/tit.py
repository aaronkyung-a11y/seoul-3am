# 첫 화면이 겹치지 않는지 여러 크기로 본다
import asyncio
from playwright.async_api import async_playwright
Z=[(384,678),(360,612),(412,730),(384,832),(844,390),(780,330)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':384,'height':678},has_touch=True,is_mobile=True);pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.add_init_script("localStorage.setItem('s3am.set',JSON.stringify({mode:'t',lv:1,course:2,car:1,av:3}))")
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&nofar=1');await pg.wait_for_function('window.ready>=2',timeout=150000)
        await pg.evaluate("()=>{const b=document.createElement('button');b.id='upd';b.textContent='새 버전으로 바꾸기';document.getElementById('tb').append(b)}")
        for w,h in Z:
            await pg.set_viewport_size({'width':w,'height':h});await pg.wait_for_timeout(1500)
            r=await pg.evaluate("""()=>{const q=['#ti h1','#tb','#cn','#cd','#pt','#cs','#go2'],R=q.map(s=>[s,document.querySelector(s).getBoundingClientRect()]).filter(x=>x[1].height>0),o=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i][1],b=R[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)o.push(R[i][0]+' x '+R[j][0])}const L=R.map(x=>[x[0],Math.round(x[1].top),Math.round(x[1].bottom),Math.round(x[1].right)]);const s=document.querySelector('#cs [aria-pressed=true]').getBoundingClientRect();return JSON.stringify({o,L,sel:[Math.round(s.left),Math.round(s.right),Math.round(s.top),Math.round(s.bottom)]})}""")
            print(w,h,r);await pg.screenshot(path=f'/home/claude/run3/shots/t{w}x{h}.png')
        print(errs);await b.close()
asyncio.run(main())
