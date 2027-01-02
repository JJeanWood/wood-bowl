# 23/12 (Juju : « un joueur ne trouve toujours pas comment vendre ») : en ligue, à l'intersaison, la vente se trouve
# (1) au marché, bouton « Vendre un de mes joueurs » → liste → fiche ouverte sur la vente ; (2) sur la fiche, bouton « Vendre ce joueur ».
# python3 multijoueur/test_vente_ecran.py [dossier des captures]   (navigateur, faux serveur dans la page)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
VISIBLE = "(sel)=>{const e=document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect();return r.height>0&&r.top>=0&&r.bottom<=innerHeight}"
async def ouvre(pg, o):  # 02/01 : la liste des ventes et le marché ne se montrent plus ensemble
    if await pg.evaluate("venteListe") != o: await pg.locator('.mk-t [data-act="venteListe"]').click(); await pg.wait_for_timeout(250)
async def marche(pg): await ouvre(pg, False); await pg.evaluate("document.querySelectorAll('.pg-x').forEach(e=>e.classList.remove('pg-x'))"); return await pg.locator('.ue-pl').inner_text()
async def vente(pg): await ouvre(pg, True); return await pg.locator('.vendre-m').inner_text()
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, erreurs = await ouvrir_page(b, port, ligue=True)
        await entrer_ligue(pg, 2)
        await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);while(S.teams[0].joueurs.length<10){const j=nouveauJoueur(S,'humain',10,{poste:'Coureur'});delete j.nouveau;S.teams[0].joueurs.push(j)}S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;S.encheres={tour:'inter-'+S.saison};S.marche=[Object.assign(nouveauJoueur(S,'nain',0,{poste:'Cogneur'}),{vuPar:{},plancher:10})];
          await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
        # 1) par le marché
        await pg.evaluate("vue='marche';rendre()"); await pg.wait_for_timeout(400)
        bt = pg.locator('[data-act="venteListe"]')
        verifier(await bt.count() == 1 and 'Vendre' in await bt.inner_text(), 'au marché de la ligue, un bouton « Vendre un de mes joueurs »')
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'vente_1_marche.png'))
        await bt.click(); await pg.wait_for_timeout(300)
        n = await pg.locator('.vendre-l').count(); nb = await pg.evaluate("S.teams[0].joueurs.length")
        verifier(n == nb and n > 0, 'il déplie tout l\'effectif (%d lignes pour %d joueurs)' % (n, nb))
        if CAP:
            await pg.evaluate("document.querySelector('.vendre-m').scrollIntoView({block:'start'})"); await pg.screenshot(path=os.path.join(CAP, 'vente_2_liste.png'))
        await pg.locator('.vendre-l:not(.non)').first.click(); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate("fiche!==null&&!!document.querySelector('details.vente-bloc[open]')"), 'toucher un joueur ouvre sa fiche, bloc de vente déplié')
        verifier(await pg.evaluate(VISIBLE, '[data-act="venteGo"]'), 'le bouton « Mettre en vente » est à l\'écran, sans défiler')
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'vente_3_fiche.png'))
        idv = await pg.evaluate("fiche")
        await pg.locator('[data-act="venteGo"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('[role="alertdialog"] [data-act="oui"]').click(); await pg.wait_for_timeout(900)
        srv = await pg.evaluate("(async(id)=>{const x=await __db.etat(LG.L.id);for(const T of x.etat.teams){const p=T.joueurs.find(p=>p.id===id);if(p)return p.enVente||null}return null})(%s)" % repr(idv).replace("'", '"'))
        verifier(bool(srv) and srv.get('prix', 0) > 0, 'après confirmation, le serveur a le joueur en vente (%s)' % srv)
        # 2) par la fiche d'un autre joueur
        await pg.evaluate("message=null;confirmation=null;fiche=null;venteOuv=null;vue='vestiaire';sous.vestiaire='equipe';rendre()"); await pg.wait_for_timeout(300)
        autre = await pg.evaluate("(id=>S.teams[0].joueurs.find(p=>p.id!==id).id)(%s)" % repr(idv).replace("'", '"'))
        await pg.evaluate("id=>{fiche=id;rendre()}", autre); await pg.wait_for_timeout(300)
        bv = pg.locator('[data-act="venteVoir"]')
        verifier(await bv.count() == 1 and 'Vendre ce joueur' in await bv.inner_text(), 'sur la fiche d\'un de ses joueurs, un bouton « Vendre ce joueur »')
        verifier(not await pg.evaluate("!!document.querySelector('details.vente-bloc[open]')"), 'le bloc de vente est replié tant qu\'on n\'a rien demandé')
        await bv.scroll_into_view_if_needed(); await bv.click(); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("!!document.querySelector('details.vente-bloc[open]')") and (await pg.evaluate(VISIBLE, '[data-act="venteGo"]') or await pg.evaluate(VISIBLE, '.vente-bloc .note')), 'le toucher déplie la vente et l\'amène à l\'écran (bouton « Mettre en vente », ou la raison du refus)')
        # 3) le marché montre ce qui est en vente ; la fiche d'un adversaire n'a pas de bouton
        await pg.evaluate("fiche=null;vue='marche';LG.touche=0;LG.signature='';ligueRecharger(false)"); await pg.wait_for_timeout(700)
        verifier('1 en vente' in await vente(pg) or '(1)' in await bt.inner_text(), 'le marché rappelle le joueur déjà en vente')
        # 4) 26/12 : le joueur en vente est renvoyé depuis sa fiche : il n'est plus en vente nulle part (ni chez lui, ni au marché, ni pour les autres)
        nomv = await pg.evaluate("(id=>S.teams[0].joueurs.find(p=>p.id===id).nom)(%s)" % repr(idv).replace("'", '"'))
        verifier(nomv in await marche(pg), 'avant : son annonce est au marché (%s)' % nomv)
        await pg.evaluate("id=>{fiche=id;rendre()}", idv); await pg.wait_for_timeout(300)
        await pg.locator('[data-act="renvoyer"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('[role="alertdialog"] [data-act="oui"]').click(); await pg.wait_for_timeout(1000)
        await pg.evaluate("message=null;confirmation=null;fiche=null;vue='marche';LG.touche=0;LG.signature='';ligueRecharger(false)"); await pg.wait_for_timeout(700)
        verifier('en vente' not in (await vente(pg)).lower().replace('mettre en vente', '') and nomv not in await marche(pg), 'renvoyé : plus en vente chez lui, plus d\'annonce au marché')
        reste = await pg.evaluate("(async(id)=>{const x=await __db.etat(LG.L.id);return[x.etat.marche.some(p=>p.id===id),x.etat.teams.some(T=>T.joueurs.some(p=>p.id===id))]})(%s)" % repr(idv).replace("'", '"'))
        verifier(reste == [False, False], 'le serveur non plus ne le garde pas (%s)' % reste)
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'vente_4_renvoye.png'))
        verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2])
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : la vente se trouve au marché et sur la fiche.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
