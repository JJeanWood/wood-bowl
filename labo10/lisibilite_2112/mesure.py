# Mesure avant/après de la lisibilité (21/12) : courrier, plateau des plans, Mon répertoire, en 390 × 844.
# python3 labo10/lisibilite_2112/mesure.py <racine du jeu> <dossier de sortie> [tout|neuf]
#   tout : toutes les nouveautés déjà ouvertes (comparaison à contenu égal, comme l'audit) ; neuf : un club qui découvre la MAJ aujourd'hui
import asyncio, sys, os, json, socket, functools, http.server, threading
from playwright.async_api import async_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/mesure_lis'
MODE = sys.argv[3] if len(sys.argv) > 3 else 'tout'
os.makedirs(OUT, exist_ok=True)
MES = open(os.path.join(ICI, 'mesure.js')).read()
ETAT = open(os.path.join(ICI, 'solo_etat.json')).read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=RACINE)); threading.Thread(target=h.serve_forever, daemon=True).start(); return h, port
M = {}; ERR = []; TX = {}
DEPLIE = '.courrier-voile{position:absolute!important;overflow:visible!important;height:auto!important;min-height:100%!important}.courrier{max-height:none!important;height:auto!important;overflow:visible!important;position:relative!important}'
async def main():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
        pg.on('pageerror', lambda e: ERR.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1500)
        await pg.evaluate("""([t,mode])=>{localStorage.setItem('wb-tuto','fini');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-direct','0');localStorage.setItem('wb-install-vu','1');
          S=migrer(JSON.parse(t));const T=S.teams[0];T.strat=T.strat||{};const X={aerien:17,mur:10.5,sol:6.5};T.strat.xp=Object.assign(T.strat.xp||{},X);T.strat.max=Object.assign(T.strat.max||{},X);
          T.strat.xpPlan=Object.assign(T.strat.xpPlan||{},X);T.strat.xpPlanMax=Object.assign(T.strat.xpPlanMax||{},X);
          if(mode==='tout'&&typeof nvxToutOuvrir==='function')nvxToutOuvrir();
          const M=medaillesGagnees();MEDAILLES.slice(0,2).map(m=>m[0]).forEach(x=>M[x]=Date.now());localStorage.setItem('wb-medailles',JSON.stringify(M));
          if(typeof S.medJ==='object')S.medJ=S.medJ||{};
          courant(S);if(typeof sauver==='function')sauver();vue='vestiaire';sous.vestiaire='match';rendre()}""", [ETAT, MODE])
        await pg.wait_for_timeout(600)
        async def mesure(nom, sel):
            m = await pg.evaluate(MES, sel); M[nom] = m; return m
        async def js(x): await pg.evaluate(x); await pg.wait_for_timeout(350)
        async def courrier(nom):
            await js("courrierVu=true;rendre()")
            await pg.screenshot(path=f'{OUT}/{nom}_haut.png')
            TX[nom] = await pg.evaluate("document.querySelector('.courrier')?document.querySelector('.courrier').innerText:''")
            await mesure(nom, '.courrier')
            await pg.add_style_tag(content=DEPLIE); await pg.wait_for_timeout(300)
            hh = await pg.evaluate("document.querySelector('.courrier').scrollHeight"); M[nom]['hauteur'] = hh; M[nom]['ecrans'] = round(hh / 844, 1)
            await pg.screenshot(path=f'{OUT}/{nom}_entier.png', full_page=True)
            await js("document.querySelectorAll('style').forEach(s=>{if(s.textContent.startsWith('.courrier-voile{position:absolute'))s.remove()})")
            # tout déplié (« Et aussi » ouvert) : rien n'est perdu
            await js("document.querySelectorAll('.courrier details').forEach(d=>d.open=true)")
            M[nom + '_deplie'] = await pg.evaluate(MES, '.courrier')
            await js("if(typeof fermerCourrier==='function')fermerCourrier();rendre()")
        await pg.screenshot(path=f'{OUT}/01_match_haut.png'); await mesure('01_match', 'body')
        await courrier('02_courrier')
        await js("vue='vestiaire';sous.vestiaire='match';mUI.etape='plan';rendre()")
        await pg.screenshot(path=f'{OUT}/03_plateau_haut.png'); await pg.screenshot(path=f'{OUT}/03_plateau_entier.png', full_page=True)
        await mesure('03_plateau', 'body'); TX['03_plateau'] = await pg.evaluate("document.body.innerText")
        await js("vue='club';sous.club='club';rendre()")
        await pg.screenshot(path=f'{OUT}/04_club_entier.png', full_page=True)
        await mesure('04_club', 'body')
        rep = await pg.evaluate("(()=>{const h=[...document.querySelectorAll('section.bloc h2')].find(x=>/répertoire/i.test(x.textContent));return h?1:0})()")
        if rep:
            await pg.evaluate("(()=>{const h=[...document.querySelectorAll('section.bloc h2')].find(x=>/répertoire/i.test(x.textContent));h.closest('section').id='mes-rep';h.closest('section').scrollIntoView()})()")
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/05_repertoire_haut.png')
            await mesure('05_repertoire', '#mes-rep'); TX['05_repertoire'] = await pg.evaluate("document.querySelector('#mes-rep').innerText")
            el = pg.locator('#mes-rep'); await el.screenshot(path=f'{OUT}/05_repertoire_entier.png')
        # un match joué, puis le courrier de la journée suivante
        await js("vue='vestiaire';sous.vestiaire='match';mUI.etape=null;rendre()")
        await js("try{const c=S.choix;c.tactique='aerien'}catch(e){};rendre()")
        await pg.locator('[data-act="jouer"]').first.click(); await pg.wait_for_timeout(900)
        await js("try{if(direct)finirDirect()}catch(e){}")
        for _ in range(6):
            if await pg.locator('[data-act="suiteOk"]').count(): await pg.locator('[data-act="suiteOk"]').first.click(); await pg.wait_for_timeout(300)
            elif await pg.locator('.lettre [data-act="evtPlusTard"]').count(): await pg.locator('.lettre [data-act="evtPlusTard"]').first.click(); await pg.wait_for_timeout(300)
            else: break
        await js("vue='vestiaire';sous.vestiaire='match';mUI.etape=null;fiche=null;rendre()")
        await pg.screenshot(path=f'{OUT}/06_match_j8_haut.png'); TX['06_ligne'] = await pg.evaluate("(document.querySelector('.cr-ligne')||{}).innerText||''")
        await courrier('07_courrier_j8')
        await b.close()
    h.shutdown()
    json.dump({'mesures': M, 'erreurs': ERR}, open(f'{OUT}/mesures.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(TX, open(f'{OUT}/textes.json', 'w'), ensure_ascii=False, indent=1)
    for k, v in M.items(): print(k, {x: v.get(x) for x in ['mots', 'touchables', 'encadres', 'tailles_texte', 'ecrans']})
    print('ERREURS', ERR[:5])
asyncio.run(main())
