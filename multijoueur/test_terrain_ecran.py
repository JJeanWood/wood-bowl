# 25/12 (Juju, maquette « Le match ») : l'onglet Match en UN écran, « le terrain » (jeu-terrain.js, MATCH_TERRAIN), avec de vrais clics.
# Solo : tout tient dans 390 × 844 ; adversaires en ronds (têtes de mort, viser, marquer, fiche) ; médaillon du plan → les orbites ; banc (toucher-toucher
# et glisser) ; consigne ; chances ; « Réglages » ; « Jouer ». Effectif de 14. Premier match guidé : l'ancien écran. Ligue : les ordres partent au serveur ;
# intersaison : pas de terrain. Interrupteur levé : l'ancien écran en étapes.
# python3 multijoueur/test_terrain_ecran.py [dossier des captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import stab_commun as C
from lever_pauses import anciens_ecrans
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
SOLO = """()=>{R=graine(7);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;choisirTitulaires(S.teams[0]);
  for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}S.teams[0].joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=Math.max(p.forme,70)});choisirTitulaires(S.teams[0]);rangerReserve(S.teams[0]);
  S.choix.ordres={};S.choix.marque=null;S.danger={};partieId=nouvelId();sauver();ecran='jeu';vue='vestiaire';sous.vestiaire='match';medNouv.length=0;rendre()}"""
PROPRE = "(()=>{medNouv.length=0;message=null;confirmation=null;if(S.notions)Object.keys(NOTIONS).forEach(k=>{S.notions[k]=S.notions[k]||'vu'});try{nvxToutOuvrir()}catch(e){}rendre()})()"
async def petites_cibles(pg, sel):
    return await pg.evaluate("(sel)=>[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<43.5||r.height<43.5)}).map(e=>(e.dataset.act||e.className)+' '+Math.round(e.getBoundingClientRect().width)+'×'+Math.round(e.getBoundingClientRect().height))", sel)
async def solo(b, port):
    print('— solo')
    pg, err = await C.ouvrir_page(b, port)
    await pg.evaluate("localStorage.setItem('wb-tout','1')")
    await pg.evaluate(SOLO); await pg.wait_for_timeout(400); await pg.evaluate(PROPRE); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-terrain').count() == 1 and await pg.locator('.m-etapes').count() == 0, 'le terrain remplace les étapes')
    h = await pg.evaluate(H); print('  hauteur solo (10 joueurs) :', h, 'px ; terrain', await pg.evaluate("document.querySelector('.tr-terrain').offsetHeight"), 'px')
    verifier(h <= 844, 'solo normal : tout tient dans 844 px (%d)' % h)
    await cap(pg, 'solo_1_terrain')
    nA = await pg.locator('.tr-adv').count(); nM = await pg.locator('.tr-moi').count(); nB = await pg.locator('.tr-banc .tr-b').count()
    verifier(nA == 6 and nM == 6 and 1 <= nB <= 4, 'six adversaires, six titulaires, le banc (%d, %d, %d)' % (nA, nM, nB))
    r = await pg.evaluate("(()=>{const pm=prochainMatch(S),A=onzeDe(pm.adv).tit.filter(p=>!p.temp).map(p=>p.id).sort(),M=onzeDe(moiT()).tit.map(p=>p.id).sort();const a=[...document.querySelectorAll('.tr-adv')].map(e=>+e.dataset.id).sort(),m=[...document.querySelectorAll('.tr-moi')].map(e=>+e.dataset.id).sort();return JSON.stringify(A)===JSON.stringify(a)&&JSON.stringify(M)===JSON.stringify(m)})()")
    verifier(r, 'les ronds sont les titulaires probables d\'en face et ma feuille de match (onzeDe)')
    verifier(await pg.evaluate("[...document.querySelectorAll('.tr-terrain img')].every(i=>i.complete&&i.naturalWidth>0)"), 'tous les portraits du terrain sont de vraies images chargées')
    verifier(await pg.locator('.tr-moi .brassard').count() == 1, 'le capitaine garde sa pastille')
    pc = await petites_cibles(pg, '.tr-ecran button, .tr-ecran [data-aide], .barre-jouer button')
    verifier(not pc, 'cibles d\'au moins 44 px : ' + str(pc[:6]))
    # --- un adversaire : têtes de mort, viser, marquer, fiche
    idA = await pg.evaluate("+document.querySelectorAll('.tr-adv')[1].dataset.id")
    await pg.locator('.tr-adv').nth(1).click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-fa .danger-fiche button').count() == 3, 'toucher un adversaire ouvre sa petite fiche avec les trois têtes de mort')
    await cap(pg, 'solo_2_adversaire')
    await pg.locator('.tr-fa [data-act="dangerFicheNiv"]').nth(1).click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("S.danger[%d]===2" % idA) and await pg.locator('.tr-fa').count() == 1, 'un toucher note (2 sur 3), la petite fiche reste ouverte')
    verifier(await pg.evaluate("document.querySelector('.tr-adv[data-id=\"%d\"] .tr-l').querySelectorAll('svg').length===2" % idA), 'deux têtes de mort (l\'icône du jeu) sous son rond')
    await pg.locator('.tr-fa [data-act="dangerFicheNiv"]').nth(1).click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("!S.danger[%d]" % idA), 'retoucher la note l\'enlève')
    await pg.locator('.tr-fa [data-act="dangerFicheNiv"]').nth(2).click(); await pg.wait_for_timeout(250)
    nv = await pg.locator('.tr-fa [data-act="trViser"]').count()
    verifier(nv >= 1, '« Le viser » propose mes cogneurs titulaires (%d)' % nv)
    idM = await pg.evaluate("+document.querySelector('.tr-fa [data-act=trViser]').dataset.v")
    await pg.locator('.tr-fa [data-act="trViser"]').first.click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("(()=>{const o=S.choix.ordres[%d];return!!o&&o.k==='cible'&&o.id===%d&&ordresValides(S)[%d]})()" % (idM, idA, idM)), 'viser écrit l\'ordre existant (S.choix.ordres, cible)')
    await pg.locator('.tr-fa [data-act="trMarquer"]').click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("S.choix.marque===%d" % idA), 'marquer écrit S.choix.marque')
    await pg.locator('.tr-fa [data-act="trMarquer"]').click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("S.choix.marque===null"), 'retoucher enlève le marquage')
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(250)
    # 25/12 (les flèches) : l'ordre se voit par une vraie flèche (test_fleches_ecran.py en vérifie le détail) ; les étiquettes « visé » / « vise … » ont laissé la place
    verifier(await pg.locator('.tr-adv.vise[data-id="%d"]' % idA).count() == 1 and await pg.locator('.tr-fil .fl-l.fl-cible[data-de="%d"][data-vers="%d"]' % (idM, idA)).count() == 1 and await pg.locator('.tr-fil .fl-l').count() == 1, 'le joueur visé est entouré d\'or, relié à mon joueur par une flèche dorée')
    verifier('vise' in (await pg.locator('.tr-moi[data-id="%d"]' % idM).get_attribute('aria-label')).lower() and await pg.locator('.tr-moi[data-id="%d"] .tr-l' % idM).inner_text() != '', 'mon joueur garde son poste sous son rond, et son libellé dit « vise … »')
    r = await pg.evaluate("(()=>{const o=document.querySelector('.tr-fil').getBoundingClientRect(),n=s=>s.match(/-?[\\d.]+/g).map(Number),g=document.querySelector('.tr-fil .fl-l'),l=n(g.querySelector('.fl-a:not(.p)').getAttribute('d')),p=n(g.querySelector('.fl-a.p').getAttribute('d')),c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2-o.left,r.top+r.height/2-o.top,r.width/2]},A=c(document.querySelector('.tr-adv[data-id=\"%d\"] .tr-rond')),M=c(document.querySelector('.tr-moi[data-id=\"%d\"] .tr-rond')),d=(x,y,q)=>Math.hypot(x-q[0],y-q[1]);const dm=d(l[0],l[1],M)-M[2],da=d(p[0],p[1],A)-A[2];return dm>=-1&&dm<=8&&da>=-1&&da<=30})()" % (idA, idM))
    verifier(r, 'la flèche part du bord de mon joueur et sa pointe arrive au bord de sa cible')
    await cap(pg, 'solo_3_vise')
    h = await pg.evaluate(H); verifier(h <= 844, 'avec un ordre et des têtes de mort, toujours un écran (%d)' % h)
    # la liste d'avant (Réglages) lit le même ordre
    await pg.locator('.tr-regl').click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-fen-regl').count() == 1 and await pg.locator('.tr-fen-regl details.m-pause, .tr-fen-regl .m-pause').count() >= 1 or 'À la pause' in await pg.locator('.tr-fen-regl').inner_text(), '« Réglages » : la ligne « À la pause »')
    t = await pg.locator('.tr-fen-regl').inner_text()
    verifier('Marquage' in t and 'Ordres' in t and 'Tout régler comme le coach' in t, '« Réglages » : marquage, ordres aux joueurs, « Tout régler comme le coach »')
    verifier(await pg.locator('.tr-fen-regl [data-act="primeMatch"]').count() == 2, '« Réglages » : la prime de match')
    await pg.locator('.tr-fen-regl [data-act="mOrd"][data-v="joueurs"]').click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("document.querySelector('.tr-fen-regl select[data-act=ordre][data-id=\"%d\"]').value==='c:%d'" % (idM, idA)), 'la liste des ordres détaillés montre le même ordre')
    await cap(pg, 'solo_4_reglages')
    # un garde du corps par la liste : l'étiquette « protégé par »
    await pg.evaluate("(()=>{const s=document.querySelector('.tr-fen-regl select[data-act=ordre]'),o=[...s.options].find(o=>o.value.startsWith('g:'));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()"); await pg.wait_for_timeout(300)
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(250)
    verifier(await pg.locator('.tr-moi.garde').count() == 1 and 'protégé' in await pg.locator('.tr-moi.garde').get_attribute('aria-label') and await pg.locator('.tr-fil .fl-l.fl-garde').count() == 1, 'un joueur gardé : une flèche « protéger » arrive sur lui, son libellé dit « protégé par … »')
    verifier(await pg.locator('.tr-fil .fl-l.fl-cible').count() == 0, 'l\'ordre remplacé : plus de flèche « viser »')
    await cap(pg, 'solo_5_protege')
    # « Voir sa fiche »
    await pg.locator('.tr-adv').nth(0).click(); await pg.wait_for_timeout(250)
    await pg.locator('[data-act="trFiche"]').click(); await pg.wait_for_timeout(300)
    verifier(await pg.evaluate("fiche!==null&&tUI.adv===null") and await pg.locator('.voile .fiche .danger-fiche').count() == 1, '« Voir sa fiche » ouvre la vraie fiche')
    await pg.locator('.fermer-x').last.click(); await pg.wait_for_timeout(250)
    # --- le plan : médaillon → orbites, le verdict suit
    v0 = await pg.locator('.tr-verdict').inner_text()
    await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(350)
    verifier(await pg.locator('.tr-fen-plan .orbites').count() == 1, 'le médaillon ouvre les orbites')
    await cap(pg, 'solo_6_plan')
    await pg.locator('.tr-fen-plan .orb-n:not(.k-centre):not([disabled])').first.click(); await pg.wait_for_timeout(500)
    plan = await pg.evaluate("S.choix.tactique")
    verifier(await pg.locator('.tr-fen-plan .orb-n.k-centre[data-v="%s"]' % plan).count() == 1, 'toucher un plan le met au centre (%s)' % plan)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-fen').count() == 0, 'Échap ferme la fenêtre')
    v1 = await pg.locator('.tr-verdict').inner_text()
    verifier(v1 != v0 and await pg.evaluate("document.querySelector('.tr-plan').getAttribute('aria-label').includes(TACTIQUES[S.choix.tactique].nom)"), 'le médaillon et la ligne du verdict suivent le plan (« %s » → « %s »)' % (v0, v1))
    # avec un stratège : « joue souvent / devrait jouer », et un verdict contre leur plan
    await pg.evaluate("(()=>{const m=moiT();m.staff=m.staff||{};m.staff.strat=m.staff.strat||{niv:1};rendre()})()"); await pg.wait_for_timeout(300)
    r = await pg.evaluate("(()=>{const m=moiT(),P=trPred(m,prochainMatch(S).adv);return{strat:niv(m,'strat'),P,eux:document.querySelector('.tr-eux').textContent,v:document.querySelector('.tr-verdict').textContent,ec:P?etatContre(tacDispo().includes(S.choix.tactique)?S.choix.tactique:'equilibre',P.k):null,cl:document.querySelector('.tr-verdict').className}})()")
    print('  avec stratège :', r)
    verifier(r['strat'] >= 0 and r['P'] and ('joue souvent' in r['eux'] or 'devrait jouer' in r['eux']), 'avec un stratège, la tête du terrain dit leur plan habituel')
    verifier(r['P'] and ((r['ec'] == 'v') == (' v' in r['cl'])) and ((r['ec'] == 'r') == (' r' in r['cl'])) and ('bat' in r['v'] or 'jeu égal' in r['v']), 'le verdict est celui des liens des plans (etatContre)')
    await cap(pg, 'solo_7_stratege')
    # --- le banc : toucher-toucher
    idB = await pg.evaluate("+document.querySelector('.tr-banc .tr-g').dataset.id"); idT = await pg.evaluate("+document.querySelectorAll('.tr-moi')[4].dataset.id")
    await pg.locator('.tr-banc .tr-g').first.click(); await pg.wait_for_timeout(250)
    verifier(await pg.locator('.tr-banc .tr-g.sel').count() == 1 and 'touchez un titulaire' in await pg.locator('.tr-info').inner_text(), 'toucher un remplaçant le prend (une phrase dit quoi faire)')
    await pg.locator('.tr-moi[data-id="%d"]' % idT).click(); await pg.wait_for_timeout(350)
    r = await pg.evaluate("(()=>{const t=onzeDe(moiT()).tit.map(p=>p.id);return[t.includes(%d),t.includes(%d),fiche]})()" % (idB, idT))
    verifier(r == [True, False, None], 'toucher ensuite un titulaire les échange (%s)' % r)
    verifier(await pg.locator('.tr-moi[data-id="%d"]' % idB).count() == 1 and await pg.locator('.tr-banc .tr-g[data-id="%d"]' % idT).count() == 1, 'l\'échange se voit sur le terrain et sur le banc')
    # un titulaire touché sans rien de pris : sa fiche
    await pg.locator('.tr-moi').first.click(); await pg.wait_for_timeout(300)
    verifier(await pg.evaluate("fiche!==null"), 'toucher un de mes titulaires ouvre sa fiche')
    await pg.locator('.fermer-x').last.click(); await pg.wait_for_timeout(250)
    # glisser un remplaçant sur un titulaire
    a = await pg.locator('.tr-banc .tr-g[data-id="%d"] .tr-rond' % idT).bounding_box(); c = await pg.locator('.tr-moi[data-id="%d"] .tr-rond' % idB).bounding_box()
    await pg.mouse.move(a['x'] + 20, a['y'] + 20); await pg.mouse.down(); await pg.mouse.move(a['x'] + 30, a['y'] - 30, steps=4); await pg.mouse.move(c['x'] + 24, c['y'] + 24, steps=8); await pg.wait_for_timeout(100)
    fant = await pg.locator('.mc-fantome').count(); await pg.mouse.up(); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const t=onzeDe(moiT()).tit.map(p=>p.id);return[t.includes(%d),t.includes(%d),fiche]})()" % (idT, idB))
    verifier(fant == 1 and r == [True, False, None], 'glisser un remplaçant sur un titulaire les échange aussi (%s, fantôme %d)' % (r, fant))
    # « Toute la composition »
    await pg.locator('.tr-compo').click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-fen-compo .mc .mc-reserve').count() == 1 and await pg.locator('.tr-fen-compo [data-act="sous"][data-v="vestiaire:equipe"]').count() == 1, '« Toute la compo » : terrain, banc, réserve, et le lien vers l\'écran Équipe')
    await cap(pg, 'solo_8_composition')
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(250)
    # --- consigne, chances
    await pg.locator('.tr-cons [data-act="consigne"][data-v="prudent"]').click(); await pg.wait_for_timeout(300)
    verifier(await pg.evaluate("S.choix.consigne==='prudent'") and await pg.locator('.tr-cons [data-v="prudent"][aria-pressed="true"]').count() == 1, 'la consigne en trois boutons')
    verifier(await pg.locator('.tr-ch .barre-ch').count() == 1, 'la barre « Vos chances »')
    c0 = await pg.locator('.tr-ch .orb-ch').get_attribute('aria-label')
    await pg.evaluate("(()=>{onzeDe(moiT()).tit.forEach(p=>{p.forme=30});rendre()})()"); await pg.wait_for_timeout(300)
    c1 = await pg.locator('.tr-ch .orb-ch').get_attribute('aria-label')
    verifier(c0 != c1, 'la barre se recalcule (%s → %s)' % (c0, c1))
    verifier(await pg.locator('.tr-moi.fo-f').count() == 6, 'l\'anneau rouge des titulaires épuisés')
    await cap(pg, 'solo_9_fatigues')
    await pg.locator('.tr-ch').click(); await pg.wait_for_timeout(300)
    verifier(await pg.evaluate("prono===true"), 'toucher la barre ouvre le détail des chances')
    await pg.evaluate("prono=false;moiT().joueurs.forEach(p=>{p.forme=80});rendre()"); await pg.wait_for_timeout(200)
    # --- avant le match
    await pg.locator('.tr-tete').click(); await pg.wait_for_timeout(300)
    t = await pg.locator('.tr-fen-aff').inner_text()
    verifier('Observer' in t and await pg.locator('.tr-fen-aff .m-ecl').count() >= 1, '« Avant le match » : l\'affiche (Observer) et le rapport d\'éclaireur')
    verifier(await pg.locator('.tr-fen-aff .taverne').count() == 1, '« Avant le match » : la taverne')
    await cap(pg, 'solo_10_avant_match')
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(200)
    # --- équipe incomplète : l'alerte et « Compléter comme le coach »
    await pg.evaluate("(()=>{const T=onzeDe(moiT()).tit;T[0].titulaire=false;T[1].titulaire=false;rendre()})()"); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-info.al [data-act="completer"]').count() == 1, 'équipe incomplète : « Il manque … » et « Compléter comme le coach »')
    print('  hauteur, équipe incomplète :', await pg.evaluate(H), 'px'); await cap(pg, 'solo_11_incomplet')
    await pg.locator('.tr-info [data-act="completer"]').click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-fen').count() == 0 and await pg.locator('.tr-moi').count() == 6 and 'complétée' in await pg.locator('.tr-info').inner_text(), '« Compléter comme le coach » remplit le terrain sous les yeux, sans ouvrir de fenêtre')
    await pg.evaluate("choisirTitulaires(moiT());rangerReserve(moiT());rendre()")
    # --- effectif de 14
    await pg.evaluate("(()=>{const m=moiT();while(m.joueurs.filter(p=>!p.temp).length<14){const p=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});p.sal=salaire(p);m.joueurs.push(p)}choisirTitulaires(m);rangerReserve(m);rendre()})()"); await pg.wait_for_timeout(400)
    r = await pg.evaluate("[moiT().joueurs.filter(p=>!p.temp).length,document.querySelectorAll('.tr-banc .tr-b').length,%s,document.querySelector('.tr-terrain').offsetHeight]" % H)
    print('  effectif de 14 : %d joueurs, %d sur le banc, hauteur %d px, terrain %d px' % tuple(r))
    verifier(r[0] == 14 and r[1] == 4 and r[2] <= 844, 'effectif de 14 : le banc montre les 4 de la feuille, un écran (%s)' % r)
    await cap(pg, 'solo_12_effectif_14')
    # --- thèmes
    for th in ['stade', 'fer', 'orage', 'forge']:
        await pg.evaluate("(t)=>{localStorage.setItem('woodbowl-theme',t);try{poserTheme()}catch(e){}rendre()}", th); await pg.wait_for_timeout(350)
        hh = await pg.evaluate(H); verifier(hh <= 844, 'thème %s : un écran (%d)' % (th, hh)); await cap(pg, 'theme_' + th)
    await pg.evaluate("localStorage.setItem('woodbowl-theme','stade');try{poserTheme()}catch(e){}")
    # --- jouer
    j0 = await pg.evaluate("S.jour")
    await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(900)
    verifier(await pg.evaluate("S.jour") == j0 + 1 or await pg.evaluate("!!direct||vue==='gazette'"), '« Jouer » lance la journée')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await pg.close()
async def guide(b, port):
    print('— solo, premier match guidé et ancien écran')
    pg, err = await C.ouvrir_page(b, port)
    await pg.evaluate("()=>{R=graine(3);S=nouvellePartie('Débutants','orque');courant(S);delete S.intro;S.guide={e:0,v:2};ecran='jeu';vue='vestiaire';sous.vestiaire='match';rendre()}"); await pg.wait_for_timeout(500)
    verifier(await pg.locator('.tr-terrain').count() == 1 and await pg.locator('.m-etapes').count() == 0 and await pg.locator('.guide1').count() == 1, 'premier match guidé : il se joue sur le terrain, avec la bulle du guide (détail : test_guide_terrain.py)')
    await pg.evaluate("delete S.guide;rendre()"); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-terrain').count() == 1, 'le guide fini, le terrain')
    print('  hauteur, tout premier match (mission, philosophie, sponsors) :', await pg.evaluate(H), 'px'); await cap(pg, 'solo_13_premier_jour')
    if await pg.locator('.tr-pre').count():
        await pg.locator('.tr-pre').click(); await pg.wait_for_timeout(300)
        verifier(await pg.locator('.tr-fen-pre .bloc, .tr-fen-pre section').count() >= 1, 'premier jour : la ligne dorée ouvre mission, philosophie et sponsors en fenêtre')
        await cap(pg, 'solo_14_a_voir'); await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(200)
    else: verifier(False, 'premier jour : pas de ligne « À voir avant le match »')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await pg.close()
    pg = await b.new_page(viewport={'width': 390, 'height': 844}); await anciens_ecrans(pg, C.RACINE)
    await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.wait_for_timeout(600)
    await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
    verifier(await pg.evaluate("MATCH_TERRAIN===false") and await pg.locator('.tr-terrain').count() == 0 and await pg.locator('.m-etapes .m-etape').count() >= 3 and await pg.locator('.m-courrier').count() == 1, 'MATCH_TERRAIN=false : l\'ancien écran, intact (étapes, ligne du courrier)')
    await cap(pg, 'avant_solo_ancien_ecran'); await pg.close()
ORDRES = "__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu"
INTER = """async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
  await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}"""
async def ligue(b, port):
    print('— ligue, en saison')
    pg, err = await C.ouvrir_page(b, port, ligue=True)
    await pg.evaluate("localStorage.setItem('wb-tout','1')")
    await C.entrer_ligue(pg, 3)
    await pg.evaluate("(()=>{try{nvxToutOuvrir()}catch(e){}medNouv.length=0;mUI.etape=null;vue='vestiaire';sous.vestiaire='match';rendre()})()"); await pg.wait_for_timeout(400)
    for _ in range(6):
        x = await pg.query_selector('.vue .bulle-barn [data-act="notionOk"], .vue [data-act="decOk"], .vue .bulle-barn .discret.or')
        if not x: break
        await x.click(); await pg.wait_for_timeout(250)
    await pg.evaluate("medNouv.length=0;rendre()"); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.tr-terrain').count() == 1, 'ligue : le terrain')
    r = await pg.evaluate("[%s,document.querySelector('.tr-terrain').offsetHeight,LG.L.etape,!!document.querySelector('.barre-jouer [data-l=valider]'),!!document.querySelector('.tr-info')]" % H)
    print('  hauteur ligue en saison : %d px ; terrain %d px ; étape « %s » ; bouton de validation : %s ; ligne d\'alerte : %s' % tuple(r))
    await cap(pg, 'ligue_1_terrain')
    verifier(await pg.locator('.barre-jouer .tr-regl').count() == 1 and await pg.locator('.barre-jouer [data-act="jouer"]').count() == 0 and 'Coup d\'envoi' in await pg.locator('.barre-jouer').inner_text(), 'ligue : « Réglages » et l\'heure du coup d\'envoi à la place de « Jouer »')
    # les joueurs montrés sont ceux de la copie que le serveur m'envoie (rien de plus que la fiche du club adverse)
    r = await pg.evaluate("(()=>{const adv=prochainMatch(S).adv,ids=new Set(adv.joueurs.map(p=>p.id));return[...document.querySelectorAll('.tr-adv')].every(e=>ids.has(+e.dataset.id))&&document.querySelectorAll('.tr-adv').length===onzeDe(adv).tit.filter(p=>!p.temp).length})()")
    verifier(r, 'ligue : les adversaires affichés viennent de la vue reçue du serveur')
    await pg.locator('.tr-adv').nth(2).click(); await pg.wait_for_timeout(300)
    t = await pg.locator('.tr-fa').inner_text()
    verifier(not any(x in t for x in ['mental', 'régularité', 'robustesse', 'FORME', 'potentiel']), 'ligue : la petite fiche d\'un adversaire ne montre aucune note cachée')
    idA = await pg.evaluate("tUI.adv")
    if await pg.locator('.tr-fa [data-act="trViser"]').count():
        idM = await pg.evaluate("+document.querySelector('.tr-fa [data-act=trViser]').dataset.v")
        await pg.locator('.tr-fa [data-act="trViser"]').first.click(); await pg.wait_for_timeout(500)
        await pg.locator('.tr-fa [data-act="trMarquer"]').click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(500)
        o = await pg.evaluate(ORDRES)
        reel = await pg.evaluate("[LigueSolo.reelJoueur?LigueSolo.reelJoueur(%d):%d,LigueSolo.reelJoueur?LigueSolo.reelJoueur(%d):%d]" % (idM, idM, idA, idA))
        oo = (o.get('ordres') or {}); x = oo.get(str(reel[0])) or oo.get(str(idM)) or {}
        verifier(x.get('k') == 'cible' and x.get('id') in (reel[1], idA), 'ligue : l\'ordre de viser part au serveur : ' + str(oo))
        verifier(o.get('marque') in (reel[1], idA), 'ligue : le marquage part au serveur : ' + str(o.get('marque')))
        verifier(await pg.locator('.tr-adv.vise').count() == 1 and await pg.locator('.tr-fil .fl-l.fl-cible').count() == 1 and await pg.locator('.tr-fil .fl-l.fl-marque').count() == 1, 'ligue : visé et marqué, une flèche pour chacun')
        await cap(pg, 'ligue_2_vise')
    else:
        verifier(False, 'ligue : aucun cogneur titulaire pour viser (cas non testé)')
    await pg.locator('.tr-cons [data-act="consigne"][data-v="brutal"]').click(); await pg.wait_for_timeout(700)
    verifier((await pg.evaluate(ORDRES)).get('consigne') == 'brutal', 'ligue : la consigne part au serveur')
    await pg.locator('.tr-plan').click(); await pg.wait_for_timeout(400)
    await pg.locator('.tr-fen-plan .orb-n:not(.k-centre):not([disabled])').first.click(); await pg.wait_for_timeout(800)
    verifier((await pg.evaluate(ORDRES)).get('tactique') == await pg.evaluate("S.choix.tactique"), 'ligue : le plan choisi dans la fenêtre part au serveur')
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(300)
    if await pg.locator('.tr-banc .tr-g').count():
        idB = await pg.evaluate("+document.querySelector('.tr-banc .tr-g').dataset.id"); idT = await pg.evaluate("+[...document.querySelectorAll('.tr-moi')].filter(e=>!e.querySelector('.etq'))[0].dataset.id")
        await pg.locator('.tr-banc .tr-g').first.click(); await pg.wait_for_timeout(250); await pg.locator('.tr-moi[data-id="%d"]' % idT).click(); await pg.wait_for_timeout(800)
        verifier(await pg.evaluate("onzeDe(moiT()).tit.some(p=>p.id===%d)" % idB), 'ligue : échange banc / titulaire au toucher')
        o = await pg.evaluate(ORDRES); print('  ordres envoyés (clés) :', sorted(o.keys()))
    await pg.locator('.tr-regl').click(); await pg.wait_for_timeout(400)
    t = await pg.locator('.tr-fen-regl').inner_text()
    verifier('consignes permanentes' in t.lower() and 'À la pause' in t, 'ligue : « Réglages » contient les consignes permanentes et la pause')
    await cap(pg, 'ligue_3_reglages'); await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(200)
    # un rafraîchissement de la ligue ne casse rien
    await pg.evaluate("(async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg.wait_for_timeout(700)
    verifier(await pg.locator('.tr-terrain').count() == 1 and await pg.locator('.tr-adv.vise').count() == 1, 'ligue : après un rechargement, l\'ordre est toujours là')
    # étape « préparation » (le bouton de validation dans la barre)
    r = await pg.evaluate("(()=>{const b=document.querySelector('.barre-jouer');return[!!b.querySelector('[data-l=valider]'),b.offsetHeight,%s]})()" % H)
    print('  barre du bas en ligue : validation %s, %d px ; page %d px' % tuple(r))
    for th in ['stade', 'fer', 'orage', 'forge']:
        await pg.evaluate("(t)=>{localStorage.setItem('woodbowl-theme',t);try{poserTheme()}catch(e){}rendre()}", th); await pg.wait_for_timeout(350); await cap(pg, 'ligue_theme_' + th)
    await pg.evaluate("localStorage.setItem('woodbowl-theme','stade');try{poserTheme()}catch(e){}")
    # ligue où l'on valide son équipe (comme la vraie ligue) : le bouton de validation prend la place de « Jouer »
    await pg.evaluate("(()=>{LG.L.reglages=Object.assign({},LG.L.reglages||{},{mode:'valid',rythmeMin:0});if(LG.L.etat&&LG.L.etat.reglages)Object.assign(LG.L.etat.reglages,{mode:'valid',rythmeMin:0});rendre()})()"); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const b=document.querySelector('.barre-jouer');return[!!b.querySelector('[data-l=valider]'),b.offsetHeight,%s,document.querySelector('.tr-terrain').offsetHeight]})()" % H)
    print('  ligue avec validation : bouton %s, barre %d px ; page %d px ; terrain %d px' % tuple(r)); await cap(pg, 'ligue_5_validation')
    verifier(r[0], 'ligue avec validation : « Réglages » à côté du bouton de validation')
    print('— ligue, à l\'intersaison')
    await pg.evaluate(INTER); await pg.wait_for_timeout(900)
    await pg.evaluate("(()=>{medNouv.length=0;message=null;vue='vestiaire';sous.vestiaire='match';rendre()})()"); await pg.wait_for_timeout(400)
    r = await pg.evaluate("[S.phase,sous.vestiaire,document.querySelectorAll('.tr-terrain').length,document.querySelectorAll('.inter-et').length,%s]" % H)
    print('  intersaison :', r)
    verifier(r[0] == 'inter' and r[2] == 0 and r[1] == 'inter', 'ligue à l\'intersaison : pas de terrain, l\'écran de fin de saison (inchangé)')
    await cap(pg, 'ligue_4_intersaison')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await pg.close()
async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await solo(b, port); await guide(b, port); await ligue(b, port)
        await b.close()
    print('\n%d vérifications réussies, %d en échec' % (n_ok, len(ko)))
    for k in ko: print(' -', k)
    sys.exit(1 if ko else 0)
asyncio.run(main())
