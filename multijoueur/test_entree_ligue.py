# 29/12 (Juju) : ouvrir la ligue mène toujours à la même page (Mon club, Les matchs, Membres, Commissaire, Guide), la première fois comme les suivantes. python3 multijoueur/test_entree_ligue.py [capture.png]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await ouvrir_page(b, port, ligue=True)
        for uid in ('u0', 'u2'):
            lid = await pg.evaluate("__preparerLigue(2)")
            await pg.evaluate("([id,uid])=>{localStorage.setItem('wb-accueil:'+id,'1');window.__uid=uid;Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,onglet:'ligue'});S=null;ecran='multi';rendre()}", [lid, uid])
            await pg.wait_for_timeout(600); vus = []
            for tour in range(3):
                await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(900)
                vus.append(await pg.evaluate("(!!(S&&S.enLigue)?'CLUB ':'')+[...document.querySelectorAll('.ecran-menu.lg .sous [data-l=onglet]')].map(e=>e.textContent).join(',')"))
                if tour == 0 and uid == 'u0' and len(sys.argv) > 1: await pg.screenshot(path=sys.argv[1])
                if tour == 1:  # un tour en passant par le club puis « Mes ligues »
                    await pg.locator('.ecran-menu.lg [data-l="onglet"][data-v="club"]').first.click(); await pg.wait_for_timeout(900)
                    verifier(await pg.evaluate("!!(S&&S.enLigue)"), uid + ' : « Mon club » ouvre le club')
                    await pg.evaluate("LigueSolo.action('titre');rendre()"); await pg.wait_for_timeout(700)
                else:
                    await pg.locator('.ecran-menu [data-l="aller"][data-v="accueil"]').first.click(); await pg.wait_for_timeout(700)
            verifier(len(set(vus)) == 1 and vus[0].startswith('Mon club,Les matchs,Membres'), uid + ' : la même page aux trois ouvertures %s' % vus)
            verifier(('Commissaire' in vus[0]) == (uid == 'u0'), uid + ' : Commissaire seulement pour le commissaire')
        await pg.evaluate("(()=>{window.__uid='u0';Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null});S=null;ecran='multi';rendre()})()"); await pg.wait_for_timeout(700)
        await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-l="onglet"][data-v="commissaire"]').first.click(); await pg.wait_for_timeout(900)
        verifier('Sauvegardes de la ligue' in await pg.evaluate("document.body.innerText"), 'le Commissaire en un toucher depuis cette page')
        verifier(not err, 'aucune erreur %s' % err[:2]); await b.close()
    httpd.shutdown(); print('ÉCHEC : %d' % len(ko) if ko else 'Tout est bon : on entre toujours par la même page.'); sys.exit(1 if ko else 0)
asyncio.run(main())
