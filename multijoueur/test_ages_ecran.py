# 29/12 : l'étape « L'équipe vieillit avec vous » de l'intersaison, en ligue, vue par un autre ami que le club n° 0. python3 multijoueur/test_ages_ecran.py [capture.png]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await ouvrir_page(b, port, ligue=True)
        rates = []; pg.on('response', lambda r: rates.append(r.url) if r.status >= 400 and '/img/' in r.url else None)
        await entrer_ligue(pg, 2, uid='u2')
        r = await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S0=x.etat;courant(S0);const T=S0.teams.find(T=>T.nom===S.teams[0].nom);const L=Object.keys(TETES_AGE).filter(k=>TETES_AGE[k].includes('m')&&ageNatif(k)==='j'),V=Object.keys(TETES_AGE).filter(k=>TETES_AGE[k].includes('v')&&ageNatif(k)!=='v');
          const a=T.joueurs.filter(vieillitDeTete);if(L[0]){a[0].tete=L[0];a[0].age=23}if(V[0]){a[1].tete=V[0];a[1].age=29}a.slice(2).forEach(p=>p.age=26);
          S0.fini=true;passerIntersaison(S0);S0.srv.phase='inter';S0.srv.etape=null;S0.srv.echeance=Date.now()+9e8;await __db.sauverEtat(id,S0,x.rev);await __Jeu.publier(__db,id,S0);LG.touche=0;LG.signature='';await ligueRecharger(true);return{n:[a[0].nom,a[1].nom],t:[a[0].tete,a[1].tete]}}""")
        verifier(r['t'][0].endswith('_m') and r['t'][1].endswith('_v'), 'le jeune de 24 ans et l\'ancien de 30 ans ont changé de portrait %s' % r['t'])
        await pg.evaluate("message=null;confirmation=null;rendre()"); await pg.wait_for_timeout(600)
        for _ in range(6):
            if await pg.evaluate("!!document.querySelector('.vv')"): break
            await pg.evaluate("(()=>{const e=[...document.querySelectorAll('button')].find(e=>/Étape suivante/.test(e.innerText));e&&e.click()})()"); await pg.wait_for_timeout(500)
        verifier('vieillit avec vous' in await pg.evaluate("document.body.innerText"), 'l\'étape est annoncée à l\'écran'); await pg.wait_for_timeout(500)
        n = await pg.evaluate("[...document.querySelectorAll('.vv-j')].map(e=>({t:e.innerText,ok:[...e.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)}))")
        verifier(len(n) == 2 and all(x['ok'] for x in n), 'deux joueurs, avant et après affichés %s' % n)
        w = await pg.evaluate("document.documentElement.scrollWidth-innerWidth"); verifier(w <= 0, 'rien ne dépasse en largeur')
        if CAP:
            await pg.evaluate("document.querySelector('.vv')&&document.querySelector('.vv').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(400); await pg.screenshot(path=CAP)
        await pg.evaluate("document.querySelector('.vv-j').click()"); await pg.wait_for_timeout(500)
        verifier(r['n'][0] in await pg.evaluate("document.body.innerText") or r['n'][1] in await pg.evaluate("document.body.innerText"), 'toucher un portrait ouvre la fiche')
        verifier(not rates, 'aucune image manquante %s' % rates[:3]); verifier(not err, 'aucune erreur %s' % err[:2]); await b.close()
    httpd.shutdown(); print('ÉCHEC : %d' % len(ko) if ko else 'Tout est bon : l\'équipe vieillit à l\'écran.'); sys.exit(1 if ko else 0)
asyncio.run(main())
