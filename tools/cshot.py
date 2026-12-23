import asyncio,sys,time
from playwright.async_api import async_playwright
# cshot.py W H 코스 이름 "조건;조건" : 조건은 JS 식(K,cops,P,S)
W,H,ci,name,conds=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5].split(';')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        cx=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);pg=await cx.new_page();errs=[];pg.on('console',lambda m:errs.append(m.text[:900]) if m.type=='error' and '404' not in m.text and 'net::' not in m.text else 0);pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:600]))
        await pg.goto('http://127.0.0.1:8123/index.html?test=1&hold=1&nofar=1');await pg.wait_for_function('window.ready>=1',timeout=240000)
        await pg.evaluate(f"async()=>{{const o=T3;o.applyTier('mid');o.size();o.S.demo=false;await o.open({ci});o.set.mode='c';o.mode('play');document.getElementById('wt').hidden=false;document.getElementById('rk').hidden=true;o.GM.start({{car:'geum',race:false,chase:true,auto:true}});o.S.cd=.02;o.S.cam=0;}}")
        for k,c in enumerate(conds):
            t=time.time();r=await pg.evaluate("""async(c)=>{const o=T3,G=o.GM,S=o.S,P=o.P,K=o.CP.K,cops=o.CP.cops,F=new Function('K','cops','P','S','return '+c);let n=0;while(n<60*160){n++;G.update(1/60);if(n%2==0)G.camera(1/30,innerWidth/innerHeight);K.hp=Math.max(K.hp,.3);if(F(K,cops,P,S))break;if(S.st==='done')break;}
              const f=o.CO.at(S.J,P.s);await o.WD.stream({x:f.x,y:f.y,z:f.z},{x:f.tx,z:f.tz},true);S.auto=false;for(let i=0;i<3;i++)o.step(.0167);S.auto=true;return [n,P.s|0,(P.v*3.6)|0,cops.map(c=>[c.role,(c.s-P.s).toFixed(1),(c.lat-P.lat).toFixed(1),c.fly?'F':c.hp.toFixed(1)].join(' ')),K.blk&&(K.blk.s-P.s|0)]}""",c)
            await pg.screenshot(path=f'/home/claude/run3/shots/{name}{k}.jpg',type='jpeg',quality=88);print(c,r,round(time.time()-t,1),flush=True)
        print('\n--\n'.join(dict.fromkeys(errs))[:4000]);await b.close()
asyncio.run(main())
