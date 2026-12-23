# 차가 지나는 공간(차로 안쪽, 노면 위 0.6~4.4 m)에 걸리는 고정 구조물을 찾는다. obst.py <코스들>
import asyncio,sys,json,time
from playwright.async_api import async_playwright
CS=[int(c) for c in sys.argv[1].split(',')]
JS="""async(ci)=>{const o=T3,T=o.scene.constructor,r=o.r,J=o.CJ[ci];o.applyTier('mid');o.size();await o.open(ci);
const M4=o.cam.projectionMatrix.constructor,V=o.cam.position.constructor;const RT=new o.PO.P.rt.constructor(48,24,{type:1016,depthBuffer:true});
const cam=new o.OC(-1,1,1,-1,0,8);const sc=o.scene,names=new Map();
const dyn=c=>{ if(c===o.CO.C.grp)return 0; if(c.isInstancedMesh)return 1; if(c.type==='Points'||c.type==='LineSegments')return 1; if(c===o.W.sky||c===o.WT.S.mesh)return 1; if(c.isGroup)return 1; if(c.material&&(c.material.transparent))return 1; return 0};
const boats=new Set((o.RV&&o.RV.boats||[]).map(b=>b.m));const hits=[];const buf=new Uint16Array(48*24*4);const OLD=o.r.getRenderTarget();
const shot=(vis)=>{r.setRenderTarget(RT);r.setClearColor(0x336699,1);r.clear();r.render(sc,cam);r.readRenderTargetPixels(RT,0,0,48,24,buf);const c0=ref;let n=0;for(let i=0;i<48*24;i++)if(buf[i*4]!==c0[0]||buf[i*4+1]!==c0[1]||buf[i*4+2]!==c0[2])n++;return n/(48*24)};
r.setRenderTarget(RT);r.setClearColor(0x336699,1);r.clear();r.readRenderTargetPixels(RT,0,0,48,24,buf);const ref=[buf[0],buf[1],buf[2]];
let last=-1e9;for(let s=J.loop?0:20;s<J.len-10;s+=8){const a=o.CO.at(J,s),A={x:a.x,y:a.y,z:a.z,tx:a.tx,tz:a.tz,h:a.h,k:a.k};
 if(s-last>=160){last=s;await o.WD.stream({x:A.x,y:A.y,z:A.z},{x:A.tx,z:A.tz},true)}
 const hid=[];for(const c of sc.children)if(c.visible&&(dyn(c)||boats.has(c)||c===o.CO.C.grp)){hid.push(c);c.visible=false}
 const L=Math.max(3,A.h-.8);o.EN.U.uCam.value.set(A.x,A.y+2,A.z);
 cam.left=-L;cam.right=L;cam.top=2;cam.bottom=-1.8;cam.near=0;cam.far=8;cam.up.set(0,1,0);cam.position.set(A.x,A.y+2.4,A.z);cam.lookAt(new V(A.x+A.tx*10,A.y+2.4,A.z+A.tz*10));cam.updateMatrixWorld();cam.updateProjectionMatrix();const f=shot();
 cam.left=-L;cam.right=L;cam.top=4;cam.bottom=-4;cam.near=0;cam.far=3.8;cam.up.set(A.tx,0,A.tz);cam.position.set(A.x+A.tx*4,A.y+4.4,A.z+A.tz*4);cam.lookAt(new V(A.x+A.tx*4,A.y,A.z+A.tz*4));cam.updateMatrixWorld();cam.updateProjectionMatrix();const d=shot();
 if(f>.02||d>.02){ // 어느 것인가
  const who=[];const on=sc.children.filter(c=>c.visible);on.forEach(c=>c.visible=false);for(const c of on){c.visible=true;const q=shot();if(q>.02)who.push((c.geometry&&Object.keys(c.geometry.attributes).join('/').slice(0,40))+'#'+(c.name||c.id)+':'+q.toFixed(2));c.visible=false}on.forEach(c=>c.visible=true);
  hits.push([s,+f.toFixed(2),+d.toFixed(2),A.k,+A.y.toFixed(1),+A.h.toFixed(1),Math.round(A.x),Math.round(A.z),who.slice(0,3)])}
 hid.forEach(c=>c.visible=true)}
r.setRenderTarget(OLD);r.setClearColor(0,1);return hits}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':384,'height':216});errs=[];pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:400]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&real=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        await pg.evaluate("async()=>{const T=await import('./js/three.min.js');T3.OC=T.OrthographicCamera;T3.RV=await import('./js/river.js')}")
        out={}
        for ci in CS:
            t=time.time();h=await pg.evaluate(JS,ci);out[ci]=h;print('코스',ci,round(time.time()-t),'초, 걸린 곳',len(h));
            for q in h: print('  ',q)
            sys.stdout.flush()
        json.dump(out,open(f'/tmp/obst_{CS[0]}.json','w'));print(errs);await b.close()
asyncio.run(main())
