# 설치 화면(install.html): 실제 크롬 창에서 설치 신호 · 예전 판에서 넘어오기 · 아이폰 · 카카오톡
import asyncio,shutil,time,http.server,threading
from playwright.async_api import async_playwright
T='/tmp/upd';cur=['b'];S='/home/claude/run3/shots/'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def send_head(s):
        if 'If-Modified-Since' in s.headers: del s.headers['If-Modified-Since']
        return super().send_head()
    def translate_path(s,p):
        q=p.split('?')[0].lstrip('/').replace('seoul-3am/','',1) or 'index.html';return ('/home/claude/run3/repo/' if cur[0]=='now' else T+'/'+cur[0]+'/')+q
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8133),H).serve_forever,daemon=True).start();U='http://localhost:8133/seoul-3am/'
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--no-first-run']
R="()=>[document.getElementById('t').textContent,document.getElementById('b').hidden,document.getElementById('b').disabled,document.getElementById('b').innerText,document.getElementById('l').innerText]"
import re as _r
HASH=_r.search(r'"pwa.js": "(\w+)"',open('/home/claude/run3/repo/sw.js').read()).group(1)
async def until(pg,js,t=120):
    # wait_for_function은 약속(Promise)을 기다리지 않고 참으로 본다. 직접 묻는다
    e=time.time()+t
    while time.time()<e:
        try:
            if await pg.evaluate(js): return
        except Exception: pass
        await pg.wait_for_timeout(250)
    raise TimeoutError(js[:80])
ACT="navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active&&r.active.state==='activated'))"
async def main():
    async with async_playwright() as p:
        shutil.rmtree('/tmp/prof4',ignore_errors=True)
        cx=await p.chromium.launch_persistent_context('/tmp/prof4',executable_path='/usr/bin/google-chrome',headless=False,viewport={'width':384,'height':678},ignore_default_args=['--enable-automation'],args=A)
        pg=cx.pages[0];errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto(U);await until(pg,ACT);print('0.4.3이 저장된 폰')
        cur[0]='now';t=time.time();await pg.goto(U+'install.html');await pg.evaluate("()=>{window.__p=0;const o=BeforeInstallPromptEvent.prototype.prompt;BeforeInstallPromptEvent.prototype.prompt=function(){window.__p++;return o.call(this)}}")
        await pg.wait_for_timeout(500);await pg.mouse.click(190,150);print(round(time.time()-t,1),await pg.evaluate(R))
        await pg.wait_for_function("!document.getElementById('b').disabled",timeout=60000);print('켜짐',round(time.time()-t,1),'초',await pg.evaluate(R));await pg.screenshot(path=S+'p1.png');await pg.click('#b');await pg.wait_for_timeout(500);print('설치창 부름',await pg.evaluate('window.__p'))
        await until(pg,"caches.open('s3am-files').then(c=>c.keys()).then(k=>navigator.serviceWorker.getRegistration().then(r=>!r.installing&&!r.waiting&&k.length===62&&k.some(q=>q.url.includes('pwa.js?h="+HASH+"'))))",60);print('새 버전 받음',round(time.time()-t,1),'초');await pg.wait_for_timeout(500);await pg.goto(U);print('이제 열리는 것',await pg.evaluate("[...document.scripts].some(s=>s.src.endsWith('pwa.js')&&s.async)"),errs);await cx.close()
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
        for n,ua in (('p2','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'),('p3','Mozilla/5.0 (Linux; Android 15; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0 Mobile Safari/537.36 KAKAOTALK 11.0')):
            c=await b.new_context(viewport={'width':384,'height':678},user_agent=ua,is_mobile=True,has_touch=True);q=await c.new_page();await q.goto(U+'install.html');await q.wait_for_timeout(700);print(n,await q.evaluate(R));await q.screenshot(path=S+n+'.png')
        c=await b.new_context(viewport={'width':384,'height':678});q=await c.new_page();await q.goto(U+'install.html');await q.wait_for_timeout(4500);await q.screenshot(path=S+'p4.png');print('기다리는 중',await q.evaluate(R));await b.close()
asyncio.run(main())
