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
        # 25/12 : Barnabus raconte, au centre, une bulle à la fois, écrite au fil de sa voix
        # 02/01/2027 : la plume : un petit son pendant que le texte s'écrit, plus rien dès que la phrase est finie
        await pg.evaluate("()=>{window.VX=0;const j=Son.jouer;Son.jouer=(n,...a)=>{if(n==='plume')VX++;return j(n,...a)}}")
        titres=[];n=await pg.evaluate("()=>introCartes().length")
        if await pg.locator('.intro-scene h3, .intro-scene ol, .intro-scene ul').count(): ko.append('titres-ou-listes')
        bb=await pg.locator('.intro-b').bounding_box()
        if abs(bb['x']+bb['width']/2-195)>4: ko.append('barnabus-pas-au-centre')
        for i in range(n):
            c=pg.locator('.intro-scene')
            if not await c.count(): ko.append('bulle-%d-absente'%(i+1));break
            plein=await pg.locator('.intro-bulle').get_attribute('aria-label');titres.append(plein)
            if plein.strip()[-1] not in '.!?': ko.append('phrase-%d-incomplete'%(i+1))
            if n>6: ko.append('trop-de-bulles (%d)'%n)
            if len(plein.split())>32: ko.append('bulle-%d-trop-longue'%(i+1))
            if i==0:
                if CAP:
                    await pg.wait_for_timeout(350);await pg.screenshot(path=os.path.join(CAP,'bienvenue_arrivee.png'))
                await pg.wait_for_timeout(1500);vu=await pg.locator('.intro-bulle .vrai').inner_text()
                if not (0<len(vu)<len(plein)): ko.append('pas-ecrit-au-fur-et-a-mesure (%d/%d)'%(len(vu),len(plein)))
                await pg.locator('.intro-bulle').click();await pg.wait_for_timeout(120)   # un toucher pendant qu'il parle : la phrase entière
                if await pg.locator('.intro-bulle .vrai').inner_text()!=plein: ko.append('toucher-ne-finit-pas-la-phrase')
                vx=await pg.evaluate("()=>VX");await pg.wait_for_timeout(300)
                if not 1<=vx<=len(plein)*.75 or vx!=await pg.evaluate("()=>VX"): ko.append('plume (%d)'%vx)
                if await pg.evaluate("()=>S.intro")!=0: ko.append('toucher-a-saute-une-bulle')
            else:
                await pg.locator('.intro-suite').click();await pg.wait_for_timeout(100)
                if await pg.locator('.intro-bulle .vrai').inner_text()!=plein: ko.append('suite-ne-finit-pas-%d'%(i+1))
            for sel in ('.intro-b','.intro-bulle','.intro-btns'):
                bx=await pg.locator(sel).bounding_box()
                if bx['y']<0 or bx['y']+bx['height']>844: ko.append('%s-deborde-%d'%(sel,i+1))
            if await pg.locator('.guide1').count(): ko.append('guide-pendant-la-bienvenue')
            if CAP and i in (0,3,n-1): await pg.screenshot(path=os.path.join(CAP,'bienvenue_bulle_%d.png'%(i+1)))
            await pg.locator('.intro-suite').click();await pg.wait_for_timeout(200)
        print(len(titres),'bulles :',' | '.join(t[:28] for t in titres[:3]),'…')
        if any('couleur' in t.lower() for t in titres): ko.append('parle-encore-de-couleurs')
        if await pg.locator('.intro-scene').count(): ko.append('bienvenue-pas-fermee')
        await pg.wait_for_timeout(400)
        g=pg.locator('.guide1')
        if not await g.count(): ko.append('premier-geste-absent')
        else:
            t=await g.inner_text();print('ensuite :',t[:70])
            if 'Geste 1 sur 4' not in t: ko.append('geste-1')
            if not await pg.locator('.tr-terrain').count(): ko.append('premier-geste-pas-sur-le-terrain')
        if CAP: await pg.screenshot(path=os.path.join(CAP,'bienvenue_5_premier_geste.png'))
        r=await pg.evaluate("()=>[S.intro==null,!!S.guide,vue,sous.vestiaire]")
        if r!=[True,True,'vestiaire','match']: ko.append('etat-apres %s'%r)
        # « Passer » ferme tout de suite ; une partie rechargée au milieu reprend à la même carte ; rien en ligue ni sur une vieille sauvegarde
        r=await pg.evaluate("""()=>{const o=[];S.intro=2;sauver();rendre();o.push(document.querySelector('.intro-bulle').getAttribute('aria-label'));
          document.querySelector('.intro-scene [data-v="fin"]').click();o.push(S.intro==null&&!document.querySelector('.intro-scene'));
          R=graine(5);S=nouvellePartie('Vieux','nain');courant(S);rendre();o.push(!document.querySelector('.intro-scene'));
          S.intro=0;S.enLigue=true;rendre();o.push(!document.querySelector('.intro-scene'));delete S.enLigue;delete S.intro;return o}""")
        if r[1:]!=[True,True,True]: ko.append('passer/ancienne/ligue %s'%r)
        await b.close()
    h.shutdown()
    if errs: ko.append('erreurs : '+' | '.join(errs[:3]))
    print('ÉCHECS :',ko) if ko else print('OK : bienvenue du solo (Barnabus au centre, bulles écrites au fil de la voix, phrases complètes, puis le premier geste guidé ; passer, reprise ; rien en ligue)')
    sys.exit(1 if ko else 0)
asyncio.run(main())
