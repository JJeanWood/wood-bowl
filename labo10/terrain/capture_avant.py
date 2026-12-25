# Captures « avant » en ligue (anciens écrans, interrupteurs levés) : python3 labo10/terrain/capture_avant.py
import asyncio, os, sys
os.environ['WB_ANCIENS_ECRANS'] = 'match,entr'
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RAC, 'multijoueur'))
import stab_commun as C
from playwright.async_api import async_playwright
async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await C.ouvrir_page(b, port, ligue=True)
        await C.entrer_ligue(pg, 3)
        await pg.evaluate("(()=>{try{nvxToutOuvrir()}catch(e){}medNouv.length=0;vue='vestiaire';sous.vestiaire='match';rendre()})()"); await pg.wait_for_timeout(500)
        print('ligue, ancien écran du match :', await pg.evaluate("document.documentElement.scrollHeight"), 'px'); await pg.screenshot(path=os.path.join(ICI, 'avant_ligue_ancien_ecran.png'), full_page=True)
        await pg.evaluate("(()=>{sous.vestiaire='entr';rendre()})()"); await pg.wait_for_timeout(300)
        await pg.locator('[data-act="entrMode"][data-v="prog"]').click(); await pg.wait_for_timeout(400)
        print('ligue, ancien programme :', await pg.evaluate("document.documentElement.scrollHeight"), 'px'); await pg.screenshot(path=os.path.join(RAC, 'labo10', 'ateliers', 'avant_ligue_programme_en_lignes.png'), full_page=True)
        await b.close()
asyncio.run(main())
