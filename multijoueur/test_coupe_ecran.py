# 27/12 (Juju) : LES JOURNÉES DE COUPE À L'ÉCRAN, en solo et en ligue (vue par un autre ami que u0) : match de coupe, journée blanche, calendrier, gazette ; un écran de 844 px.
# python3 multijoueur/test_coupe_ecran.py [dossier des captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stab_commun as C
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []; n_ok = 0
def verifier(c, quoi):
    global n_ok
    if c: n_ok += 1
    else: ko.append(quoi); print('  ÉCHEC :', quoi)
async def cap(pg, nom):
    if CAP: os.makedirs(CAP, exist_ok=True); await pg.screenshot(path=os.path.join(CAP, nom + '.png'))
H = "document.documentElement.scrollHeight"
SOLO = """(g)=>{R=graine(g);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;choisirTitulaires(S.teams[0]);partieId=nouvelId();
  let k=0;while(!jourCoupe(S)&&k++<20){jouerJournee(S);S.evt=null}R=Math.random;PROPRE();sauver();ecran='jeu';vue='vestiaire';sous.vestiaire='match';rendre()}"""
PROPRE = "(()=>{window.PROPRE=()=>{medNouv.length=0;suite.length=0;decouvertes.length=0;ceremonie=null;message=null;confirmation=null;deuil=null;(S.deuils||[]).forEach(d=>d.vu=true);if(S.notions)Object.keys(NOTIONS).forEach(k=>{S.notions[k]=S.notions[k]||'vu'});try{nvxToutOuvrir()}catch(e){}}})()"
async def onglet(pg): await pg.evaluate("PROPRE();vue='vestiaire';sous.vestiaire='match';rendre()"); await pg.wait_for_timeout(350)
async def blanche(pg, ou, bouton):
    await onglet(pg); t = await pg.locator('#app').inner_text(); T = t.lower()
    verifier('journée blanche' in T and 'ni match ni salaires' in T and await pg.locator('.jb-l').count() >= 1, ou + ' : « Journée blanche » et ce qu\'on peut faire')
    verifier(await pg.locator('.tr-terrain').count() == 0 and await pg.locator(bouton).count() >= 1, ou + ' : pas de terrain, un bouton pour continuer')
    verifier(await pg.evaluate(H) <= 844, ou + ' : un écran (%d)' % await pg.evaluate(H))
    # le pire cas : quatre affiches, un blessé, un suspendu (dans la copie de l'écran seulement)
    pire = await pg.evaluate("(()=>{const J=moiT().joueurs,s=[J[0].blesse,J[1].suspendu],n=S.coupe.tours.length,P=S.coupe.tableau[n];J[0].blesse=2;J[1].suspendu=1;const m=S.coupe.tableau[n];S.coupe.tableau[n]=S.coupe.tableau[0].slice().filter(x=>x!==0).concat(100,100,100).slice(0,8);rendre();const h=%s,ok=!!document.querySelector('.jb-c.deux');J[0].blesse=s[0];J[1].suspendu=s[1];S.coupe.tableau[n]=m;rendre();return[h,ok]})()" % H)
    verifier(pire[0] <= 844 and pire[1], ou + ' : un écran aussi avec quatre affiches, un blessé et un suspendu (%s)' % pire)
    await pg.locator('.jb-l').first.click(); await pg.wait_for_timeout(300); verifier(await pg.evaluate("vue==='vestiaire'&&sous.vestiaire==='entr'"), ou + ' : le premier choix mène à l\'entraînement'); await onglet(pg)
async def main():
    h, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await C.ouvrir_page(b, port); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(PROPRE)
        print('— solo'); await pg.evaluate(SOLO, 3); await onglet(pg)
        t = (await pg.locator('#app').inner_text()).lower(); verifier('quart de finale' in t and 'jouer le quart de finale' in t and await pg.locator('.tr-terrain').count() == 1, 'solo : le terrain du match de coupe')
        verifier(await pg.evaluate(H) <= 844, 'solo : match de coupe en un écran (%d)' % await pg.evaluate(H)); await cap(pg, 'coupe_01_match')
        await pg.evaluate("vue='ligue';sous.ligue='coupe';rendre()"); await pg.wait_for_timeout(250); await pg.locator('.bloc:has(.ue-cp) h2 [data-aide]').first.click(); await pg.wait_for_timeout(150); t = await pg.evaluate('document.body.innerText'); verifier('demi-finaliste 20 po' in t and 'vainqueur 120' in t and 'Faire tourner' not in t, 'solo : les gains sont dits, plus de « Faire tourner »'); await cap(pg, 'coupe_02_tableau')
        await pg.evaluate("sous.ligue='classement';ueFen={k:'calendrier'};rendre()"); verifier(await pg.locator('.jr-coupe').count() == 6, 'solo : trois journées de coupe dans mon calendrier, trois dans celui de tous (%d)' % await pg.locator('.jr-coupe').count())
        await pg.evaluate("document.querySelector('.calendrier').scrollIntoView()"); await cap(pg, 'coupe_03_calendrier'); await pg.evaluate("ueFen=null;rendre()")
        # on joue le quart, équipe sabordée : éliminés
        await onglet(pg); await pg.evaluate("S.teams[0].joueurs.forEach(p=>{p.f=p.v=p.t=15})"); j = await pg.evaluate("S.jour"); await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(2600); await pg.evaluate("PROPRE();rendre()"); await pg.wait_for_timeout(300)
        g = await pg.evaluate("(()=>{const g=S.gazettes[S.gazettes.length-1];return[!!g.coupeJ,g.jour,S.jour,g.coupe.mien.gagne,vue]})()"); verifier(g[0] and g[1] == j + .5 and g[2] == j and g[4] == 'gazette', 'solo : la gazette du quart, sans avancer le championnat : %s' % g)
        t = (await pg.locator('.gazette').inner_text()).lower(); verifier('coupe' in t and 'journée 3.5' not in t and 'undefined' not in t and 'nan' not in t, 'solo : la une parle de la coupe'); await cap(pg, 'coupe_04_gazette')
        n = await pg.evaluate("pagesGazette(S.gazettes[S.gazettes.length-1]).length")
        for i in range(n):
            await pg.evaluate("i=>{pageG=i;rendre()}", i); t = await pg.locator('.gazette').inner_text(); verifier('undefined' not in t and 'NaN' not in t and '.5' not in t.replace('0.5', ''), 'solo : page %d sans texte cassé' % (i + 1))
        await pg.evaluate("(()=>{let k=0;while(!jourCoupe(S)&&k++<20){jouerJournee(S);S.evt=null}S.teams[0].joueurs[2].blesse=2;S.teams[0].joueurs[1].forme=40})()"); verifier(await pg.evaluate("journeeBlanche(S,moiT())"), 'solo : éliminés, au repos en demi-finale')
        await blanche(pg, 'solo', '.barre-jouer [data-act="jouer"]'); await cap(pg, 'coupe_05_blanche'); o = await pg.evaluate("moiT().or"); await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(2600); await pg.evaluate("PROPRE();rendre()"); await pg.wait_for_timeout(300)
        g = await pg.evaluate("(()=>{const g=S.gazettes[S.gazettes.length-1];return[g.coupeJ&&!g.coupeJ.joue,g.comptes.length,g.solde,vue]})()"); verifier(g[0] and g[1] == 0 and g[2] == o and g[3] == 'gazette', 'solo : journée passée, aucun compte : %s (%s)' % (g, o)); await cap(pg, 'coupe_06_gazette_blanche')
        verifier(await pg.evaluate("(()=>{const x=JSON.parse(JSON.stringify(S));const y=migrer(x);return !!y&&y.coupe.jours===1&&y.coupe.tours.length===2})()"), 'solo : la partie se recharge')
        verifier(not err, 'solo : aucune erreur %s' % err[:2]); await pg.close()
        print('— ligue, vue par un autre ami (u2)'); pg, err = await C.ouvrir_page(b, port, ligue=True); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(PROPRE); await C.entrer_ligue(pg, 1, uid='u2')
        AV = "async()=>{const id=LG.L.id;window.__uid='u0';for(let i=0;i<4;i++){const v=__B.ligues[0].version;await __API_LIGUE.demande({action:'lancer',ligue:id});if(__B.ligues[0].version>v)break}window.__uid='u2';LG.touche=0;LG.signature='';await ligueRecharger(true)}"
        for _ in range(12):
            if await pg.evaluate("!!jourCoupe(S)"): break
            await pg.evaluate(AV); await pg.wait_for_timeout(250)
        await onglet(pg); t = (await pg.locator('#app').inner_text()).lower(); adv = await pg.evaluate("(()=>{const pm=prochainMatch(S);return pm&&pm.adv.court})()")
        E = await pg.evaluate("(()=>{const J=jourCoupe(LG.L.etat),a=J&&J.adv(2);return[J&&J.tour,J&&J.dans(2),a&&a.court]})()")
        verifier(E[1] and adv == E[2] and adv.lower() in t, 'ligue : mon adversaire de coupe est le bon (%s, %s)' % (adv, E)); verifier(await pg.evaluate(H) <= 884, 'ligue : match de coupe, hauteur %d' % await pg.evaluate(H)); await cap(pg, 'coupe_07_ligue_match')
        # éliminé : on saborde l'équipe au serveur
        await pg.evaluate("async()=>{const id=LG.L.id,x=await __db.etat(id),E=x.etat;E.teams[2].joueurs.forEach(p=>{p.f=p.v=p.t=12;p.cap={f:12,v:12,t:12,sp:20}});await __db.sauverEtat(id,E,x.rev)}")
        await pg.evaluate(AV); await pg.wait_for_timeout(400); g = await pg.evaluate("(()=>{const g=S.gazettes[S.gazettes.length-1];return[g.coupeJ&&g.coupeJ.tour,g.coupe.mien&&g.coupe.mien.gagne,S.gazettes.map(x=>x.jour)]})()"); verifier(g[0] and g[2] == sorted(g[2]), 'ligue : le numéro de coupe est rangé à sa place : %s' % g)
        for _ in range(12):
            if await pg.evaluate("journeeBlanche(S,moiT())"): break
            await pg.evaluate(AV); await pg.wait_for_timeout(250)
        await blanche(pg, 'ligue', '.barre-jouer, .lg-prochain'); await cap(pg, 'coupe_08_ligue_blanche')
        verifier(await pg.locator('text=Passer la journée blanche').count() == 0, 'ligue : le bouton du solo est remplacé par l\'heure et la validation')
        await pg.evaluate("vue='ligue';sous.ligue='lg-matchs';rendre()"); await pg.wait_for_timeout(500); t = await pg.locator('#app').inner_text(); verifier('undefined' not in t and '.5' not in t, 'ligue : « Les matchs » sans texte cassé'); await cap(pg, 'coupe_09_ligue_matchs')
        await pg.evaluate(AV); await pg.wait_for_timeout(400); await pg.evaluate("PROPRE();vue='gazette';numero=-1;pageG=0;rendre()"); await pg.wait_for_timeout(300); verifier(await pg.evaluate("(()=>{const g=S.gazettes[S.gazettes.length-1];return!!g.coupeJ&&!g.coupeJ.joue&&g.comptes.length===0})()"), 'ligue : la journée blanche a sa page'); await cap(pg, 'coupe_10_ligue_gazette_blanche')
        verifier(not err, 'ligue : aucune erreur %s' % err[:2]); await b.close()
    print('%d vérifications réussies, %d en échec' % (n_ok, len(ko))); [print(' -', k) for k in ko]; sys.exit(1 if ko else 0)
asyncio.run(main())
