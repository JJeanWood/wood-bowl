# 30/12 (Juju) : entre deux grands mercatos le marché commun est fermé ; ni le commissaire ni les amis ne doivent alors lire « clôturer le mercato ». python3 multijoueur/test_mercato_ferme.py [capture.png]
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
        lid = await pg.evaluate("__preparerLigue(2)")
        await pg.evaluate("id=>{localStorage.setItem('wb-accueil:'+id,'1');window.__uid='u0';Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null});S=null;ecran='multi';rendre()}", lid)
        await pg.wait_for_timeout(700); await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(900)
        await pg.locator('[data-l="onglet"][data-v="commissaire"]').first.click(); await pg.wait_for_timeout(900)
        # le même écran, marché ouvert puis fermé, en une étape puis en deux
        LIRE = "([lot,une])=>{const L=LG.L,E=L.etat;L.phase='saison';L.etape='mercato';E.phase='saison';E.jour=0;E.marche=lot?[{id:1}]:[];const r={mode:'valid',uneEtape:une,rythmeMin:0,marcheQuotidien:false};L.reglages=Object.assign({},L.reglages,r);E.reglages=Object.assign({},E.reglages,r);rendre();const b=document.querySelector('[data-l=lancer]');return {b:b?b.textContent:'',t:document.body.innerText,v:[...document.querySelectorAll('[data-l=valider]')].map(x=>x.textContent).join('|')}}"
        x = await pg.evaluate(LIRE, [False, True])
        if len(sys.argv) > 1: await pg.locator('[data-l="lancer"]').scroll_into_view_if_needed(); await pg.screenshot(path=sys.argv[1])
        verifier(x['b'] == 'Jouer la journée maintenant', 'marché fermé : le commissaire lit « %s »' % x['b'])
        verifier('mercato ouvert' not in x['t'], 'marché fermé : plus de « mercato ouvert »')
        x = await pg.evaluate(LIRE, [False, False]); verifier(x['b'] == 'Passer à la préparation du match', 'marché fermé, deux étapes : « %s »' % x['b'])
        x = await pg.evaluate(LIRE, [True, True]); verifier(x['b'] == 'Clôturer le mercato et jouer la journée' and 'mercato ouvert' in x['t'], 'marché ouvert : « %s »' % x['b'])
        # et côté ami (un autre que le commissaire), dans la barre du match
        await entrer_ligue(pg, 2, uid='u2'); await pg.wait_for_timeout(500)
        x = await pg.evaluate(LIRE, [False, True]); verifier(x['v'] == 'Mon équipe est prête', 'marché fermé : un ami lit « %s »' % x['v'])
        x = await pg.evaluate(LIRE, [True, True]); verifier(x['v'] == 'Mercato et équipe prêts', 'marché ouvert : un ami lit « %s »' % x['v'])
        # 30/12 : une légende dans les offres privées s'affiche avec sa note (elle affichait « NaN »)
        n = await pg.evaluate("(()=>{const G=LG.vue.club.gest,o=S.marche&&S.teams[0].joueurs[0];const L=Object.assign(JSON.parse(JSON.stringify(o)),{id:9999,nom:'Légende d’essai',leg:'L01',prixP:80,vu:{f:80,v:80,t:80,m:3}});delete L.f;delete L.v;delete L.t;delete L.cap;const M=LG.L.etat.teams.find(t=>t.id===2);G.marcheP=[L];LG.vue.club.gest=G;if(M){M.gest=M.gest||{};M.gest.marcheP=[L]}LG.mercOng='prive';vue='marche';rendre();return document.body.innerText})()")
        verifier('Légende d’essai' in n and 'NaN' not in n, 'une légende parmi les offres privées : pas de « NaN »')
        verifier(not err, 'aucune erreur %s' % err[:2]); await b.close()
    httpd.shutdown(); print('ÉCHEC : %d' % len(ko) if ko else 'Tout est bon.'); sys.exit(1 if ko else 0)
asyncio.run(main())
