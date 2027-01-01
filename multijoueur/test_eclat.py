# 01/01 (Juju) : le joueur qui a fait un 10/10 scintille DANS son portrait rond (effectif, terrain, entraînement), jamais à côté. python3 multijoueur/test_eclat.py
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, PREFS
from playwright.async_api import async_playwright
async def m():
    h, port = serveur(); ko = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844})
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{R=graine(4);S=nouvellePartie('X','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<4;i++)jouerJournee(S);const T=moiT(),A=G(S,T).album||(G(S,T).album={});T.joueurs.filter(x=>x.titulaire).slice(0,1).forEach(x=>A[x.id]=Object.assign(A[x.id]||{nom:x.nom},{top:{n:10}}));ecran='jeu';vue='vestiaire'}")
        for v in ('equipe', 'match', 'entr'):
            await pg.evaluate("v=>{sous.vestiaire=v;rendre()}", v); await pg.wait_for_timeout(500)
            r = await pg.evaluate("[...document.querySelectorAll('.eclat')].map(e=>{const a=e.getBoundingClientRect(),i=e.parentElement.getBoundingClientRect();return a.width>20&&a.width<60&&Math.abs(a.left-i.left)<5&&Math.abs(a.top-i.top)<5&&a.width<=i.width+1})")
            bon = len(r) >= 1 and all(r); print('  ✓' if bon else '  ✗', v, r)
            if not bon: ko.append(v)
        await b.close()
    print('ÉCHEC' if ko else 'Tout est bon : le reflet reste dans le portrait.'); sys.exit(1 if ko else 0)
asyncio.run(m())
