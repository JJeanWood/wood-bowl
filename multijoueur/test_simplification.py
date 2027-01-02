# 25/12 (Juju : « le jeu est devenu trop compliqué ») : la simplification, vérifiée À L'ÉCRAN (navigateur, vrais clics), en solo et en ligue.
#   python3 multijoueur/test_simplification.py
# Solo : l'avant-match en trois gestes + « Réglages avancés » fermée, la pause en une ligne repliée, plus de carte d'évolution ni de réceptacles de pause,
#        « Le collectif » en un seul indicateur (détail au toucher), plus de « Connaît bien » sur la fiche, plus de maîtrise par stratégie au répertoire,
#        les trois portes de « Recruter ».
# Ligue : la pause, la prime et les consignes permanentes partent au serveur ; à l'intersaison, depuis « Recruter », vendre, échanger, offres privées
#         et vœux des espoirs se trouvent en deux touchers au plus.
import asyncio, sys, os
os.environ.setdefault('WB_ANCIENS_ECRANS', 'match')  # 25/12 : ce test est celui de l'écran du match EN ÉTAPES ; il le rallume (MATCH_TERRAIN=false). Le terrain a son test : test_terrain_ecran.py
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
async def solo(b, port):
    print('— solo')
    pg, erreurs = await ouvrir_page(b, port)
    await pg.evaluate("localStorage.setItem('wb-tout','1')")
    await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
    await pg.evaluate("""()=>{const T=S.teams[0],st=stratDe(T);st.xp.mur=st.xpPlan.mur=pctVersXp(90);st.xp.sol=pctVersXp(60);st.xpPlan.orchestre=pctVersXp(45);st.spe={mur:['murFer']};
      onzeDe(T).tit[0].pm={mur:60,sol:40};nvxToutOuvrir();mUI.etape=null;vue='vestiaire';sous.vestiaire='match';rendre()}""")
    await pg.wait_for_timeout(300)
    et = await pg.evaluate("[...document.querySelectorAll('.m-etape')].map(e=>[e.dataset.e,e.querySelector('.m-et-t').textContent,e.classList.contains('ouverte')])")
    verifier([x[0] for x in et] == ['compo', 'plan', 'cons', 'ordres'] and [x[1] for x in et] == ['Composition', 'Plan de jeu', 'Consigne', 'Réglages avancés'], 'quatre étapes dans l\'ordre : Composition, Plan de jeu, Consigne, Réglages avancés ' + str([x[1] for x in et]))
    verifier(not any(x[2] for x in et), 'toutes fermées à l\'arrivée (« Réglages avancés » fermée par défaut)')
    await pg.click('[data-act="etape"][data-v="cons"]'); await pg.wait_for_timeout(250)
    verifier(await pg.locator('.m-etape.ouverte .seg [data-act="consigne"]').count() == 3 and await pg.locator('.m-etape.ouverte .m-prime').count() == 0, 'Consigne : les trois consignes, et plus la prime')
    await pg.click('[data-act="etape"][data-v="ordres"]'); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.m-etape.ouverte [data-act="mOrd"]').count() >= 1 and await pg.locator('.m-etape.ouverte [data-act="primeMatch"]').count() == 2, 'Réglages avancés : les ordres (marquage…) et la prime de match')
    await pg.click('.m-etape.ouverte [data-act="primeMatch"][data-v="1"]'); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("S.choix.prime===true") and 'prime promise' in await pg.locator('.m-etape[data-e="ordres"] .m-et-res').inner_text(), 'promettre la prime depuis « Réglages avancés » fonctionne et se lit dans le résumé')
    await pg.click('[data-act="etape"][data-v="plan"]'); await pg.wait_for_timeout(400)
    verifier(await pg.locator('.spe-carte').count() == 0, 'Plan : plus de carte « Choisissez son évolution » (un style est pourtant prêt dans la sauvegarde)')
    verifier(await pg.locator('.slots-mt, .slot, .disque, .m-roue').count() == 0 and await pg.locator('.orbites .orb-n').count() == 6, 'le plan en orbites (maquette 40) : six médaillons, plus de roue, de disques ni de réceptacles')
    pz = await pg.evaluate("(()=>{const d=document.querySelector('.m-etape.ouverte details.m-pause');return d?[d.open,d.querySelectorAll('select[data-act=mt]').length]:null})()")
    verifier(pz == [False, 3], 'la ligne « À la pause » est dans l\'étape Plan, repliée, avec ses trois choix ' + str(pz))
    await pg.click('.orbites .orb-n[data-v="mur"]'); await pg.wait_for_timeout(500)
    tx = await pg.locator('.plan-orb').inner_text()
    verifier('Le collectif' in tx and 'exécutants' not in tx and 'maîtrise' not in tx.lower() and 'évolution' not in tx, 'sous le plan choisi : « Le collectif » seul (ni maîtrise en toutes lettres, ni exécutants, ni évolution) : ' + (await pg.locator('.orb-pied').inner_text()).replace('\n', ' '))
    verifier(await pg.locator('.orbites .k-centre[data-v="mur"] .dq-m').count() == 1, 'la jauge de maîtrise de la famille reste sous le plan du centre')
    await pg.click('.orb-pied .collectif'); await pg.wait_for_timeout(300)
    bulle = await pg.evaluate("(()=>{const e=[...document.querySelectorAll('.bulle,.aide-bulle,[role=tooltip]')].find(x=>x.getBoundingClientRect().height>0);return e?e.innerText:''})()")
    verifier('Maîtrise du plan' in bulle and 'Automatismes' in bulle, 'le détail du collectif s\'ouvre au toucher : ' + bulle[:90].replace('\n', ' '))
    await pg.evaluate("(()=>{document.body.click();fiche=onzeDe(S.teams[0]).tit[0].id;rendre()})()"); await pg.wait_for_timeout(300)
    verifier('Connaît bien' not in await pg.evaluate("document.body.innerText"), 'fiche du joueur : plus de « Connaît bien : … » (p.pm rempli dans la sauvegarde)')
    await pg.evaluate("fiche=null;vue='club';sous.club='plans';rendre()"); await pg.wait_for_timeout(300)
    rep = await pg.evaluate("(()=>{const h=[...document.querySelectorAll('section.bloc h2')].find(x=>/répertoire/i.test(x.textContent));const s=h&&h.closest('section');return s?[s.querySelectorAll('.rep-l').length,s.querySelectorAll('.rep-sous').length,s.innerText]:null})()")
    verifier(bool(rep) and rep[0] >= 2 and rep[1] == 0 and 'volution' not in rep[2] and 'stage tactique' not in rep[2].lower(), 'Mon répertoire : une ligne par famille, ni sous-ligne de variante, ni évolution, ni stage tactique')
    await pg.evaluate("courrierVu=true;rendre()"); await pg.wait_for_timeout(300)
    verifier('volution' not in await pg.locator('.courrier').inner_text(), 'courrier : aucune ligne d\'évolution')
    # les trois portes de « Recruter »
    await pg.evaluate("courrierVu=false;marcheOng='merc';vue='marche';rendre()"); await pg.wait_for_timeout(300)
    portes = await pg.evaluate("[...document.querySelectorAll('.portes [data-act=marcheOng]')].map(b=>b.textContent.trim())")
    verifier(portes == ['Le mercato', 'Le chineur', 'Les espoirs'], 'Recruter (solo) : trois portes ' + str(portes))
    verifier(await pg.locator('[data-act="venteListe"]').count() == 1, 'Le mercato : « Vendre un de mes joueurs » est là')
    await pg.click('[data-act="marcheOng"][data-v="chin"]'); await pg.wait_for_timeout(250)
    verifier('chineur' in (await pg.evaluate("document.body.innerText")).lower() and await pg.locator('[data-act="venteListe"]').count() == 0, 'Le chineur : sa mission (ou « Embauchez un chineur »)')
    await pg.click('[data-act="marcheOng"][data-v="esp"]'); await pg.wait_for_timeout(250)
    verifier('intersaison' in await pg.locator('.porte-esp').inner_text(), 'Les espoirs : hors intersaison, la porte dit quand la draft a lieu')
    verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2]); await pg.close()
INTER = """async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
  await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}"""
ORDRES = "__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu"
async def ligue(b, port):
    print('— ligue, en saison')
    pg, erreurs = await ouvrir_page(b, port, ligue=True)
    await pg.evaluate("localStorage.setItem('wb-tout','1')")
    await entrer_ligue(pg, 4)
    await pg.evaluate("(()=>{nvxToutOuvrir();mUI.etape=null;vue='vestiaire';sous.vestiaire='match';rendre()})()"); await pg.wait_for_timeout(300)
    et = await pg.evaluate("[...document.querySelectorAll('.m-etape')].map(e=>e.querySelector('.m-et-t').textContent)")
    verifier(et == ['Composition', 'Plan de jeu', 'Consigne', 'Réglages avancés'], 'les mêmes quatre étapes en ligue ' + str(et))
    await pg.click('[data-act="etape"][data-v="plan"]'); await pg.wait_for_timeout(400)
    await pg.click('.m-etape.ouverte details.m-pause>summary'); await pg.wait_for_timeout(200)
    await pg.select_option('details.m-pause select[data-act="mt"][data-v="mene"]', 'contre'); await pg.wait_for_timeout(900)
    o = await pg.evaluate(ORDRES)
    verifier((o.get('mt') or {}).get('mene') == 'contre', 'la pause réglée dans la ligne repliée part au serveur avec les ordres : ' + str(o.get('mt')))
    await pg.click('[data-act="etape"][data-v="ordres"]'); await pg.wait_for_timeout(400)
    verifier(await pg.locator('.m-etape.ouverte details.perm').count() == 1, 'Réglages avancés : « Mes consignes permanentes » y sont')
    if await pg.locator('.m-etape.ouverte [data-act="primeMatch"][data-v="1"]:not([disabled])').count():
        await pg.click('.m-etape.ouverte [data-act="primeMatch"][data-v="1"]'); await pg.wait_for_timeout(900)
        o = await pg.evaluate(ORDRES); verifier(o.get('prime') is True, 'la prime promise dans « Réglages avancés » part au serveur')
    else: verifier(await pg.locator('.m-etape.ouverte [data-act="primeMatch"]').count() == 2, 'Réglages avancés : la prime y est (caisse trop maigre pour la promettre ici)')
    print('— ligue, à l\'intersaison, depuis Effectif › Recruter')
    await pg.evaluate(INTER); await pg.wait_for_timeout(700)
    async def recruter():
        await pg.evaluate("(()=>{fiche=null;message=null;confirmation=null;venteListe=false;LG.mercOng=null;vue='vestiaire';sous.vestiaire='inter';rendre()})()"); await pg.wait_for_timeout(250)
        await pg.click('nav.onglets [data-o="effectif"]'); await pg.wait_for_timeout(300)
        if await pg.evaluate("vue") != 'marche': await pg.click('[data-act="vue"][data-v="marche"], [data-act="sous-vue"][data-v="marche"]'); await pg.wait_for_timeout(300)
    await recruter()
    portes = await pg.evaluate("[...document.querySelectorAll('.portes [data-l=mercOng]')].map(b=>b.textContent.trim().replace(/\\s*[0-9!]+$/,''))")
    verifier(portes == ['Le mercato', 'Le chineur', 'Les espoirs'], 'Recruter (ligue) : trois portes ' + str(portes))
    # vendre : 2 touchers
    await pg.click('[data-act="venteListe"]'); await pg.wait_for_timeout(300)
    n = await pg.locator('.vendre-l').count()
    verifier(n >= 1, 'vendre, 1er toucher : « Vendre un de mes joueurs » ouvre la liste de l\'effectif (%d joueurs)' % n)
    if n and not await pg.locator('.vendre-l:not(.non)').count(): print('   (cette ligue de test, tirée au hasard, n\'a aucun joueur vendable ce coup-ci : 2e toucher non essayé ; test_vente_ecran le couvre)')
    elif n:
        await pg.locator('.vendre-l:not(.non)').first.click(); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate("fiche!==null&&!!document.querySelector('details.vente-bloc[open]')") and await pg.locator('[data-act="venteGo"]').count() == 1, 'vendre, 2e toucher : la fiche du joueur s\'ouvre sur la vente (« Mettre en vente » à l\'écran)')
    # échanger : 1 toucher
    await recruter(); await pg.click('[data-l="mercOng"][data-v="ech"]'); await pg.wait_for_timeout(400)
    verifier(await pg.locator('[data-l="echDonne"]').count() >= 1 and await pg.locator('.portes [data-v="ench"][aria-selected="true"]').count() == 1, 'échanger, 1 toucher : « Échanges entre amis » (dans Le mercato) ouvre la proposition')
    # offres privées : 1 toucher
    await recruter(); await pg.click('.portes [data-l="mercOng"][data-v="prive"]'); await pg.wait_for_timeout(400)
    verifier('achat immédiat' in await pg.evaluate("document.body.innerText"), 'offres privées, 1 toucher : la porte « Le chineur »')
    # vœux des espoirs : 2 touchers
    await recruter(); await pg.click('.portes [data-l="mercOng"][data-v="esp"]'); await pg.wait_for_timeout(300)
    verifier('draft des espoirs est ouverte' in await pg.locator('.porte-esp').inner_text(), 'espoirs, 1er toucher : la porte dit que la draft est ouverte et notre rang')
    await pg.click('[data-act="espAller"]'); await pg.wait_for_timeout(600)
    vis = await pg.evaluate("(()=>{const d=document.querySelector('details[data-et=\"esp\"]');const b=d&&d.querySelector('[data-act=espVoeu]');if(!d||!b)return[false,0,0];const r=b.getBoundingClientRect();return[d.open,d.querySelectorAll('[data-act=espVoeu]').length,r.height]})()")
    verifier(vis[0] and vis[1] >= 3 and vis[2] > 0, 'espoirs, 2e toucher : la draft est ouverte à l\'écran avec ses espoirs ' + str(vis))
    if vis[1]:
        await pg.locator('[data-act="espVoeu"]').first.click(); await pg.wait_for_timeout(800)
        srv = await pg.evaluate("(async()=>{const x=await __db.etat(LG.L.id);return Object.values(x.etat.draftE.listes||{}).filter(L=>Array.isArray(L)&&L.length).length})()")
        verifier(srv >= 1, 'un vœu touché arrive au serveur')
        await recruter(); await pg.click('.portes [data-l="mercOng"][data-v="esp"]'); await pg.wait_for_timeout(300)
        verifier('1 vœu' in await pg.locator('.porte-esp').inner_text(), 'la porte « Les espoirs » relit la liste (donnée privée, par vueClub) : ' + (await pg.locator('.porte-esp').inner_text()).replace('\n', ' ')[:110])
    verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2]); await pg.close()
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await solo(b, port); await ligue(b, port)
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : la simplification tient à l\'écran, en solo et en ligue.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
