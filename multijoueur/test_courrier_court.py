# 01/01 (Juju) : le courrier est court : lu = disparu, pas de vieux virement, pas de « Et aussi ». python3 multijoueur/test_courrier_court.py
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, PREFS
from playwright.async_api import async_playwright
KO = []
def v(c, t):
    print(('  ✓ ' if c else '  ✗ ') + t)
    if not c: KO.append(t)
async def m():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844}); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS); await pg.wait_for_timeout(900)
        r = await pg.evaluate("""()=>{R=graine(4);S=nouvellePartie('X','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<5;i++)jouerJournee(S);ecran='jeu';vue='vestiaire';S.evt=null;S.vest=null;
          S.virements=[{po:100,s:0,j:9,finS:9,finJ:9,titre:'Vieux'},{po:50,s:S.saison,j:S.jour,finS:9,finJ:9,titre:'Neuf'}];S.bonStage=1;const K=()=>courrierItems().map(x=>x.k);
          const a=K(),z=courrierItems().some(x=>x.zone==='aussi');courrierVu=true;rendre();const mots=document.querySelector('.courrier').innerText.split(/\\s+/).length;fermerCourrier();const b=K();S.evt={titre:'Une lettre',texte:'Oui ou non ?',choix:[['a','Oui'],['b','Non']]};fermerCourrier();const c=K();return{a,b,c,z,mots}}""")
        v(not any('vir:0' in k for k in r['a']), 'le virement de la saison passée n\'est plus au courrier'); v(any(k.startswith('vir:') for k in r['a']) and 'bon:stage' in r['a'], 'un virement neuf et un bon de stage y sont')
        v(not r['z'], 'plus de « Et aussi »'); v(not any(k.startswith(('vir:', 'bon:', 'nv:', 'nvx:')) for k in r['b']), 'une fois lu, tout cela disparaît (%s)' % r['b'])
        v(any(k.startswith('evt:') for k in r['c']), 'une lettre qui attend une réponse, elle, reste'); v(r['mots'] < 130, 'moins de 130 mots (%d)' % r['mots']); v(not er, 'aucune erreur %s' % er[:1]); await b.close()
    print('ÉCHEC' if KO else 'Tout est bon : le courrier est court.'); sys.exit(1 if KO else 0)
asyncio.run(m())
