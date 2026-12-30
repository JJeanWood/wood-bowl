import asyncio,sys,os
RAC='/home/claude/wood-bowl';os.environ['WB_RACINE']=RAC;sys.path.insert(0,RAC+'/multijoueur')
from stab_commun import *
from playwright.async_api import async_playwright
import base64
async def poser(pg,n):
    if n=='0':return
    D={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open('/tmp/emb/%s/%s'%(n,f),'rb').read()).decode() for f in os.listdir('/tmp/emb/'+n)}
    print(await pg.evaluate("D=>{let n=0;document.querySelectorAll('img').forEach(i=>{const m=/embl\\/(\\w+)\\.webp/.exec(i.getAttribute('src')||'');if(m&&D[m[1]]){i.src=D[m[1]];n++}});return n}",D));await pg.wait_for_timeout(300)
async def main():
    h,port=serveur(RAC)
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for n in ('0','A','B'):
            pg,err=await ouvrir_page(b,port)
            await pg.evaluate("localStorage.setItem('wb-tout','1')");await pg.evaluate(SOLO);await pg.wait_for_timeout(400)
            await pg.evaluate("""()=>{const T=S.teams[0],st=stratDe(T);completerEquipe(T);['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{st.xp[k]=pctVersXp(k==='mur'?90:60)});nvxToutOuvrir();S.choix.tactique='equilibre';vue='vestiaire';sous.vestiaire='match';mUI.etape='plan';mUI.plan=true;rendre()}""")
            await pg.wait_for_timeout(1200);await poser(pg,n);await pg.screenshot(path='/tmp/emb/ecran_%s.png'%n);print(n,err)
            await pg.evaluate("S.choix.tactique='mur';mUI.etape=null;mUI.plan=false;rendre()");await pg.wait_for_timeout(900);await poser(pg,n);await pg.screenshot(path='/tmp/emb/terrain_%s.png'%n);await pg.close()
        await b.close()
asyncio.run(main())
