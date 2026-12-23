# site/ → repo/ (GitHub Pages 판). 사용: pwa.py <판 번호>
import os,shutil,hashlib,json,sys,re
R='/home/claude/run3/';S=R+'site/';D=R+'repo/';ver=sys.argv[1]
for d in ('js','data','fonts','icons'): shutil.rmtree(D+d,ignore_errors=True)
for d in ('js','data','fonts'): shutil.copytree(S+d,D+d)
shutil.copytree(R+'pwa/icons',D+'icons');shutil.copy(R+'pwa/manifest.webmanifest',D);shutil.copy(R+'pwa/pwa.js',D);open(D+'.nojekyll','w').close()
h=open(S+'index.html',encoding='utf8').read()
h=re.sub(r'<meta name="claude:search"[^>]*>\n','<meta name="description" content="실제 서울 도로와 건물 위를 달리는 3D 야간 레이싱 게임. 휴대폰과 컴퓨터의 브라우저에서 바로 달린다.">\n',h)
assert h.count('<!--HEAD-->')==1 and h.count('<!--PWA-->')==1
U='https://aaronkyung-a11y.github.io/seoul-3am/'
h=h.replace('<!--HEAD-->','<script>/* 설치 신호는 일찍 올 수 있어 맨 먼저 받아 둔다 */window.S3ASK=null;window.S3INST=/[?&]install=1/.test(location.search);addEventListener("beforeinstallprompt",function(e){e.preventDefault();S3ASK=e});</script>\n'+f'<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/favicon-48.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="서울 3AM">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta property="og:title" content="서울 3AM">\n<meta property="og:description" content="실제 서울 도로 위를 달리는 3D 야간 레이싱">\n<meta property="og:image" content="{U}icons/og.jpg">\n<meta property="og:url" content="{U}">\n<meta name="twitter:card" content="summary_large_image">').replace('<!--PWA-->','<script type="module" async src="pwa.js"></script>')
open(D+'index.html','w',encoding='utf8').write(h)
# 설치만 하는 화면. FILES에 넣지 않는다
open(D+'install.html','w',encoding='utf8').write(open(R+'pwa/install.html',encoding='utf8').read().replace('/*FONTS*/',re.search(r'(@font-face\{[^}]*\})+',h).group(0)))
F={}
for b,_,fs in os.walk(D):
    for f in fs:
        p=os.path.relpath(os.path.join(b,f),D)
        if p.split('/')[0] in('js','data','fonts','icons','index.html','manifest.webmanifest','pwa.js') and not p.endswith('og.jpg'): F[p]=hashlib.sha256(open(D+p,'rb').read()).hexdigest()[:10]
w=open(R+'pwa/sw.js',encoding='utf8').read().replace('/*FILES*/{}',json.dumps(dict(sorted(F.items())),indent=0)).replace('/*VER*/',ver)
open(D+'sw.js','w',encoding='utf8').write(w);print(len(F),'파일',round(sum(os.path.getsize(D+p) for p in F)/1e6,1),'MB')
