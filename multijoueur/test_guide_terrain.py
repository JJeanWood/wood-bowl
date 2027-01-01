# 25/12 (Juju : « le premier match guidé doit être fait avec les nouveaux écrans ») : le premier match guidé SUR LE TERRAIN et la visite guidée sur le terrain
# et les ateliers, avec de vrais clics. Un club neuf : la bienvenue, les quatre gestes (qui joue, le plan et sa fenêtre, la consigne, « Jouer »), la gazette,
# puis le deuxième match sans guide. « Passer », gestes faits en avance, vieille sauvegarde en cours de guide. Rien ne reste bloqué après.
# python3 multijoueur/test_guide_terrain.py [dossier des captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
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
# le cadre doré par rapport au rectangle qui entoure ses cibles : [écart haut, écart gauche, écart droite, cadre visible dans l'écran, cibles]
CADRE = """(()=>{const g=guideActif();if(!g)return null;let R=null,n=0;document.querySelectorAll(g.cible).forEach(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;n++;R=R?{l:Math.min(R.l,r.left),t:Math.min(R.t,r.top),r:Math.max(R.r,r.right),b:Math.max(R.b,r.bottom)}:{l:r.left,t:r.top,r:r.right,b:r.bottom}});
  const h=document.querySelector('.guide1-halo');if(!R||!h||h.style.display==='none')return[null,null,null,false,n];const b=h.getBoundingClientRect();
  return[Math.round(b.top+5-R.t),Math.round(b.left+5-R.l),Math.round(b.right-5-R.r),b.top>=-6&&b.bottom<=innerHeight+6,n]})()"""
BULLE = "(()=>{const b=document.querySelector('.guide1');return b?b.querySelector('p').innerText:null})()"
INTERDITS = ['couleur', 'tête de mort', 'têtes de mort', 'viser', 'marquer', 'stratège', 'leur plan', 'flèche']
async def cadre_ok(pg, nom, n_min=1):
    r = await pg.evaluate(CADRE)
    verifier(r and r[0] is not None and abs(r[0]) <= 3 and abs(r[1]) <= 3 and abs(r[2]) <= 3 and r[3] and r[4] >= n_min, nom + ' : le cadre doré entoure sa cible, dans l\'écran ' + str(r))
async def texte_ok(pg, nom, debut, vus):
    t = await pg.evaluate(BULLE); vus.append(t or '')
    verifier(t and debut in t, nom + ' : la bulle dit « %s… » (%s)' % (debut, (t or '')[:60]))
    verifier(t and t.strip()[-1] in '.!' and not any(x in t.lower() for x in INTERDITS), nom + ' : phrases complètes, rien sur les couleurs, les têtes de mort, viser, marquer ni le plan d\'en face')
    b = await pg.locator('.guide1').bounding_box()
    verifier(b and b['y'] >= 0 and b['y'] + b['height'] <= 844 and b['x'] >= 0 and b['x'] + b['width'] <= 390, nom + ' : la bulle est entière dans l\'écran')
async def fonder(pg, bienvenue=True):
    await pg.evaluate("()=>{S=null;ecran='nouvelle';rendre()}"); await pg.wait_for_timeout(300)
    await pg.locator('[data-act="creer"]').first.click(); await pg.wait_for_timeout(600)
    if bienvenue:
        for _ in range(12):
            if not await pg.locator('.intro-scene').count(): break
            await pg.locator('.intro-suite').click(); await pg.wait_for_timeout(180)
    else:
        await pg.locator('.intro-scene [data-v="fin"]').click()
    await pg.wait_for_timeout(500)
async def finir_match(pg):
    # du coup d'envoi à la gazette : le direct, le bilan, les fenêtres de fin de match, avec leurs propres boutons
    for _ in range(14):
        if await pg.evaluate("vue==='gazette'&&!direct&&!ceremonie&&!(suite&&suite.length)&&!decouvertes.length&&!message&&!(typeof medNouv!=='undefined'&&medNouv.length)"): break
        for sel in ('[data-act="finDirect"]', '.voile .actions .gros', '.voile .actions button', '[data-act="fermer-msg"]', '.fermer-x'):
            L = pg.locator(sel)
            if await L.count() and await L.first.is_visible():
                await L.first.click(); break
        await pg.wait_for_timeout(450)
    await pg.wait_for_timeout(400)

async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True); err = []
        pg.on('pageerror', lambda e: err.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate("localStorage.setItem('wb-install-vu','1')"); await pg.wait_for_timeout(1000)
        print('— un club neuf : la bienvenue, puis le premier match guidé sur le terrain')
        vus = []
        await fonder(pg)
        r = await pg.evaluate("[S.intro==null,S.guide&&S.guide.e,S.guide&&S.guide.v,vue,sous.vestiaire,document.querySelectorAll('.tr-terrain').length,document.querySelectorAll('.m-etapes').length,terrainActif()]")
        verifier(r == [True, 0, 2, 'vestiaire', 'match', 1, 0, True], 'après la bienvenue : le terrain (pas l\'ancien écran), guide au premier geste ' + str(r))
        # geste 1 : qui joue
        await texte_ok(pg, 'geste 1', 'Geste 1 sur 4 : votre équipe.', vus); await cadre_ok(pg, 'geste 1', n_min=7); await cap(pg, 'geste_1_equipe')
        r = await pg.evaluate("(()=>{const h=document.querySelector('.guide1-halo').getBoundingClientRect(),T=[...document.querySelectorAll('.tr-moi, .tr-banc .tr-b')].map(e=>e.getBoundingClientRect());return[T.length,T.every(t=>t.left>=h.left-2&&t.right<=h.right+2&&t.top>=h.top-2&&t.bottom<=h.bottom+2),document.querySelectorAll('.tr-adv').length&&[...document.querySelectorAll('.tr-adv')].every(e=>e.getBoundingClientRect().bottom<=h.top+4)]})()")
        verifier(r[0] >= 6 and r[1] and r[2], 'geste 1 : le cadre contient les six titulaires et le banc, pas les adversaires ' + str(r))
        # rien n'est bloqué pendant le guide : une autre fenêtre s'ouvre, le guide se tait, puis revient au même geste
        await pg.locator('.tr-compo').click(); await pg.wait_for_timeout(350)
        verifier(await pg.locator('.tr-fen-compo').count() == 1 and await pg.locator('.guide1').count() == 0, 'pendant le guide, « Toute la compo » s\'ouvre et le guide se tait')
        await pg.locator('.tr-fen-compo .fermer-x').click(); await pg.wait_for_timeout(350)
        verifier(await pg.evaluate("S.guide.e") == 0 and await pg.locator('.guide1').count() == 1, 'la fenêtre refermée, le guide reprend au même geste')
        # un remplaçant touché : il est pris (comme d'habitude), le guide n'avance pas ; on le repose
        if await pg.locator('.tr-banc .tr-b[data-act="trJ"]').count():
            await pg.locator('.tr-banc .tr-b[data-act="trJ"]').first.click(); await pg.wait_for_timeout(250)
            verifier(await pg.evaluate("S.guide.e") == 0 and await pg.evaluate("!!mcSel"), 'geste 1 : toucher un remplaçant le prend, sans faire avancer le guide')
            await pg.locator('.tr-banc .tr-b[data-act="trJ"]').first.click(); await pg.wait_for_timeout(250)
        await pg.evaluate("mcSel=null;fiche=null;rendre()"); await pg.wait_for_timeout(200)
        await pg.locator('.tr-moi').first.click(); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("fiche!==null") and await pg.locator('.guide1').count() == 0, 'geste 1 : toucher un titulaire ouvre sa carte (le guide se tait pendant qu\'on la lit)')
        await pg.evaluate("document.querySelector('.voile .fermer-x').click()"); await pg.wait_for_timeout(400)
        # geste 2 : le plan (le médaillon, puis la fenêtre des orbites)
        verifier(await pg.evaluate("S.guide.e") == 1 and await pg.evaluate("fiche===null"), 'la carte refermée : geste 2')
        await texte_ok(pg, 'geste 2', 'Geste 2 sur 4 : le plan de jeu.', vus); await cadre_ok(pg, 'geste 2'); await cap(pg, 'geste_2_medaillon')
        verifier(await pg.evaluate("(guideActif()||{}).cible") == '.tr-plan', 'geste 2 : le cadre est sur le médaillon du plan')
        await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(500)
        verifier(await pg.locator('.tr-fen-plan .orbites').count() == 1 and await pg.locator('.guide1').count() == 1, 'geste 2 : le médaillon ouvre la fenêtre du plan, le guide continue dedans')
        await texte_ok(pg, 'geste 2, fenêtre', 'Votre plan est au centre.', vus); await cadre_ok(pg, 'geste 2, fenêtre', n_min=2); await cap(pg, 'geste_2_fenetre_du_plan')
        t = await pg.evaluate(BULLE); verifier('ses forces et ses faiblesses' in t, 'geste 2 : « un plan a ses forces et ses faiblesses »')
        r = await pg.evaluate("(()=>{const g=document.querySelector('.guide1').getBoundingClientRect(),x=document.querySelector('.tr-fen-plan .fermer-x').getBoundingClientRect(),p=document.querySelector('.tr-fen-plan .orb-phrase').getBoundingClientRect(),e=document.elementFromPoint(x.left+x.width/2,x.top+x.height/2);return[g.bottom<=x.top+2,!!e.closest('.fermer-x'),g.bottom<=p.top]})()")
        verifier(r == [True, True, True], 'geste 2 : la bulle ne cache ni la croix ni la phrase du bas ' + str(r))
        p0 = await pg.evaluate("S.choix.tactique||'equilibre'")
        await pg.locator('.tr-fen-plan .orb-n:not(.k-centre)').first.click(); await pg.wait_for_timeout(700)
        r = await pg.evaluate("[S.choix.tactique,S.guide.e,document.querySelectorAll('.tr-fen-plan').length,document.querySelectorAll('.guide1').length]")
        verifier(r[0] != p0 and r[1:] == [1, 1, 1], 'geste 2 : toucher un autre plan le choisit, la fenêtre et le guide restent ' + str(r))
        await cadre_ok(pg, 'geste 2, après un changement de plan', n_min=2)
        await pg.locator('.tr-fen-plan .fermer-x').click(); await pg.wait_for_timeout(450)
        # geste 3 : la consigne
        verifier(await pg.evaluate("S.guide.e") == 2 and await pg.locator('.tr-fen-plan').count() == 0, 'la fenêtre refermée par la croix : geste 3')
        await texte_ok(pg, 'geste 3', 'Geste 3 sur 4 : la consigne.', vus); await cadre_ok(pg, 'geste 3'); await cap(pg, 'geste_3_consigne')
        await pg.locator('.tr-cons [data-v="prudent"]').click(); await pg.wait_for_timeout(450)
        verifier(await pg.evaluate("[S.choix.consigne,S.guide.e]") == ['prudent', 3], 'geste 3 : toucher une consigne la choisit et fait avancer')
        # geste 4 : jouer
        await texte_ok(pg, 'geste 4', 'Geste 4 sur 4 : le coup d\'envoi.', vus); await cadre_ok(pg, 'geste 4'); await cap(pg, 'geste_4_jouer')
        verifier('.barre-jouer' in await pg.evaluate("(guideActif()||{}).cible"), 'geste 4 : le cadre est sur « Jouer »')
        await pg.set_viewport_size({'width': 360, 'height': 700}); await pg.wait_for_timeout(450); await cadre_ok(pg, 'geste 4, écran plus petit')
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(450); await cadre_ok(pg, 'geste 4, écran revenu')
        await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(900)
        await finir_match(pg)
        r = await pg.evaluate("[S.jour,vue,S.guide&&S.guide.e,document.querySelectorAll('.guide1').length]")
        verifier(r == [1, 'gazette', 4, 1], '« Jouer » joue le match, puis la gazette avec le dernier mot du guide ' + str(r))
        t = await pg.evaluate(BULLE); vus.append(t or ''); verifier(t and 'Pourquoi' in t and t.strip()[-1] == '.', 'gazette : la bulle présente la page « Pourquoi ? »'); await cap(pg, 'geste_5_gazette')
        await pg.locator('.guide1 [data-act="guideFin"]').click(); await pg.wait_for_timeout(350)
        verifier(await pg.evaluate("!S.guide") and await pg.locator('.guide1, .guide1-halo').count() == 0, '« Compris » : le guide est fini')
        print('  les bulles :'); [print('   ·', x) for x in vus]
        # le deuxième match : sans guide, tout se manie
        await pg.evaluate("()=>{S.lec={ok:LECONS.map(l=>l.k),j:''};sauver();rendre()}")  # 01/01 : les leçons ont leur propre test (test_lecons.py)
        await pg.evaluate("vue='vestiaire';sous.vestiaire='match';window.scrollTo(0,0);rendre()"); await pg.wait_for_timeout(500)
        verifier(await pg.locator('.tr-terrain').count() == 1 and await pg.locator('.guide1, .guide1-halo, .tuto-voile, .intro-voile').count() == 0, 'deuxième match : le terrain, sans guide ni voile')
        await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(350); ok1 = await pg.locator('.tr-fen-plan .orbites').count() == 1
        await pg.locator('.tr-fen-plan .fermer-x').click(); await pg.wait_for_timeout(300)
        await pg.locator('.tr-cons [data-v="brutal"]').click(); await pg.wait_for_timeout(300); ok2 = await pg.evaluate("S.choix.consigne") == 'brutal'
        ok3 = await pg.locator('.tr-regl').count() == 0  # 28/12 : les trois premiers matchs d'un débutant se jouent sans « Réglages »
        await pg.locator('.tr-adv').first.click(); await pg.wait_for_timeout(350); ok4 = await pg.locator('.tr-fa').count() == 1; await pg.locator('.tr-fa .fermer-x').click(); await pg.wait_for_timeout(300)
        verifier(ok1 and ok2 and ok3 and ok4, 'deuxième match : le plan, la consigne, les réglages et la fiche d\'un adversaire répondent %s' % [ok1, ok2, ok3, ok4]); await cap(pg, 'deuxieme_match_sans_guide')
        await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(900); await finir_match(pg)
        verifier(await pg.evaluate("S.jour") == 2 and await pg.locator('.guide1').count() == 0, 'deuxième match : « Jouer » le joue, aucun guide')

        print('— « Passer », et les gestes faits en avance')
        await fonder(pg, bienvenue=False)
        verifier(await pg.evaluate("S.guide&&S.guide.e") == 0 and await pg.locator('.guide1').count() == 1, '« Passer la présentation » mène droit au premier geste')
        await pg.locator('.tr-moi').first.click(); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('.voile .fermer-x').click()"); await pg.wait_for_timeout(300)
        await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(450)
        await pg.mouse.click(5, 60); await pg.wait_for_timeout(450)   # fermer la fenêtre du plan par le voile, sans rien choisir
        verifier(await pg.evaluate("S.guide.e") == 2 and await pg.locator('.tr-fen-plan').count() == 0, 'la fenêtre du plan fermée par le voile, sans changer de plan : geste 3')
        await pg.locator('.guide1 [data-act="guideFin"]').click(); await pg.wait_for_timeout(350)
        verifier(await pg.evaluate("!S.guide") and await pg.locator('.guide1, .guide1-halo').count() == 0, '« Passer » enlève le guide')
        await pg.locator('.tr-cons [data-v="brutal"]').click(); await pg.wait_for_timeout(250); await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(350)
        verifier(await pg.evaluate("S.choix.consigne") == 'brutal' and await pg.locator('.tr-fen-plan').count() == 1 and await pg.locator('.guide1').count() == 0, 'après « Passer », tout s\'utilise normalement')
        await pg.locator('.tr-fen-plan .fermer-x').click(); await pg.wait_for_timeout(250)
        await fonder(pg, bienvenue=False)
        await pg.locator('.tr-cons [data-v="normal"]').click(); await pg.wait_for_timeout(400)   # la consigne touchée dès le geste 1
        verifier(await pg.evaluate("S.guide.e") == 3, 'la consigne touchée en avance : le guide passe à « Jouer »'); await cadre_ok(pg, 'consigne en avance')
        await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(900); await finir_match(pg)
        verifier(await pg.evaluate("S.guide&&S.guide.e") == 4, '« Jouer » touché : le guide attend dans la gazette')
        # une sauvegarde prise au milieu de l'ancien guide (trois gestes) reprend au même endroit
        r = await pg.evaluate("""(()=>{const o=[];[[0,1],[1,2],[2,3],[3,4]].forEach(([av,ap])=>{S.guide={e:av};guideAJour();o.push(S.guide.e===ap&&S.guide.v===2)});delete S.guide;rendre();return o})()""")
        verifier(all(r), 'une sauvegarde au milieu de l\'ancien guide reprend au même geste ' + str(r))
        # partie rechargée au milieu du guide : il reprend
        await fonder(pg, bienvenue=False)
        await pg.locator('.tr-moi').first.click(); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('.voile .fermer-x').click()"); await pg.wait_for_timeout(300)
        await pg.evaluate("sauver()"); await pg.reload(); await pg.wait_for_timeout(1200)
        if await pg.evaluate("!S"):
            L = pg.locator('[data-act="ouvrir"]')
            if await L.count(): await L.first.click(); await pg.wait_for_timeout(700)
        r = await pg.evaluate("S?[S.guide&&S.guide.e,document.querySelectorAll('.guide1').length,document.querySelectorAll('.tr-terrain').length]:null")
        verifier(r == [1, 1, 1], 'une partie rechargée au milieu du guide reprend au geste 2, sur le terrain ' + str(r))
        if r: await cadre_ok(pg, 'après rechargement')
        await pg.evaluate("if(S){delete S.guide;rendre()}")

        print('— la visite guidée, d\'un bout à l\'autre, sur les nouveaux écrans')
        await pg.evaluate("()=>{R=graine(7);S=nouvellePartie('Visite','humain');courant(S);delete S.intro;delete S.guide;S.decouverte=false;choisirTitulaires(S.teams[0]);ecran='jeu';vue='vestiaire';sous.vestiaire='match';rendre()}"); await pg.wait_for_timeout(400)
        await pg.locator('.entete [data-act="guide"], [data-act="guide"]').first.click(); await pg.wait_for_timeout(350)
        await pg.locator('[data-act="tuto"][data-v="go"]').click(); await pg.wait_for_timeout(500)
        n = await pg.evaluate("tutoListe().length"); attendu = {"L'affiche de la semaine": '.tr-tete', 'Ma boule de cristal': '.tr-ch', "Ce qu'on crie au vestiaire": '.tr-cons .seg', 'Le plan de jeu': '.tr-fen-plan .orbites', 'Les bottes secrètes': '.tr-fen-plan .orbites', 'Les réglages, et le vieux': '.tr-regl', 'Les ateliers': '.ateliers, .e-liste'}; vu = {}
        for i in range(n):
            r = await pg.evaluate("""(()=>{const t=tutoListe()[tuto],e=t.cible&&document.querySelector(t.cible),h=document.querySelector('.tuto-halo'),bx=document.querySelector('.tuto-bulle').getBoundingClientRect();let ec=null;
              if(e&&h.style.display!=='none'){const a=e.getBoundingClientRect(),b=h.getBoundingClientRect();ec=[Math.round(b.top+6-a.top),Math.round(b.left+6-a.left),a.top>=-1&&a.top<innerHeight-40]}
              return[t.titre,t.cible,!!e,ec,document.querySelectorAll('.tr-terrain').length,document.querySelectorAll('.m-etapes, .m-roue').length,document.querySelectorAll('.ateliers').length,mUI.etape,bx.top>=0&&bx.bottom<=innerHeight,document.querySelector('.tuto-texte').innerText]})()""")
            titre = r[0]; vu[titre] = r
            if r[1]:
                verifier(r[2] and r[3] and abs(r[3][0]) <= 3 and abs(r[3][1]) <= 3 and r[3][2], 'visite, « %s » : la cible (%s) est à l\'écran et le cadre est dessus %s' % (titre, r[1], r[3]))
            verifier(r[8], 'visite, « %s » : la bulle est entière dans l\'écran' % titre)
            if titre in attendu:
                verifier(r[1] == attendu[titre], 'visite, « %s » : montre %s (%s)' % (titre, attendu[titre], r[1])); await cap(pg, 'visite_%02d_%s' % (i + 1, ''.join(c if c.isalnum() else '_' for c in titre.lower())[:28]))
            if r[4] == 0 and await pg.evaluate("vue==='vestiaire'&&sous.vestiaire==='match'"): verifier(False, 'visite, « %s » : l\'onglet Match ne montre pas le terrain' % titre)
            verifier(r[5] == 0, 'visite, « %s » : jamais l\'ancien écran du match' % titre)
            await pg.locator('.tuto-btns [data-v="suiv"]').click(); await pg.wait_for_timeout(450)
        verifier(set(attendu) <= set(vu), 'visite : toutes les étapes refaites sont passées %s' % sorted(set(attendu) - set(vu)))
        verifier(vu.get('Le plan de jeu', [0] * 8)[7] == 'plan' and vu.get('Les ateliers', [0] * 8)[6] == 1, 'visite : l\'étape du plan ouvre la fenêtre des orbites, celle de l\'entraînement montre les ateliers')
        txt = ' '.join(v[9] for v in vu.values())
        verifier(not any(x in txt for x in ['« Conseillé »', 'Ordres aux joueurs', 'Prêt pour le match', 'font taire la fanfare ou les bruitages', 'touchez un groupe']), 'visite : plus de mots des anciens écrans')
        r = await pg.evaluate("[tuto,mUI.etape,document.querySelectorAll('.tuto-voile,.tuto-halo,.tuto-bulle,.tr-voile').length,vue,sous.vestiaire,document.querySelectorAll('.tr-terrain').length]")
        verifier(r == [-1, None, 0, 'vestiaire', 'match', 1], 'visite finie : plus de voile, aucune fenêtre restée ouverte, le terrain ' + str(r))
        await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(350); a1 = await pg.locator('.tr-fen-plan').count() == 1; await pg.locator('.tr-fen-plan .fermer-x').click(); await pg.wait_for_timeout(250)
        await pg.locator('.tr-cons [data-v="prudent"]').click(); await pg.wait_for_timeout(250)
        verifier(a1 and await pg.evaluate("S.choix.consigne") == 'prudent', 'après la visite, tout se manie normalement')
        # la visite quittée au milieu, sur l'étape du plan : la fenêtre ne reste pas ouverte
        await pg.evaluate("tutoAller(tutoListe().findIndex(t=>t.titre==='Le plan de jeu'))"); await pg.wait_for_timeout(400)
        await pg.locator('.tuto-passer').click(); await pg.wait_for_timeout(350)
        r = await pg.evaluate("[tuto,mUI.etape,document.querySelectorAll('.tuto-voile,.tr-voile').length]")
        verifier(r == [-1, None, 0], 'visite quittée sur l\'étape du plan : rien ne reste ouvert ' + str(r))
        verifier(not err, 'aucune erreur dans la page %s' % err[:2])
        await b.close()
    httpd.shutdown()
    print('\n%d vérifications réussies, %d en échec' % (n_ok, len(ko)))
    for k in ko: print(' -', k)
    sys.exit(1 if ko else 0)
asyncio.run(main())
