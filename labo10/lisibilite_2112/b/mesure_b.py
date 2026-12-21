# Mesure avant/après (21/12, lot b) : plateau des plans, détail des chances, intersaison, en 390 × 844.
# python3 labo10/lisibilite_2112/b/mesure_b.py <racine du jeu> <dossier de sortie>
import asyncio, sys, os, json, socket, functools, http.server, threading
from playwright.async_api import async_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/mesure_b'
os.makedirs(OUT, exist_ok=True)
MES = open(os.path.join(ICI, 'mesure.js')).read()
ETAT = open(os.path.join(ICI, 'etat_solo.json')).read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=RACINE)); threading.Thread(target=h.serve_forever, daemon=True).start(); return h, port
M = {}; ERR = []
async def main():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
        pg.on('pageerror', lambda e: ERR.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1500)
        await pg.evaluate("""(t)=>{localStorage.setItem('wb-tuto','fini');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-direct','0');localStorage.setItem('wb-install-vu','1');
          S=migrer(JSON.parse(t));const T=S.teams[0];T.strat=T.strat||{};const X={aerien:17,mur:10.5,sol:6.5};T.strat.xp=Object.assign(T.strat.xp||{},X);T.strat.max=Object.assign(T.strat.max||{},X);
          T.strat.xpPlan=Object.assign(T.strat.xpPlan||{},X);T.strat.xpPlanMax=Object.assign(T.strat.xpPlanMax||{},X);
          if(typeof nvxToutOuvrir==='function')nvxToutOuvrir();
          courant(S);if(typeof sauver==='function')sauver();vue='vestiaire';sous.vestiaire='match';rendre()}""", ETAT)
        await pg.wait_for_timeout(600)
        async def js(x): await pg.evaluate(x); await pg.wait_for_timeout(400)
        async def cap(nom, sel='body'):
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/{nom}_haut.png')
            try: await pg.screenshot(path=f'{OUT}/{nom}_entier.png', full_page=True)
            except Exception: pass
            M[nom] = await pg.evaluate(MES, sel); print(nom, M[nom])
        # 1. le plateau (étape ② ouverte), en haut de l'étape
        await js("mUI.etape='plan';rendre()")
        await js("(()=>{const e=document.querySelector('.m-etape.ouverte, [data-etape=\"plan\"], .plan-table');if(e)e.scrollIntoView({block:'start'})})()")
        await cap('01_plateau')
        M['01_plateau_etape'] = await pg.evaluate("(()=>{const e=document.querySelector('.plan-table');if(!e)return null;const p=e.closest('details,section,.m-etape')||e.parentElement;const r=p.getBoundingClientRect();return{h:Math.round(r.height),ecrans:+(r.height/844).toFixed(2)}})()")
        M['01_plateau_mots_etape'] = await pg.evaluate(MES, '.plan-table') if await pg.locator('.plan-table').count() else None
        M['01_plateau_disques'] = await pg.evaluate("({jouables:document.querySelectorAll('.disque[data-act=\"disque\"]').length,gris:document.querySelectorAll('.disque.verrou').length,paquets:document.querySelectorAll('.disque.paquet, [data-act=\"varPaquet\"]').length})")
        print('etape', M['01_plateau_etape'], M['01_plateau_disques'])
        # 2. un disque touché (toucher-toucher)
        d = pg.locator('.disque[data-act="disque"]').first
        if await d.count():
            await d.click(); await pg.wait_for_timeout(400); await cap('02_disque_touche')
        await js("dqMain=null;rendre()")
        # 3. le détail des chances
        await js("prono=true;rendre()"); await pg.wait_for_timeout(2500); await js("rendre()")
        await cap('03_chances', '.prono-fiche')
        await js("prono=false;rendre()")
        # 4. l'intersaison : une saison jouée jusqu'au bout
        await js("""(()=>{let n=0;while(S.phase==='saison'&&!S.fini&&n++<80){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':conseilEntr(p)});choisirTitulaires(S.teams[0]);jouerJournee(S)}if(S.fini&&S.phase!=='inter'&&typeof finSaison==='function')finSaison(S);evtVu=true;S.evt=null;vue='vestiaire';sous.vestiaire='match';mUI.etape=null;rendre()})()""")
        await js("(()=>{document.querySelectorAll('[data-act=\"suiteOk\"]').forEach(b=>b.click())})()")
        M['04_phase'] = await pg.evaluate("S.phase")
        await cap('04_intersaison')
        await b.close()
    h.shutdown()
    json.dump({'mesures': M, 'erreurs': ERR}, open(f'{OUT}/mesures.json', 'w'), ensure_ascii=False, indent=1)
    print('ERR', ERR[:5])
asyncio.run(main())
