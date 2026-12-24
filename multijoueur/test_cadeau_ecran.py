# 24/12 (Juju, Noël) : le cadeau du commissaire À L'ÉCRAN : il le dépose depuis l'onglet Commissaire ; un ami le trouve au courrier, le déballe, puis envoie un joueur en stage sans payer.
# python3 multijoueur/test_cadeau_ecran.py [dossier des captures]   (navigateur, faux serveur dans la page, de vrais clics, deux amis, à l'intersaison)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
ENTRER = """async(u)=>{window.__uid=u;Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,code:null,onglet:'ligue',mises:{},saisie:{},vue:null});S=null;message=null;confirmation=null;fiche=null;cadeauVu=null;ecran='multi';rendre()}"""
async def ouvrir_comme(pg, uid):
    await pg.evaluate(ENTRER, uid); await pg.wait_for_timeout(500)
    await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(700)
    if not await pg.evaluate("!!(S&&S.enLigue)") and await pg.locator('[data-l="onglet"][data-v="club"]').count():
        await pg.locator('[data-l="onglet"][data-v="club"]').first.click(); await pg.wait_for_timeout(500)
    for _ in range(3):
        b = await pg.query_selector('[data-l="accPasser"]')
        if b: await b.click(); await pg.wait_for_timeout(200)
async def cap(pg, nom):
    if CAP: await pg.screenshot(path=os.path.join(CAP, nom))
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, erreurs = await ouvrir_page(b, port, ligue=True)
        await entrer_ligue(pg, 2)
        await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
          await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
        # 1) le commissaire
        await pg.evaluate("sous.ligue='lg-commissaire';vue='ligue';rendre()"); await pg.wait_for_timeout(400)
        s = pg.locator('select[data-sel="hap:k"]')
        verifier(await s.count() == 1, 'à l\'intersaison, l\'onglet Commissaire propose ses envois')
        await s.select_option('cadeau'); await pg.wait_for_timeout(300)
        verifier('Pour tous les amis' in await pg.locator('.lg-createur').filter(has=pg.locator('select[data-sel="hap:k"]')).inner_text(), 'le choix « Un cadeau à déballer pour TOUS les amis » explique ce qu\'il fait')
        await pg.locator('#lg-hap-titre').fill('Un cadeau sous le sapin'); await pg.locator('#lg-hap-texte').fill('Le commissaire a pensé à vous. Joyeux Noël, patron !')
        await pg.locator('[data-l="happening"]').scroll_into_view_if_needed(); await cap(pg, 'cadeau_1_commissaire.png')
        await pg.locator('[data-l="happening"]').click(); await pg.wait_for_timeout(1200)
        verifier('Cadeaux déposés' in (await pg.evaluate("message?message.titre:''")), 'l\'envoi répond « Cadeaux déposés »')
        n = await pg.evaluate("(async()=>{const S=(await __db.etat(LG.L.id)).etat;return S.teams.filter(t=>t.humain).map(t=>((t.gest||{}).cadeaux||[]).filter(c=>!c.ouvert).length)})()")
        verifier(len(n) >= 2 and all(x == 1 for x in n), 'sur le serveur, chaque ami a son paquet %s' % n)
        # 2) un ami
        uid_b = await pg.evaluate("__B.clubs.find(c=>c.ligue_id===LG.L.id&&c.user_id&&c.user_id!=='u0').user_id")
        await ouvrir_comme(pg, uid_b)
        verifier(await pg.evaluate("courrierItems().some(x=>x.k.startsWith('cad:')&&x.zone==='decider')"), 'l\'ami a « Un cadeau » en tête de son courrier')
        or0 = await pg.evaluate("S.teams[0].or")
        await pg.locator('[data-act="boite"]').first.click(); await pg.wait_for_timeout(400)
        bt = pg.locator('[data-act="cadeauVoir"]')
        verifier(await bt.count() >= 1, 'le courrier montre le bouton « Voir le paquet »')
        await cap(pg, 'cadeau_2_courrier.png')
        await bt.first.click(); await pg.wait_for_timeout(400)
        verifier(await pg.locator('.cadeau:not(.ouvert) [data-act="cadeauOuvrir"]').count() == 1 and 'Joyeux Noël' in await pg.locator('.cadeau').inner_text(), 'la fenêtre montre le paquet fermé et le mot du commissaire')
        await cap(pg, 'cadeau_3_paquet.png')
        await pg.locator('[data-act="cadeauOuvrir"]').click(); await pg.wait_for_timeout(1300)
        verifier(await pg.locator('.cadeau.ouvert').count() == 1 and 'stage gratuit' in (await pg.locator('.cadeau').inner_text()).lower(), 'déballé : « Un bon pour un stage gratuit ! »')
        await cap(pg, 'cadeau_4_deballe.png')
        verifier(await pg.evaluate("bonStage(S,S.teams[0])") == 1, 'l\'ami a son bon')
        await pg.locator('.cadeau [data-v="equipe"]').click(); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("vue==='vestiaire'&&sous.vestiaire==='equipe'&&!document.querySelector('.cadeau')"), '« Choisir un joueur » mène à l\'effectif')
        # 3) le stage gratuit, caisse vide
        jid = await pg.evaluate("S.teams[0].joueurs.find(p=>!stageRefus(S,S.teams[0],p,'talent')).id")
        await pg.evaluate("""async()=>{const x=await __db.etat(LG.L.id);const S=x.etat;const T=S.teams.find(t=>t.humain&&(t.gest||{}).bonStage);T.or=0;await __db.sauverEtat(LG.L.id,S,x.rev);await __Jeu.publier(__db,LG.L.id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
        await pg.evaluate("id=>{fiche=id;rendre()}", jid); await pg.wait_for_timeout(400)
        st = pg.locator('details.stage')
        verifier('gratuit' in await st.locator('summary').inner_text(), 'sur la fiche, « Envoyer en stage » annonce le bon')
        await st.locator('summary').click(); await pg.wait_for_timeout(200)
        btn = st.locator('[data-act="stage-go"][data-v="talent"]')
        verifier('gratuit' in await btn.inner_text() and not await btn.is_disabled(), 'le stage de talent est marqué « gratuit » et cliquable, même caisse vide')
        await btn.scroll_into_view_if_needed(); await cap(pg, 'cadeau_5_stage.png'); await btn.click(); await pg.wait_for_timeout(300)
        verifier('utiliser mon bon' in (await pg.locator('[role="alertdialog"]').inner_text()).lower(), 'la confirmation propose « Utiliser mon bon »')
        await pg.locator('[role="alertdialog"] [data-act="oui"]').click(); await pg.wait_for_timeout(1400)
        e = await pg.evaluate("(async(id)=>{const S=(await __db.etat(LG.L.id)).etat;const T=S.teams.find(t=>t.joueurs.some(p=>p.id===id));const p=T.joueurs.find(p=>p.id===id);return [T.or,(T.gest||{}).bonStage||0,p.stageS===S.saison,p.conge||0]})", jid)
        verifier(e == [0, 0, True, 2], 'sur le serveur : rien payé, bon consommé, joueur en stage (%s)' % e)
        verifier(not await pg.evaluate("courrierItems().some(x=>x.k.startsWith('cad:')||x.k==='bon:stage')"), 'le courrier ne parle plus ni du paquet ni du bon')
        verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2])
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : le cadeau se dépose, se déballe et offre un stage.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
