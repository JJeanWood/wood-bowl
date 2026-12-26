# 26/12 (Juju : « un ami se retrouve avec le Buste et le Bras gauche alors que c'est moi qui les ai ») : le classement final, à l'intersaison d'une ligue.
# Chaque ami est le club n° 0 sur son écran ; le classement figé gardait les numéros du serveur : pièces, ligne « moi », forme récente étaient sur le mauvais club.
# python3 multijoueur/test_classement_inter_ecran.py [capture.png]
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
        await entrer_ligue(pg, 2, uid='u2')
        r = await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S0=x.etat;courant(S0);S0.fini=true;passerIntersaison(S0);S0.srv.phase='inter';S0.srv.etape=null;S0.srv.echeance=Date.now()+9e8;
          const moi=S0.teams.find(T=>T.nom===S.teams[0].nom),autre=S0.teams.find(T=>T.humain&&T.id!==moi.id&&T.id===0)||S0.teams.find(T=>T.humain&&T.id!==moi.id);
          S0.reliques={n:3,prochaine:1,reveils:0,log:[],regle6:S0.saison,liste:[{k:'brasg',t:2,nom:autre.court,club:autre.id},{k:'buste',t:3,nom:autre.court,club:autre.id}]};
          await __db.sauverEtat(id,S0,x.rev);await __Jeu.publier(__db,id,S0);LG.touche=0;LG.signature='';await ligueRecharger(true);
          return{moi:moi.court,moiId:moi.id,autre:autre.court,autreId:autre.id,forme:Object.fromEntries(S0.teams.map(T=>[T.court,S0.hist.filter(h=>h.s===S0.saison&&(h.d===T.id||h.e===T.id)).slice(-4).map(h=>{const k=h.d===T.id?0:1;return h.sc[k]>h.sc[1-k]?'V':h.sc[k]<h.sc[1-k]?'D':'N'}).join('')]))}}""")
        print('  ', r['moi'], 'n°', r['moiId'], '·', r['autre'], 'n°', r['autreId'])
        verifier(r['moiId'] != 0, 'je ne suis pas le club n° 0 au serveur (sinon le test ne prouve rien)')
        await pg.evaluate("message=null;confirmation=null;vue='ligue';sous.ligue='classement';rendre()"); await pg.wait_for_timeout(500)
        L = await pg.evaluate("[...document.querySelectorAll('table.classement tbody tr')].map(t=>({t:t.querySelector('td:nth-child(2)').innerText,moi:t.classList.contains('moi'),p:(t.querySelector('.rel-past')||{title:''}).title,f:[...t.querySelectorAll('.forme i')].map(e=>e.className.slice(2).toUpperCase()).join('')}))")
        lig = lambda n: next(x for x in L if n in x['t'])
        verifier('Buste' in lig(r['autre'])['p'] and 'Bras gauche' in lig(r['autre'])['p'], 'les deux pièces sont sur la ligne de leur vrai détenteur')
        verifier(sum(1 for x in L if x['p']) == 1, 'et sur aucune autre ligne')
        verifier(lig(r['moi'])['moi'] and sum(1 for x in L if x['moi']) == 1, 'ma ligne (et elle seule) est mise en avant')
        fo = {n: ''.join(c for c in lig(n)['f'] if c in 'VDN') for n in (r['moi'], r['autre'])}
        verifier(all(fo[n] == r['forme'][n] for n in fo), 'la forme récente est celle du bon club %s / %s' % (fo, {n: r['forme'][n] for n in fo}))
        if CAP: await pg.screenshot(path=CAP)
        verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await b.close()
    httpd.shutdown(); print('ÉCHEC : %d' % len(ko) if ko else 'Tout est bon : le classement final est juste pour chaque ami.'); sys.exit(1 if ko else 0)
asyncio.run(main())
