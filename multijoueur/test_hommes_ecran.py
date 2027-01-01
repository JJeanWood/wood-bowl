# 01/01 (Juju) : « Repose sur la force de vos cogneurs et piliers : solide », sous le plan. python3 multijoueur/test_hommes_ecran.py [captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import stab_commun as C
_t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_terrain_ecran.py'), encoding='utf8').read(); _n = {}
exec(_t[_t.index('SOLO = '):_t.index('BANC_ADV = ')], _n); SOLO, PROPRE = _n['SOLO'], _n['PROPRE']
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None; ko = []
def v(c, q):
    if not c: ko.append(q); print('  ÉCHEC :', q)
async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg, err = await C.ouvrir_page(b, port)
        await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(SOLO); await pg.wait_for_timeout(300); await pg.evaluate(PROPRE)
        await pg.evaluate("S.choix.tactique='sol';mUI.etape='plan';rendre()"); await pg.wait_for_timeout(700)
        t = (await pg.locator('.orb-hommes').inner_text()).replace('\n', ' '); print('  ', t)
        v('la force de vos cogneurs et piliers' in t, 'la ligne dit sur qui repose le Jeu au sol')
        v(await pg.evaluate("document.documentElement.scrollWidth<=390"), 'rien ne déborde en largeur')
        if CAP: os.makedirs(CAP, exist_ok=True); await pg.screenshot(path=CAP + '/sol.png')
        await pg.click('.orb-hommes .hommes'); await pg.wait_for_timeout(400)
        x = await pg.evaluate("(()=>{const L=hommesDe(moiT(),'sol');return [L.length,L.every(x=>document.body.innerText.includes(x.p.nom.split(' ')[0]+' '+x.v))]})()"); v(x[0] > 0 and x[1], 'au toucher : les joueurs et leur note %s' % x)
        if CAP: await pg.screenshot(path=CAP + '/detail.png')
        for k in await pg.evaluate("Object.keys(TACTIQUES)"):
            s = await pg.evaluate("k=>hommesHTML(k)", k); v(s and 'undefined' not in s and 'NaN' not in s, 'texte propre : ' + k)
        await pg.evaluate("S.choix.tactique='equilibre';rendre()"); await pg.wait_for_timeout(500); v('aucun joueur' in await pg.locator('.orb-hommes').inner_text(), 'Équilibré : aucun joueur en particulier')
        v(not err, 'aucune erreur de page %s' % err[:2]); await b.close()
    print('✗ %d' % len(ko) if ko else 'OK : les hommes du plan à l\'écran'); sys.exit(1 if ko else 0)
asyncio.run(main())
