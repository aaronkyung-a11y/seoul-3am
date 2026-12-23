# 자유 주행 점검: roam.py pics [교차로 번호들] | sim <초> | duel <판 수>
import asyncio,sys,base64,json
from playwright.async_api import async_playwright
md=sys.argv[1];arg=sys.argv[2] if len(sys.argv)>2 else ''
BOOT="""async()=>{const o=T3;o.applyTier('mid');o.size();const t=performance.now();await o.openNet();o.S.demo=false;o.S.mute=true;o.S.traf=1;o.S.lv=1;o.S.dmg=1;o.GM.start({car:'tora',paint:null,race:false,auto:false,look:{}});o.NT.start();return Math.round(performance.now()-t)}"""
PIC="""async([i,k])=>{const o=T3,N=o.NT.N,P=o.P,S=o.S,n=N.nodes[i],e=n.r[k%n.r.length],J0=N.J[e.r];let J=J0,a=e.i;if(a<30||k>=n.r.length&&a<J0.n-30){J=J0.rev;a=J0.n-1-a}a=Math.max(4,a-14);const f=o.CO.at(J,a*J.ds);S.J=J;P.s=a*J.ds;P.lat=4;P.x=f.x-f.tz*4;P.z=f.z+f.tx*4;P.y=f.y;P.th=Math.atan2(f.tx,-f.tz);P.v=14;o.GM.camS.gy=undefined;S.cut=1;o.GM.camS.y=P.th;await o.WD.stream({x:P.x,y:P.y,z:P.z},{x:f.tx,z:f.tz},true);for(let q=0;q<5;q++){o.inp.st=0;P.v=14;o.step(1/60);await new Promise(r=>setTimeout(r,0))}return [n.n,J.n_,o.r.domElement.toDataURL('image/jpeg',.9)]}"""
SIM="""async(T)=>{const o=T3,N=o.NT.N,P=o.P,S=o.S,G=self.SeoulGeo,D=o.WD.W.D,out={nan:0,off:0,mx:0,stuck:0,sw:0,maxv:0,far:0,roads:{},tr:[],hitwall:0,spots:0,meet:0,ms:0};const h={...N.hooks};N.hooks.spot=()=>out.spots++;N.hooks.cam=()=>{};N.hooks.meet=r=>{if(r)out.meet++};let turn=0,tt=0,st=0,lx=P.x,lz=P.z,chk=0;const t0=performance.now();
for(let t=0;t<T;t+=1/60){const J=S.J,i=Math.min(J.n-1,Math.floor(P.s/J.ds));tt-=1/60;const nx=J.nd.find(q=>q[0]*J.ds>P.s-6);if(nx&&nx[0]*J.ds-P.s<70&&tt<=0){turn=nx[0]>J.n-12?(Math.random()<.5?1:-1):[0,0,1,-1][Math.random()*4|0];tt=9}const dn=nx?nx[0]*J.ds-P.s:999;const la=Math.min(P.v*.5+8,Math.max(6,(J.n-1)*J.ds-P.s)),a=o.CO.at(J,P.s+la);let w=5;const x=a.x-a.tz*w,z=a.z+a.tx*w;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));let s=Math.max(-1,Math.min(1,d*3.5));o.inp.br=0;o.inp.dr=0;if(turn&&dn<60&&P.v>17)o.inp.br=1;if(turn&&dn<9&&dn>-10&&tt>2){s=turn;st=.9}else if(st>0){st-=1/60;}
 o.inp.st=s;o.inp.gas=1;o.inp.nos=P.nosT>.6&&dn>200?1:0;o.GM.update(1/60);if(!isFinite(P.x+P.z+P.v+P.s+P.lat+P.y)){out.nan++;break}for(const c of [...o.GM.tr,...o.GM.riv])if(!isFinite(c.x+c.z+c.th)){out.nan++;out.bad=c.n||c.k;t=T}
 const c=G.corr(D,P.x,P.z);const nd=Math.min(...N.nodes.map(q=>Math.hypot(q.x-P.x,q.z-P.z)-q.R));if(!c||c.e>-.5&&nd>-.5){out.off++;out.mx=Math.max(out.mx,c?c.e:99)}out.roads[S.J.rid]=1;out.maxv=Math.max(out.maxv,P.v);chk+=1/60;if(chk>5){chk=0;if(Math.hypot(P.x-lx,P.z-lz)<12){out.stuck++;out.at=[Math.round(P.x),Math.round(P.z),S.J.n_,P.v.toFixed(1)]}lx=P.x;lz=P.z}if(P.sc>.9)out.hitwall++}
Object.assign(N.hooks,h);out.ms=((performance.now()-t0)/T/60).toFixed(2);out.sw=N.sw;out.roads=Object.keys(out.roads).length;out.n=o.GM.tr.length;return out}"""
DUEL="""async()=>{const o=T3,N=o.NT.N,P=o.P,S=o.S;const h={...N.hooks};let res=null;N.hooks.end=(w,r,D)=>{res=[w,r.n,Math.round(D.len),D.t.toFixed(1),Math.round(D.ps),Math.round(D.r.rs||r.rs)]};N.hooks.duel=N.hooks.say=()=>{};const r=o.GM.riv[Math.random()*4|0];const J=r.J,s=Math.max(30,Math.min(J.len*.6,r.s-14));if(r.s>J.len*.7){r.s=J.len*.4;r.x=undefined;}const f=o.CO.at(J,Math.max(20,r.s-14));S.J=J;P.s=Math.max(20,r.s-14);P.lat=4;P.x=f.x-f.tz*4;P.z=f.z+f.tx*4;P.th=Math.atan2(f.tx,-f.tz);P.v=20;r.cool=0;for(let i=0;i<30&&!N.near;i++){o.inp.st=0;o.GM.update(1/60)}N.near=N.near||r;if(!o.NT.duel())return 'no plan '+J.n_;let n=0;
while(!res&&n++<60*200){const D=N.duel,R=D.R,la=P.v*.5+8,a=o.CO.at(R,D.ps+la);let w=3;for(const c of o.GM.tr){const dx=c.x-P.x,dz=c.z-P.z,ds=dx*Math.sin(P.th)-dz*Math.cos(P.th),dl=dx*Math.cos(P.th)+dz*Math.sin(P.th);if(ds>0&&ds<P.v&&Math.abs(dl)<2.4&&!P.nos)w=dl>0?-1:7}const x=a.x-a.tz*w,z=a.z+a.tx*w;let d=Math.atan2(x-P.x,-(z-P.z))-P.th;d=Math.atan2(Math.sin(d),Math.cos(d));o.inp.st=Math.max(-1,Math.min(1,d*3.6));const i=Math.min(R.n-1,Math.floor((D.ps+P.v*.9)/R.ds)),hot=P.v>R.v[i]*1.12+2;o.inp.br=hot&&Math.abs(o.inp.st)<.4?1:0;o.inp.dr=hot&&Math.abs(o.inp.st)>=.4?1:0;o.inp.gas=1;o.inp.nos=P.nosT>.35&&R.v[i]>60||P.nos&&R.v[i]>50?1:0;o.GM.update(1/60);if(!isFinite(P.x+r.x)){res='NaN'}}
Object.assign(N.hooks,h);return res||['시간 초과',N.duel&&[Math.round(N.duel.ps),Math.round(N.duel.len),S.J.n_,Math.round(P.x),Math.round(P.z)]]}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':844,'height':390} if md=='pics' else {'width':300,'height':160});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:400]));pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' and '404' not in m.text else 0)
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1'+('' if md=='pics' else '&nofar=1'));await pg.wait_for_function('window.ready>=1',timeout=240000);await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        print('여는 시간',await pg.evaluate(BOOT),'ms')
        if md=='pics':
            k=0
            for a in (arg or '0:0,1:0,1:1,4:0,4:2,10:0').split(','):
                i,q=a.split(':');n,j,u=await pg.evaluate(PIC,[int(i),int(q)]);open(f'/home/claude/run3/shots/rm{k}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(k,n,j);k+=1
        elif md=='sim':print(json.dumps(await pg.evaluate(SIM,float(arg or 120)),ensure_ascii=False))
        elif md=='duel':
            for _ in range(int(arg or 5)):print(await pg.evaluate(DUEL))
        print(errs);await b.close()
asyncio.run(main())
