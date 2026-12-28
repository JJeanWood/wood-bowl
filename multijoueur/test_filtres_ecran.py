"""28/12 : les filtres du mercato (solo et ligue) : tous les choix proposés, plusieurs à la fois, familles croisées, tri, tout effacer ; la presse ne se montre plus. python3 multijoueur/test_filtres_ecran.py"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, ouvrir_page, entrer_ligue
from playwright.async_api import async_playwright
KO = []; N = [0]
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
async def jouer(pg, nom, lot):
    txt = await pg.locator('#app').inner_text(); v('Filtrer et trier' in txt, nom + ' : bouton des filtres')
    await pg.locator('[data-act="fm"][data-v="ouv"]').click(); await pg.wait_for_timeout(200)
    v(await pg.locator('.fm [data-v^="race:"]').count() == 7, nom + ' : les six peuples et les mastodontes')
    v(await pg.locator('.fm [data-v^="cadre:"]').count() == await pg.evaluate("CADRES.length+1"), nom + ' : tous les cadres')
    v(await pg.locator('.fm [data-v^="poste:"]').count() == await pg.evaluate("POSTE_IDS.length"), nom + ' : tous les postes')
    for F in (['race:humain'], ['race:humain', 'race:elfe'], ['race:humain', 'race:elfe', 'poste:Cogneur'], ['cadre:fer', 'cadre:argent', 'age:mur'], ['po:ok']):
        for f in F: await pg.locator('.fm-l [data-v="%s"]' % f).click(); await pg.wait_for_timeout(60)
        a = await pg.evaluate("([F,lot])=>{const L=eval(lot),G={};F.forEach(f=>{const[k,x]=f.split(':');(G[k]=G[k]||[]).push(x)});return L.filter(p=>(!G.race||G.race.includes(p.race))&&(!G.poste||G.poste.includes(p.poste))&&(!G.cadre||G.cadre.includes(p.leg?'leg':cadreDe(S,p,p.vu||null).tier.k))&&(!G.age||(p.age>22&&p.age<=28))&&(!G.po||(S.enLigue?p.plancher:prixMarche(S,p))<=moiT().or)).length}", [F, lot])
        t = await pg.locator('.fm-t > span').inner_text(); v(t.startswith('%d sur' % a), '%s : %s → %s (attendu %d)' % (nom, F, t, a))
        await pg.locator('.fm [data-v="vider"]').first.click(); await pg.wait_for_timeout(60)
    for t in ('note', 'prix', 'age', 'poste'): await pg.locator('.fm [data-v="tri:%s"]' % t).click(); await pg.wait_for_timeout(60)
    await pg.locator('[data-act="fm"][data-v="ouv"]').click()
async def main():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, e1 = await ouvrir_page(b, port)
        await pg.evaluate("()=>{R=graine(5);S=nouvellePartie('Essai','humain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<4;i++){choisirTitulaires(S.teams[0]);jouerJournee(S);S.evt=null}ecran='jeu';S.deuils=[];message=null;vue='marche';marcheOng='merc';rendre()}"); await pg.wait_for_timeout(300)
        await jouer(pg, 'solo', 'S.marche')
        await pg.evaluate("vue='vestiaire';sous.vestiaire='match';mUI.aff=true;rendre()"); await pg.wait_for_timeout(300); t = await pg.locator('#app').inner_text(); v('onférence de presse' not in t and 'annonce le' not in t and 'annonce l' not in t, 'solo : plus de conférence de presse')
        pg2, e2 = await ouvrir_page(b, port, ligue=True); await entrer_ligue(pg2, 2)
        await pg2.evaluate("(async()=>{const E=__db.etat?(await __db.etat(LG.L.id)):null,S1=E.etat;courant(S1);S1.reglages.marcheQuotidien=true;S1.marche=__Jeu.marcheCommun(S1);await __db.sauverEtat(LG.L.id,S1,E.rev);await __Jeu.publier(__db,LG.L.id,S1);LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg2.wait_for_timeout(700)
        await pg2.evaluate("message=null;vue='marche';LG.mercOng='ench';rendre()"); await pg2.wait_for_timeout(300)
        if await pg2.locator('[data-act="fm"]').count(): await jouer(pg2, 'ligue', 'LG.vue.marche')
        else: v(False, 'ligue : le marché ouvert montre les filtres')
        v(not e1 and not e2, 'aucune erreur %s %s' % (e1, e2)); await b.close()
    print('ÉCHEC : %d' % len(KO) if KO else 'Tout est bon : %d vérifications.' % N[0]); sys.exit(1 if KO else 0)
asyncio.run(main())
