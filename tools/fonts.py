# 화면에 쓰인 글자만 남긴 글꼴을 만든다: Black Han Sans, IBM Plex Sans KR (둘 다 SIL OFL 1.1)
import glob,subprocess,sys
R='/home/claude/run3/site/';src=sys.argv[1] if len(sys.argv)>1 else '/tmp/f'
t=''.join(open(f,encoding='utf8').read() for f in [R+'index.html',R+'../pwa/pwa.js',R+'../pwa/install.html']+[f for f in glob.glob(R+'js/*.js') if 'three' not in f and 'earcut' not in f])
ch=''.join(sorted(set(c for c in t if ord(c)>126)));lat=''.join(chr(i) for i in range(32,127))
for fam,out,ws in (('black-han-sans','bhs',[400]),('ibm-plex-sans-kr','plex',[400,600,700])):
    for w in ws:
        for sub,tx in (('korean',ch),('latin',lat+'·×°©')):
            f=glob.glob(f'{src}/x_*{fam}*/package/files/{fam}-{sub}-{w}-normal.woff2')[0]
            subprocess.run(['pyftsubset',f,'--text='+tx,'--flavor=woff2',f'--output-file={R}fonts/{out}{w}{sub[0]}.woff2','--layout-features=kern,tnum'],check=True)
print(len(ch),'글자')
