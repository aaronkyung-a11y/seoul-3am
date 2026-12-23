# 깜빡임 찾기: 실제 게임과 같은 순서로 그리며 연속한 장면을 비교한다. flick.py <코스들> <초> <모드 race|title> [배속 dt]
import asyncio,sys,json,time,base64
from playwright.async_api import async_playwright
CS=[int(c) for c in sys.argv[1].split(',')];SEC=float(sys.argv[2]);MD=sys.argv[3];DT=float(sys.argv[4]) if len(sys.argv)>4 else 1/30;TI=sys.argv[5] if len(sys.argv)>5 else 'mid'
JS="""async([ci,sec,md,dt,ti])=>{const o=T3,G=o.GM,out={nan:[],sp:[],err:[],pr:0};o.applyTier(ti);o.size();await o.open(ci);
const gl=o.r.getContext(),c=document.createElement('canvas');c.width=48;c.height=27;const g=c.getContext('2d',{willReadFrequently:true});
if(md==='title'){G.start({car:'tora',paint:null,race:true,auto:true});o.S.demo=true;o.S.st='race';o.P.v=34;for(const q of G.riv)q.v=34}else{G.start({car:'tora',paint:null,race:true,auto:true});o.S.demo=false;o.S.st='race';o.P.v=40;}
const L=[],pic=[],T=[];let N=Math.round(sec/dt);const hb=new Uint16Array(4*4096*4);
for(let i=0;i<N;i++){if(md==='race'){o.inp.nos=0;if(i%240===200)o.P.nosT=1}
 o.step(dt);await new Promise(q=>setTimeout(q,i%6?0:12));
 g.drawImage(o.r.domElement,0,0,48,27);const d=g.getImageData(0,0,48,27).data,a=new Float32Array(48*27);let m=0;for(let k=0;k<a.length;k++){a[k]=(d[k*4]*.3+d[k*4+1]*.59+d[k*4+2]*.11);m+=a[k]}m/=a.length;L.push(a);T.push([m,o.P.s,o.S.cutc?1:0]);
 // 잘못된 값(NaN·무한대)
 const R=o.PO.P.rt,w=R.width,h=R.height;if(1){const b=new Uint16Array(w*h*4);o.r.readRenderTargetPixels(R,0,0,w,h,b);let n=0,p=-1;for(let k=0;k<b.length;k++)if((k&3)!==3&&(b[k]&0x7c00)===0x7c00){n++;if(p<0)p=k>>2}if(n)out.nan.push([i,n,p%w,(p/w)|0,Math.round(o.P.s)])}
 const e=gl.getError();if(e&&out.err.length<5)out.err.push([i,e]);
 if(i>1){const x=L[i-2],y=L[i-1],z=L[i];let ab=0,bc=0,ac=0;for(let k=0;k<x.length;k++){ab+=Math.abs(x[k]-y[k]);bc+=Math.abs(y[k]-z[k]);ac+=Math.abs(x[k]-z[k])}const n=x.length;ab/=n;bc/=n;ac/=n;T[i-1].push(+ab.toFixed(2),+bc.toFixed(2),+ac.toFixed(2));
  if(Math.min(ab,bc)>3&&ac<Math.min(ab,bc)*.72)out.sp.push([i-1,+ab.toFixed(1),+bc.toFixed(1),+ac.toFixed(1),Math.round(T[i-1][1]),T[i-1][2]]);L[i-2]=null}
 const U=i>4?o.r.domElement.toDataURL('image/jpeg',.8):null;if(i>5&&pic.length<18&&T[i-1][4]>(window.__th||30)){pic.push([i-1,window.__pu],[i,U])}window.__pu=U;if(window.__want&&window.__want.has(i)){pic.push([i,o.r.domElement.toDataURL('image/jpeg',.8)])}
}
{const b=[];for(let i=20;i<T.length-20;i++){let m=0;for(let k=-20;k<=20;k++)if(Math.abs(k)>6)m+=T[i+k][0];m/=28;if(T[i][0]<m*.5||T[i][0]>m*1.9)b.push([i,Math.round(T[i][0]),Math.round(m),Math.round(T[i][1])])}out.dk=b}out.pic=pic;const J=T.map((q,i)=>[i,q[3]||0,q[2],Math.round(q[1])]).sort((a,b)=>b[1]-a[1]).slice(0,14);out.jump=J;out.mean=T.reduce((a,q)=>a+(q[3]||0),0)/T.length;out.end=[o.P.s,o.S.st];return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':384,'height':216});errs=[]
        pg.on('console',lambda m:errs.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:400]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        WANT=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else []
        await pg.evaluate('(w)=>{window.__want=new Set(w)}',WANT)
        await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        for ci in CS:
            t=time.time();r=await pg.evaluate(JS,[ci,SEC,MD,DT,TI]);print('코스',ci,MD,TI,round(time.time()-t),'초 | 평균 변화',round(r['mean'],2),'끝',r['end'],'| NaN',len(r['nan']),r['nan'][:12],'| GL 오류',r['err']);[open(f'/home/claude/run3/shots/f{ci}_{i}.jpg','wb').write(base64.b64decode(u.split(',')[1])) for i,u in r['pic']];print('   갑자기 어둡거나 밝은 장면',len(r['dk']),r['dk'][:14]);print('   튀었다 돌아온 장면',len(r['sp']),r['sp'][:12]);print('   큰 변화(장면,크기,컷,거리)',r['jump'][:10],flush=True)
        print(errs[:6]);await b.close()
asyncio.run(main())
