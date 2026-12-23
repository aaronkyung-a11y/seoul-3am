# 예전 판을 쓰던 폰이 새 판으로 넘어가는지: 0.4.2 → (0.4.3 대기) → 지금 것. 화면은 git에서 꺼낸 옛 저장소
import asyncio,subprocess,os,shutil,http.server,threading,functools,time
from playwright.async_api import async_playwright
R='/home/claude/run3/repo';T='/tmp/upd'
shutil.rmtree(T,ignore_errors=True);os.makedirs(T)
def tree(rev,d):
    os.makedirs(d);subprocess.run(f'git -C {R} archive {rev} index.html manifest.webmanifest pwa.js sw.js js data fonts icons | tar x -C {d}',shell=True,check=True)
tree('c668272',T+'/a');tree('9680f55',T+'/b');os.makedirs(T+'/c')
for f in ('index.html','manifest.webmanifest','pwa.js','sw.js','js','data','fonts','icons'): (shutil.copytree if os.path.isdir(f'{R}/{f}') else shutil.copy)(f'{R}/{f}',f'{T}/c/{f}')
# 지금 것 다음에 나올 판(파일 하나만 바뀜)
shutil.copytree(T+'/c',T+'/d');s=open(T+'/d/sw.js').read();import re;s=re.sub(r'("index.html": ")\w+',r'\g<1>1111111111',s);open(T+'/d/sw.js','w').write(s);h=open(T+'/d/index.html').read();open(T+'/d/index.html','w').write(h.replace('<title>','<title>[다음] ',1))
for k,d in enumerate('abcd'):
    for r,_,fs in os.walk(T+'/'+d):
        for f in fs: os.utime(r+'/'+f,(1.79e9+k*1000,)*2)
cur=['a']
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def send_head(s):
        if 'If-Modified-Since' in s.headers: del s.headers['If-Modified-Since']
        return super().send_head()
    def translate_path(s,p): return T+'/'+cur[0]+'/'+(p.split('?')[0].lstrip('/') or 'index.html')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8132),H);threading.Thread(target=srv.serve_forever,daemon=True).start();U='http://127.0.0.1:8132/'
V="document.body.innerHTML.includes('가로로')||1,[!!document.getElementById('upd'),document.getElementById('ins').textContent,document.getElementById('ins').hidden,document.title,[...document.scripts].some(s=>s.src.endsWith('pwa.js')&&s.async)]"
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
        shutil.rmtree('/tmp/prof3',ignore_errors=True);cx=await p.chromium.launch_persistent_context('/tmp/prof3',executable_path='/usr/bin/google-chrome',headless=True,viewport={'width':384,'height':600},has_touch=True,is_mobile=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']);pg=cx.pages[0];errs=[];nav=[];pg.on('pageerror',lambda e:errs.append(cur[0]+' '+str(round(time.time()-t0,1))+' '+str(e.stack)[:500]));pg.on('framenavigated',lambda f:nav.append(round(time.time()-t0,1)))
        t0=time.time()
        tt="document.body.dataset.m==='title'"
        async def ready(q='?logo=1'): await pg.goto(U+q);await pg.wait_for_timeout(300)
        await ready('');await pg.wait_for_function(tt,timeout=200000);await until(pg,ACT);print('0.4.2 깔림',await pg.evaluate(V))
        cur[0]='b'
        for _ in range(4): # 0.4.2는 받는 도중에 뜨면 단추를 놓칠 때가 있다
            await pg.goto(U)
            try: await pg.wait_for_function("document.getElementById('ins').textContent==='새 판으로 바꾸기'",timeout=25000);break
            except Exception: print('다시 열기')
        print('지금 폰의 상태',await pg.evaluate(V))
        cur[0]='c';n=len(nav);await pg.goto(U);t=time.time();await pg.wait_for_function("[...document.scripts].some(s=>s.src.endsWith('pwa.js')&&s.async)",timeout=200000);print('저절로 바뀜',round(time.time()-t,1),'초, 옮겨 간 횟수',len(nav)-n);await pg.wait_for_function(tt,timeout=200000);await pg.wait_for_timeout(2500);print('0.4.4',await pg.evaluate(V));await pg.screenshot(path='/home/claude/run3/shots/u1.png')
        # 다음 판: 화면을 누르기 전
        cur[0]='d';n=len(nav);await ready();t=time.time();await pg.wait_for_function("document.title.startsWith('[다음]')",timeout=60000);print('누르기 전이면 저절로',round(time.time()-t,1),'초, 횟수',len(nav)-n)
        # 되돌리고(새 판이 또 나온 것처럼) 시작한 뒤에 나온 경우
        cur[0]='d';await pg.click('#gate');await pg.wait_for_function(tt+"&&!document.getElementById('logo')",timeout=200000);cur[0]='c';await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");await pg.wait_for_selector('#upd',timeout=60000);print('시작한 뒤',await pg.evaluate(V));await pg.screenshot(path='/home/claude/run3/shots/u2.png')
        await pg.goto(U+'?logo=1');await pg.wait_for_function("!document.title.startsWith('[다음]')",timeout=60000);await pg.wait_for_timeout(1500);print('다음에 열면',await pg.evaluate(V));print(errs);await cx.close()
asyncio.run(main())
