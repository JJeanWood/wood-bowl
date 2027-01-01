# 01/01/2027 : la première saison d'un débutant, journée par journée (captures). python3 labo10/debutant_0101.py <dossier>
import asyncio, sys, os
sys.path.insert(0, 'multijoueur')
from stab_commun import serveur
from playwright.async_api import async_playwright
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
async def main():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844}); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-tuto','fini');R=graine(11);S=nouvellePartie('Les Novices','humain');courant(S);delete S.intro;S.guide=null;S.decouverte=true;ecran='jeu';vue='vestiaire';sous.vestiaire='match';choisirTitulaires(S.teams[0]);jouerJournee(S);S.decAnn=1;rendre()}")
        for j in range(1, 11):
            await pg.evaluate("()=>{message=null;vue='vestiaire';sous.vestiaire='match';S.evt=null;rendre();window.scrollTo(0,0)}"); await pg.wait_for_timeout(450)
            await pg.screenshot(path='%s/j%02d.png' % (O, j + 1)); t = await pg.evaluate("[...document.querySelectorAll('.notion-l,.cr-ligne,.tr-avant,.lecon')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,160))"); n = await pg.evaluate("document.querySelector('#app,main,body').innerText.split(/\\s+/).length"); print('J%d : %d mots |' % (j + 1, n), t)
            await pg.evaluate("()=>{document.querySelectorAll('.notion-l').forEach(d=>d.open=true);const k=notionAPresenter&&notionAPresenter();if(k)marquerNotionVue(k);S.decAnn=decouv()===9?4:decouv();jouerJournee(S);if(S.evt)S.evt=null}")
        print(er[:3]); await b.close()
asyncio.run(main())
