"""28/12 (Juju) : dans la gazette, les petits points mènent à la page touchée et « Vestiaire » en sort de n'importe quelle page (ordinateur et téléphone). python3 multijoueur/test_gazette_nav.py [dossier]"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, PREFS
from playwright.async_api import async_playwright
KO = []; N = [0]
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
async def m():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for nom, w, hh, tac in (('ordi', 1366, 768, False), ('telephone', 390, 844, True)):
            c = await b.new_context(viewport={'width': w, 'height': hh}, has_touch=tac, is_mobile=tac); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{R=graine(9);S=nouvellePartie('X','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<3;i++)jouerJournee(S);ecran='jeu';vue='gazette';pageG=0;numero=-1;rendre()}"); await pg.wait_for_timeout(400)
            n = await pg.locator('.gz-nav .pt').count(); v(n >= 4 and n == await pg.evaluate("pagesGazette(S.gazettes[S.gazettes.length-1]).length"), nom + ' : un point par page')
            touche = lambda i: pg.locator('.gz-nav .pt').nth(i)
            for i in [n - 1, 0, 2, 1, n - 2]:
                await (touche(i).tap() if tac else touche(i).click()); await pg.wait_for_timeout(250); v(await pg.evaluate("pageG") == i, nom + ' : le point %d mène à sa page' % (i + 1))
            if len(sys.argv) > 1: await pg.screenshot(path=os.path.join(sys.argv[1], 'gznav_%s.png' % nom))
            v(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.gz-nav>*')].every((e,i,L)=>!i||e.getBoundingClientRect().left>=L[i-1].getBoundingClientRect().right-1)"), nom + ' : rien ne déborde')
            for i in range(n):
                await pg.evaluate("i=>{vue='gazette';pageG=i;rendre()}", i); await pg.wait_for_timeout(120); s = pg.locator('.gz-nav [data-act="vue"][data-v="vestiaire"]'); v(await pg.locator('[data-act="preparer"]').count() == (1 if (i == n - 1 or (nom == 'ordi' and (i + 1) // 2 == n // 2)) else 0), nom + ' p.%d : un seul « Préparer le match », à la dernière page' % (i + 1)); v(await s.count() == 1, nom + ' p.%d : une sortie' % (i + 1)); await s.click(); await pg.wait_for_timeout(200); v(await pg.evaluate("vue") == 'vestiaire', nom + ' p.%d : au vestiaire' % (i + 1))
            v(not er, '%s : aucune erreur %s' % (nom, er[:1])); await c.close()
    print('Tout est bon : %d vérifications.' % N[0] if not KO else '%d en échec' % len(KO)); sys.exit(1 if KO else 0)
asyncio.run(m())
