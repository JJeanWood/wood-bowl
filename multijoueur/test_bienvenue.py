# 23/12 (Juju) : la BIENVENUE du solo. Un club neuf s'ouvre sur quatre cartes (le jeu, le but, une journée, autour du terrain) AVANT le premier geste guidé.
# python3 multijoueur/test_bienvenue.py [dossier du jeu] [dossier des captures]
import asyncio, http.server, functools, threading, socket, os, sys
from playwright.async_api import async_playwright
RACINE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..'))
CAP=sys.argv[2] if len(sys.argv)>2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
h=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=RACINE));threading.Thread(target=h.serve_forever,daemon=True).start()
async def main():
    errs=[];ko=[]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844})
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.wait_for_timeout(1200)
        # de l'écran titre à la fondation du club, avec de vrais clics
        await pg.evaluate("()=>{ecran='nouvelle';rendre()}");await pg.wait_for_timeout(300)
        if not await pg.locator('[data-act="creer"]').count(): ko.append('ecran-de-fondation')
        else: await pg.locator('[data-act="creer"]').first.click()
        await pg.wait_for_timeout(600)
        titres=[]
        for i in range(4):
            c=pg.locator('.intro-carte')
            if not await c.count(): ko.append('carte-%d-absente'%(i+1));break
            titres.append(await c.locator('h3').inner_text())
            bx=await c.bounding_box()
            if bx['y']<0 or bx['y']+bx['height']>844: ko.append('carte-%d-deborde (%d..%d)'%(i+1,bx['y'],bx['y']+bx['height']))
            if await pg.locator('.guide1').count(): ko.append('guide-pendant-la-bienvenue')
            mots=len((await c.locator('.tuto-texte').inner_text()).split())
            if mots>75: ko.append('carte-%d-trop-longue (%d mots)'%(i+1,mots))
            if CAP: await pg.screenshot(path=os.path.join(CAP,'bienvenue_%d.png'%(i+1)))
            if i==1: # « Précédent » revient, « Suivant » repart
                await c.locator('[data-v="prec"]').click();await pg.wait_for_timeout(150)
                if await pg.locator('.intro-carte h3').inner_text()!=titres[0]: ko.append('precedent')
                await pg.locator('.intro-carte [data-v="suiv"]').click();await pg.wait_for_timeout(150)
            await pg.locator('.intro-carte [data-v="suiv"]').click();await pg.wait_for_timeout(250)
        print('cartes :',' | '.join(titres))
        if await pg.locator('.intro-carte').count(): ko.append('bienvenue-pas-fermee')
        await pg.wait_for_timeout(400)
        g=pg.locator('.guide1')
        if not await g.count(): ko.append('premier-geste-absent')
        else:
            t=await g.inner_text();print('ensuite :',t[:70])
            if 'Geste 1 sur 3' not in t: ko.append('geste-1')
        if CAP: await pg.screenshot(path=os.path.join(CAP,'bienvenue_5_premier_geste.png'))
        r=await pg.evaluate("()=>[S.intro==null,!!S.guide,vue,sous.vestiaire]")
        if r!=[True,True,'vestiaire','match']: ko.append('etat-apres %s'%r)
        # « Passer » ferme tout de suite ; une partie rechargée au milieu reprend à la même carte ; rien en ligue ni sur une vieille sauvegarde
        r=await pg.evaluate("""()=>{const o=[];S.intro=2;sauver();rendre();o.push(document.querySelector('.intro-carte h3').textContent);
          document.querySelector('.intro-carte [data-v="fin"]').click();o.push(S.intro==null&&!document.querySelector('.intro-carte'));
          R=graine(5);S=nouvellePartie('Vieux','nain');courant(S);rendre();o.push(!document.querySelector('.intro-carte'));
          S.intro=0;S.enLigue=true;rendre();o.push(!document.querySelector('.intro-carte'));delete S.enLigue;delete S.intro;return o}""")
        if r[1:]!=[True,True,True]: ko.append('passer/ancienne/ligue %s'%r)
        await b.close()
    h.shutdown()
    if errs: ko.append('erreurs : '+' | '.join(errs[:3]))
    print('ÉCHECS :',ko) if ko else print('OK : bienvenue du solo (4 cartes courtes dans l\'écran, puis le premier geste guidé ; passer, précédent, reprise ; rien en ligue)')
    sys.exit(1 if ko else 0)
asyncio.run(main())
