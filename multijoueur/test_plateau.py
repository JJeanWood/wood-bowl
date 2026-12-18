# 18/12 (MAJ inter saison 1-2, étape 9) : le plateau des stratégies, au doigt, en largeur mobile (Playwright).
# python3 multijoueur/test_plateau.py [dossier du jeu] — glisser un disque sur un emplacement, toucher (accessibilité), vider, survol (victimes/bourreaux).
import asyncio, http.server, functools, threading, socket
from playwright.async_api import async_playwright
import os,sys
RACINE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
h=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=RACINE));threading.Thread(target=h.serve_forever,daemon=True).start()
async def main():
    errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},has_touch=True)
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{localStorage.setItem('wb-tuto','fini');R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}sauver();vue='vestiaire';sous.vestiaire='match';mUI.plan=true;rendre()}")
        await pg.wait_for_timeout(300)
        # 1. glisser le disque « sol » sur l'emplacement « Si on est mené »
        d=await pg.query_selector('.disque[data-v="sol"] .dq-r');await d.scroll_into_view_if_needed()
        bd=await d.bounding_box();await pg.evaluate("window.scrollBy(0,-260)");await pg.wait_for_timeout(100)
        bd=await (await pg.query_selector('.disque[data-v="sol"] .dq-r')).bounding_box();bs=await (await pg.query_selector('.slot[data-slot="mene"] .slot-b')).bounding_box()
        await pg.mouse.move(bd['x']+bd['width']/2,bd['y']+bd['height']/2);await pg.mouse.down()
        for i in range(1,16):
            await pg.mouse.move(bd['x']+bd['width']/2+(bs['x']+bs['width']/2-bd['x']-bd['width']/2)*i/15,bd['y']+bd['height']/2+(bs['y']+bs['height']/2-bd['y']-bd['height']/2)*i/15);await pg.wait_for_timeout(16)
            if i==8: await pg.screenshot(path='/tmp/plateau_milieu.png')
        await pg.mouse.up();await pg.wait_for_timeout(200)
        r1=await pg.evaluate("JSON.stringify(S.choix.mt||{})+' envoi='+S.choix.tactique")
        print('après glisser sur « si on est mené » :',r1);ko=[]
        if '"mene":"sol"' not in r1: ko.append('glisser')
        await pg.screenshot(path='/tmp/plateau_fin.png')
        # 2. accessibilité : toucher l'emplacement « coup d'envoi » puis le disque « contre »
        await pg.click('.slot[data-slot="envoi"] .slot-b');await pg.wait_for_timeout(150)
        await pg.click('.disque[data-v="contre"]');await pg.wait_for_timeout(200)
        t=await pg.evaluate("S.choix.tactique");print('après toucher :',t)
        if t!='contre': ko.append('toucher')
        # 3. vider un emplacement
        await pg.click('.slot[data-slot="mene"] .slot-x');await pg.wait_for_timeout(150)
        v=await pg.evaluate("JSON.stringify(S.choix.mt||{})");print('après vider :',v)
        if 'mene' in v: ko.append('vider')
        # 4. survol : victimes et bourreaux
        await pg.hover('.disque[data-v="pressing"]');await pg.wait_for_timeout(100)
        print('survol pressing :',await pg.evaluate("[...document.querySelectorAll('.disque.victime')].map(d=>d.dataset.v).join(',')+' | bourreaux '+[...document.querySelectorAll('.disque.bourreau')].map(d=>d.dataset.v).join(',')+' | roue '+document.querySelectorAll('.m-roue .victime').length+'/'+document.querySelectorAll('.m-roue .bourreau').length+' | '+document.querySelector('.pl-liens').textContent"))
        sv=await pg.evaluate("document.querySelectorAll('.disque.victime').length+'/'+document.querySelectorAll('.disque.bourreau').length")
        if sv.startswith('0') or sv.endswith('/0'): ko.append('survol')
        print('erreurs :',errs)
        await b.close()
        if errs or ko: print('ÉCHEC',ko,errs); sys.exit(1)
        print('OK : plateau des stratégies')
asyncio.run(main())
