import asyncio,sys,json,base64,time
from playwright.async_api import async_playwright
# 사용: shot.py W H 코스 "s,v,cam,lat;..." 이름 [쿼리]
W,H,ci,pts,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5];q=sys.argv[6] if len(sys.argv)>6 else 'nofar=1'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':W,'height':H});errs=[]
        def lg(m):
            if m.type in('error','warning') and 'net::' not in m.text and 'GPU stall' not in m.text: errs.append(m.text[:1500])
        pg.on('console',lg);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:800]))
        t=time.time();await pg.goto(f'http://127.0.0.1:8123/index.html?test=1&hold=1&{q}')
        try: await pg.wait_for_function('window.ready>=1',timeout=240000)
        except Exception as e: print('LOAD FAIL',await pg.inner_text('#lt'));print('\n'.join(errs[:6]));await b.close();return
        print('boot',round(time.time()-t,1));await pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#load,#ti,#fade{display:none!important}';document.head.append(c)}")
        t=time.time();await pg.evaluate(f"async()=>{{const o=T3;o.applyTier('mid');o.size();await o.open({ci});}}");print('open',round(time.time()-t,1))
        await pg.evaluate("()=>{const o=T3;o.GM.start({car:o.set.carId||'tora',paint:null,race:true,auto:true});o.S.st='race';}")
        for k,s in enumerate(pts.split(';')):
            a=[float(x) for x in s.split(',')];t=time.time()
            r=await pg.evaluate("""async([s,v,cm,lat,dt])=>{const o=T3,G=o.GM;G.warp(s,v);o.S.cam=cm;o.S.demo=cm>=5;o.S.st='race';const f=o.CO.at(o.S.J,s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);
              if(lat>-90){o.P.lat=lat;o.P.x=f.x-f.tz*lat;o.P.z=f.z+f.tx*lat;}
              for(let i=0;i<22;i++){G.update(.033);G.camera(.033,innerWidth/innerHeight);} for(let i=0;i<3;i++)o.step(.0167);const g=o.r.info.render;return [o.P.s|0,(o.P.v*3.6)|0,o.P.lat.toFixed(1),g.calls,g.triangles,o.cam.fov.toFixed(0)]}""",[a[0],a[1],a[2] if len(a)>2 else 0,a[3] if len(a)>3 else -99,0])
            d=await pg.evaluate("()=>document.getElementById('c').toDataURL('image/jpeg',.9)");open(f'/home/claude/run3/shots/{name}{k}.jpg','wb').write(base64.b64decode(d.split(',')[1]));print(s,r,round(time.time()-t,1))
        print('\n---\n'.join(dict.fromkeys(errs)) [:5000]);await b.close()
asyncio.run(main())
