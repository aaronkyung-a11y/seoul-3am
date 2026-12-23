import asyncio,base64
from playwright.async_api import async_playwright
F=[base64.b64encode(open(f'/home/claude/run3/site/fonts/bhs400{x}.woff2','rb').read()).decode() for x in 'kl']
JS="""(s,k)=>{const c=document.createElement('canvas');c.width=c.height=s;document.body.append(c);c.style.display='block';const g=c.getContext('2d'),h=s*.50,H=s-h,X=s*.5;let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0c0c0f');q.addColorStop(.35,'#1d1020');q.addColorStop(.78,'#a3281d');q.addColorStop(1,'#ff9a3d');g.fillStyle=q;g.fillRect(0,0,s,h);q=g.createLinearGradient(0,h,0,s);q.addColorStop(0,'#3a3038');q.addColorStop(1,'#141418');g.fillStyle=q;g.fillRect(0,h,s,H);
 const P=(x,t)=>[X+x*s*(.012+t*t*1.0),h+H*t],L=(a,b,t0,t1,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(...P(a,t0));g.lineTo(...P(b,t0));g.lineTo(...P(b,t1));g.lineTo(...P(a,t1));g.fill();};L(-.62,-.56,0,1.05,'#ff9a3d');L(-.50,-.44,0,1.05,'#ff9a3d');for(const [a,b] of [[.12,.2],[.27,.40],[.52,.72],[.88,1.05]])L(.42,.53,a,b,'#f4f1ea');
 g.save();g.translate(X,s*.53);g.transform(1,0,-.176,1,0,0);g.textAlign='center';g.textBaseline='alphabetic';g.shadowColor='#000b';g.shadowBlur=s*.05;g.shadowOffsetY=s*.01;const z=s*.405*k;g.font=z+'px BHS';g.fillStyle='#f4f1ea';g.fillText('3AM',0,z*.38);g.font=z*.50+'px BHS';g.fillStyle='#ff9a3d';g.fillText('서울',0,-z*.42);g.restore();}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for n,s,k in (('icon-512',512,1),('icon-192',192,1),('icon-maskable-512',512,.76),('apple-touch-icon',180,.94),('favicon-48',48,1.05)):
            pg=await b.new_page(viewport={'width':s,'height':s});await pg.set_content(f"<style>*{{margin:0}}@font-face{{font-family:BHS;src:url(data:font/woff2;base64,{F[0]});unicode-range:U+80-FFFF}}@font-face{{font-family:BHS;src:url(data:font/woff2;base64,{F[1]});unicode-range:U+20-7E}}</style><body></body>")
            await pg.evaluate("Promise.all([document.fonts.load('40px BHS','서울'),document.fonts.load('40px BHS','3AM')])");await pg.evaluate(f"({JS})({s},{k})");await pg.screenshot(path=f'/home/claude/run3/pwa/icons/{n}.png');await pg.close()
        await b.close()
asyncio.run(main())
