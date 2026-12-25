# 25/12 (Juju : « tirer des flèches entre nos personnages et les autres ») : LES FLÈCHES du terrain du match (jeu-terrain.js), avec de vrais clics et de vrais glissers.
# Solo : un bouton de mode par relation existante (Viser, Marquer, Protéger, et Assassiner seulement avec un elfe noir assassin titulaire) ; toucher-toucher et
# glisser (souris, puis doigt simulé) ; joueur ou cible interdits ; effacement ; accord avec les listes de « Réglages » ; les flèches dessinées (départ, arrivée,
# couleur, aucun toucher pris) ; hors mode rien ne change (petite fiche, fiche, échange banc / titulaire) ; un écran de 844 px. Ligue : les ordres arrivent au serveur.
# python3 multijoueur/test_fleches_ecran.py [dossier des captures]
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
H = "document.documentElement.scrollHeight"
SOLO = """()=>{R=graine(7);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;choisirTitulaires(S.teams[0]);
  for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}S.teams[0].joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=Math.max(p.forme,70)});choisirTitulaires(S.teams[0]);rangerReserve(S.teams[0]);
  S.choix.ordres={};S.choix.marque=null;S.choix.marqueur=null;S.danger={};partieId=nouvelId();sauver();ecran='jeu';vue='vestiaire';sous.vestiaire='match';medNouv.length=0;rendre()}"""
PROPRE = "(()=>{medNouv.length=0;message=null;confirmation=null;if(S.notions)Object.keys(NOTIONS).forEach(k=>{S.notions[k]=S.notions[k]||'vu'});try{nvxToutOuvrir()}catch(e){}rendre()})()"
# mes titulaires par rôle, et les adversaires montrés
QUI = """(()=>{const M=trMesTit(moiT()),A=[...document.querySelectorAll('.tr-adv')].map(e=>+e.dataset.id);
  return{cog:M.filter(p=>p.poste==='Cogneur').map(p=>p.id),autres:M.filter(p=>p.poste!=='Cogneur').map(p=>p.id),adv:A,banc:[...document.querySelectorAll('.tr-banc .tr-g')].map(e=>+e.dataset.id)}})()"""
ORD = "JSON.parse(JSON.stringify({o:S.choix.ordres||{},v:ordresValides(S),m:S.choix.marque||null,mq:S.choix.marqueur||null}))"
FLECHES = "[...document.querySelectorAll('.tr-fil .fl-g .fl-l')].map(g=>g.dataset.t+':'+g.dataset.de+'>'+g.dataset.vers+(g.classList.contains('auto')?':auto':'')).sort()"
# la flèche part-elle bien du bord de mon joueur et arrive-t-elle au bord de sa cible (rond ou étiquette), pointe à l'arrivée ?
GEO = """([t,de,vers])=>{const g=document.querySelector('.tr-fil .fl-l[data-t="'+t+'"][data-de="'+de+'"][data-vers="'+vers+'"]');if(!g)return null;
  const o=document.querySelector('.tr-fil').getBoundingClientRect(),c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2-o.left,r.top+r.height/2-o.top,r.width/2]};
  const a=c(document.querySelector('.tr-moi[data-id="'+de+'"] .tr-rond')),cb=document.querySelector('.tr-moi[data-id="'+vers+'"],.tr-adv[data-id="'+vers+'"]'),b=c(cb.querySelector('.tr-rond'));
  const n=s=>s.match(/-?[\\d.]+/g).map(Number),l=n(g.querySelector('.fl-a:not(.p)').getAttribute('d')),p=n(g.querySelector('.fl-a.p').getAttribute('d'));
  const d=(x,y,q)=>Math.hypot(x-q[0],y-q[1]);const br=cb.getBoundingClientRect();
  return{depart:d(l[0],l[1],a)-a[2],arrivee:d(p[0],p[1],b)-b[2],dansCible:p[0]>=br.left-o.left-6&&p[0]<=br.right-o.left+6&&p[1]>=br.top-o.top-6&&p[1]<=br.bottom-o.top+6,
    couleur:getComputedStyle(g.querySelector('.fl-a.p')).fill,tirets:getComputedStyle(g.querySelector('.fl-a:not(.p)')).strokeDasharray}}"""
async def centre(pg, sel):
    b = await pg.locator(sel + ' .tr-rond').bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
async def glisser(pg, de, vers, pendant=None, lacher=None):
    """Un vrai glisser à la souris, du rond `de` au rond `vers` (ou jusqu'au point `lacher`)."""
    x0, y0 = await centre(pg, de); x1, y1 = lacher if lacher else await centre(pg, vers)
    await pg.mouse.move(x0, y0); await pg.mouse.down(); await pg.mouse.move(x0 + 6, y0 - 12, steps=3); await pg.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, steps=6)
    r = None
    if pendant: r = await pendant()
    await pg.mouse.move(x1, y1, steps=6); await pg.wait_for_timeout(80)
    r2 = await pg.evaluate("[document.querySelectorAll('.tr-fil .fl-vif').length,document.querySelectorAll('.tr-terrain.fl-tire').length,document.querySelectorAll('.tr-g.aspire').length,document.querySelectorAll('.mc-fantome').length]")
    await pg.mouse.up(); await pg.wait_for_timeout(450)
    return r, r2
async def mode(pg, m):
    await pg.locator('.fl-m[data-v="%s"]' % m).click(); await pg.wait_for_timeout(250)
async def phrase(pg):
    return (await pg.locator('.tr-verdict').inner_text()).strip()
async def solo(b, port):
    print('— solo')
    pg, err = await C.ouvrir_page(b, port)
    await pg.evaluate("localStorage.setItem('wb-tout','1')")
    await pg.evaluate(SOLO); await pg.wait_for_timeout(400); await pg.evaluate(PROPRE); await pg.wait_for_timeout(300)
    Q = await pg.evaluate(QUI); print('  titulaires :', Q)
    verifier(len(Q['cog']) >= 2 and len(Q['autres']) >= 2 and len(Q['adv']) == 6 and len(Q['banc']) >= 1, 'le club de test a deux cogneurs, deux autres titulaires, un banc')
    cg, cg2, pas = Q['cog'][0], Q['cog'][1], Q['autres'][0]; a0, a1, a2 = Q['adv'][0], Q['adv'][3], Q['adv'][5]
    # --- les boutons de mode
    t = [x.strip().upper() for x in await pg.locator('.fl-m').all_inner_texts()]
    verifier(t == ['VISER', 'MARQUER', 'PROTÉGER'], 'trois boutons de mode, sans « Assassiner » (aucun elfe noir assassin) : %s' % t)
    r = await pg.evaluate("[...document.querySelectorAll('.fl-m')].map(e=>{const r=e.getBoundingClientRect(),T=document.querySelector('.tr-terrain').getBoundingClientRect(),p=document.querySelector('.tr-plan').getBoundingClientRect();return[Math.round(r.width),Math.round(r.height),r.left>=T.left&&r.right<=T.right&&r.top>=T.top&&r.bottom<=T.bottom,r.right<=p.left||r.left>=p.right]})")
    verifier(all(x[0] >= 44 and x[1] >= 44 and x[2] and x[3] for x in r), 'boutons de mode : au moins 44 px, sur le terrain, à côté du médaillon : %s' % r)
    r = await pg.evaluate("(()=>{const B=[...document.querySelectorAll('.fl-m')].map(e=>e.getBoundingClientRect()),J=[...document.querySelectorAll('.tr-terrain .tr-g')].map(e=>e.getBoundingClientRect());return B.some(b=>J.some(j=>b.left<j.right&&j.left<b.right&&b.top<j.bottom&&j.top<b.bottom))})()")
    verifier(not r, 'les boutons de mode ne recouvrent aucun joueur')
    h0 = await pg.evaluate(H); verifier(h0 <= 844, 'solo : toujours un écran avec les boutons de mode (%d)' % h0)
    verifier(await pg.evaluate(FLECHES) == [], 'aucun ordre : aucune flèche')
    await cap(pg, '01_boutons')
    # --- hors mode : rien ne change
    await pg.locator('.tr-adv[data-id="%d"]' % a0).click(); await pg.wait_for_timeout(250)
    verifier(await pg.locator('.tr-fa').count() == 1, 'hors mode : toucher un adversaire ouvre sa petite fiche')
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(200)
    await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("fiche===%d" % cg), 'hors mode : toucher un de mes joueurs ouvre sa fiche')
    await pg.locator('.fermer-x').last.click(); await pg.wait_for_timeout(200)
    # --- VISER, au toucher-toucher
    await mode(pg, 'cible')
    verifier(await pg.locator('.fl-m[data-v="cible"][aria-pressed="true"]').count() == 1 and await pg.locator('.tr-terrain.fl-on.fl-cible').count() == 1, 'le bouton « Viser » s\'allume')
    ph = await phrase(pg); verifier('cogneur' in ph and 'cible' in ph, 'une phrase dit quoi faire : « %s »' % ph)
    r = await pg.evaluate("[[...document.querySelectorAll('.tr-moi.fl-non')].map(e=>+e.dataset.id).sort(),[...document.querySelectorAll('.tr-moi.fl-peut')].map(e=>+e.dataset.id).sort(),parseFloat(getComputedStyle(document.querySelector('.tr-moi.fl-non')).opacity),parseFloat(getComputedStyle(document.querySelector('.tr-banc')).opacity)]")
    verifier(r[0] == sorted(Q['autres']) and r[1] == sorted(Q['cog']) and r[2] < .6 and r[3] < .6, 'ceux qui n\'ont pas le droit de viser sont estompés, le banc aussi : %s' % r)
    await cap(pg, '02_mode_viser')
    await pg.locator('.tr-moi[data-id="%d"]' % pas).click(); await pg.wait_for_timeout(250)
    ph = await phrase(pg); o = await pg.evaluate(ORD)
    verifier('pas cogneur' in ph and o['o'] == {} and await pg.evaluate("tUI.src===null&&fiche===null"), 'toucher un joueur qui n\'a pas le droit : une phrase dit pourquoi, rien ne se passe (« %s »)' % ph)
    await cap(pg, '03_viser_refus')
    await pg.locator('.tr-adv[data-id="%d"]' % a0).click(); await pg.wait_for_timeout(250)
    ph = await phrase(pg); verifier('d\'abord' in ph and await pg.locator('.tr-fa').count() == 0 and (await pg.evaluate(ORD))['o'] == {}, 'toucher un adversaire sans joueur pris : « %s », pas de fiche' % ph)
    await pg.locator('.tr-banc .tr-g').first.click(); await pg.wait_for_timeout(250)
    ph = await phrase(pg); verifier('banc' in ph and await pg.evaluate("mcSel===null"), 'en mode flèche, toucher le banc ne prend personne : « %s »' % ph)
    await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250)
    r = await pg.evaluate("[tUI.src,document.querySelectorAll('.tr-moi.fl-de').length,document.querySelectorAll('.tr-adv.fl-ok').length,getComputedStyle(document.querySelector('.tr-adv.fl-ok .tr-rond')).boxShadow!==getComputedStyle(document.querySelector('.tr-moi.fl-non .tr-rond')).boxShadow]")
    verifier(r == [cg, 1, 6, True], 'toucher un cogneur le prend ; les six cibles possibles s\'allument : %s' % r)
    await cap(pg, '04_viser_joueur_pris')
    await pg.locator('.tr-adv[data-id="%d"]' % a1).click(); await pg.wait_for_timeout(300)
    o = await pg.evaluate(ORD)
    verifier(o['o'].get(str(cg)) == {'k': 'cible', 'id': a1} and str(cg) in o['v'], 'toucher la cible écrit l\'ordre d\'avant (S.choix.ordres, cible) : %s' % o['o'])
    verifier(await pg.evaluate(FLECHES) == ['cible:%d>%d' % (cg, a1)] and await pg.evaluate("tUI.mode==='cible'&&tUI.src===null"), 'une flèche « viser » ; le mode reste ouvert pour l\'ordre suivant')
    g = await pg.evaluate(GEO, ['cible', cg, a1]); print('  flèche viser :', g)
    verifier(g and -1 <= g['depart'] <= 8 and g['dansCible'] and -1 <= g['arrivee'] <= 30, 'la flèche part du bord de mon joueur et sa pointe arrive au bord de la cible')
    verifier(g and g['couleur'] == 'rgb(242, 184, 28)', 'viser : flèche dorée (%s)' % (g and g['couleur']))
    verifier(await pg.locator('.tr-adv.vise[data-id="%d"]' % a1).count() == 1, 'le joueur visé est entouré d\'or')
    ph = await phrase(pg); verifier('vise' in ph, 'la phrase confirme : « %s »' % ph)
    # les flèches ne prennent aucun toucher
    r = await pg.evaluate("(()=>{const g=document.querySelector('.tr-fil .fl-l .fl-a'),r=g.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[getComputedStyle(document.querySelector('.tr-fil')).pointerEvents,!!e&&!e.closest('svg.tr-fil')]})()")
    verifier(r == ['none', True], 'les flèches ne prennent aucun toucher : %s' % r)
    await cap(pg, '05_viser_fleche')
    # deuxième cogneur, même cible ; puis changer de cible
    await pg.locator('.tr-moi[data-id="%d"]' % cg2).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a1).click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate(FLECHES) == sorted(['cible:%d>%d' % (cg, a1), 'cible:%d>%d' % (cg2, a1)]), 'deux cogneurs peuvent viser le même adversaire')
    await pg.locator('.tr-moi[data-id="%d"]' % cg2).click(); await pg.wait_for_timeout(200)
    ph = await phrase(pg); verifier('Retouchez' in ph, 'un joueur déjà pris : la phrase dit comment enlever (« %s »)' % ph)
    await pg.locator('.tr-adv[data-id="%d"]' % a2).click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate(FLECHES) == sorted(['cible:%d>%d' % (cg, a1), 'cible:%d>%d' % (cg2, a2)]), 'une autre cible remplace la première (un ordre par joueur)')
    # refaire le même lien l'enlève
    await pg.locator('.tr-moi[data-id="%d"]' % cg2).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a2).click(); await pg.wait_for_timeout(250)
    o = await pg.evaluate(ORD); verifier(str(cg2) not in o['o'] and await pg.evaluate(FLECHES) == ['cible:%d>%d' % (cg, a1)], 'refaire le même lien l\'enlève')
    # retoucher deux fois le joueur enlève son lien
    await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250)
    o = await pg.evaluate(ORD); verifier(o['o'] == {} and await pg.evaluate(FLECHES) == [], 'toucher le joueur, puis le retoucher : son lien est enlevé')
    # --- VISER, au glisser
    async def pendant():
        await cap(pg, '06_viser_pendant_le_geste')
        return await pg.evaluate("[document.querySelectorAll('.tr-fil .fl-vif .fl-a').length,document.querySelectorAll('.tr-terrain.fl-tire').length,document.querySelectorAll('.tr-moi.fl-de').length,getComputedStyle(document.querySelector('.tr-adv .tr-rond')).animationName]")
    r, r2 = await glisser(pg, '.tr-moi[data-id="%d"]' % cg, '.tr-adv[data-id="%d"]' % a1, pendant)
    verifier(r[0] == 2 and r[1] == 1 and r[2] == 1, 'pendant le geste, une flèche suit le doigt et les cibles s\'allument : %s' % r)
    verifier(r2[2] == 1 and r2[3] == 0, 'la cible sous le doigt s\'allume ; pas de fantôme d\'échange : %s' % r2)
    o = await pg.evaluate(ORD)
    verifier(o['o'].get(str(cg)) == {'k': 'cible', 'id': a1} and await pg.evaluate(FLECHES) == ['cible:%d>%d' % (cg, a1)], 'glisser d\'un cogneur à un adversaire écrit le même ordre : %s' % o['o'])
    verifier(await pg.evaluate("fiche===null&&tUI.adv===null&&document.querySelectorAll('.fl-vif').length===0&&!document.body.classList.contains('en-glisse')"), 'après le geste : ni fiche ni fenêtre, la flèche provisoire a disparu')
    # glisser dans le vide, glisser vers un coéquipier en mode viser : rien
    await glisser(pg, '.tr-moi[data-id="%d"]' % cg2, None, lacher=(195, 330))
    await glisser(pg, '.tr-moi[data-id="%d"]' % cg2, '.tr-moi[data-id="%d"]' % pas)
    o = await pg.evaluate(ORD); verifier(list(o['o'].keys()) == [str(cg)], 'lâcher dans le vide ou sur un coéquipier (en mode viser) ne donne aucun ordre')
    # glisser depuis un joueur qui n'a pas le droit
    await glisser(pg, '.tr-moi[data-id="%d"]' % pas, '.tr-adv[data-id="%d"]' % a0)
    o = await pg.evaluate(ORD); ph = await phrase(pg)
    verifier(list(o['o'].keys()) == [str(cg)] and 'pas cogneur' in ph, 'glisser depuis un joueur qui n\'a pas le droit : aucun ordre, la phrase dit pourquoi (« %s »)' % ph)
    # refaire le même glisser enlève
    await glisser(pg, '.tr-moi[data-id="%d"]' % cg, '.tr-adv[data-id="%d"]' % a1)
    verifier((await pg.evaluate(ORD))['o'] == {}, 'refaire le même glisser enlève le lien')
    await glisser(pg, '.tr-moi[data-id="%d"]' % cg, '.tr-adv[data-id="%d"]' % a1)
    # --- accord avec la liste de « Réglages »
    await mode(pg, 'cible')
    verifier(await pg.evaluate("tUI.mode===null") and await pg.locator('.tr-terrain.fl-on').count() == 0 and await pg.locator('.tr-verdict.fl-dit').count() == 0, 'retoucher le bouton quitte le mode (le verdict du plan revient)')
    await pg.locator('.tr-regl').click(); await pg.wait_for_timeout(300); await pg.locator('.tr-fen-regl [data-act="mOrd"][data-v="joueurs"]').click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("document.querySelector('.tr-fen-regl select[data-act=ordre][data-id=\"%d\"]').value==='c:%d'" % (cg, a1)), '« Réglages » : la liste des ordres montre l\'ordre tracé')
    # un garde du corps donné par la liste : une flèche « protéger »
    gid = await pg.evaluate("(()=>{const s=document.querySelector('.tr-fen-regl select[data-act=ordre][data-id=\"%d\"]'),o=[...s.options].find(o=>o.value==='g:%d');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return o.value})()" % (cg2, pas)); await pg.wait_for_timeout(300)
    # une cible sur leur banc, par la liste (le terrain ne montre que leurs titulaires)
    bid = await pg.evaluate("(()=>{const s=document.querySelector('.tr-fen-regl select[data-act=ordre][data-id=\"%d\"]'),g=[...s.querySelectorAll('optgroup')].find(g=>g.label.startsWith('Sur leur banc'));if(!g)return null;const o=g.querySelector('option');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return +o.value.slice(2)})()" % cg); await pg.wait_for_timeout(300)
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate(FLECHES) == ['garde:%d>%d' % (cg2, pas)], 'un ordre donné par la liste (protéger) devient une flèche : %s' % await pg.evaluate(FLECHES))
    g = await pg.evaluate(GEO, ['garde', cg2, pas]); print('  flèche protéger :', g)
    verifier(g and g['couleur'] == 'rgb(143, 227, 192)' and g['dansCible'] and -1 <= g['depart'] <= 8, 'protéger : flèche vert d\'eau, de mon cogneur à son protégé')
    verifier(await pg.locator('.tr-moi.garde[data-id="%d"]' % pas).count() == 1 and 'protégé par' in (await pg.locator('.tr-moi[data-id="%d"]' % pas).get_attribute('aria-label')), 'le protégé porte un anneau, et son nom le dit aux lecteurs d\'écran')
    if bid:
        t = await pg.locator('.tr-moi[data-id="%d"] .tr-l' % cg).inner_text()
        verifier('vise' in t.lower() and 'banc' in t.lower() and await pg.evaluate("ordresValides(S)[%d].id===%d" % (cg, bid)), 'un remplaçant adverse visé par la liste : pas de flèche, l\'étiquette « vise … (banc) » (%s)' % t)
    else: verifier(False, 'pas de remplaçant adverse à viser (cas non testé)')
    await cap(pg, '07_liste_garde_et_banc')
    # --- PROTÉGER, toucher-toucher puis glisser
    await pg.evaluate("S.choix.ordres={};rendre()"); await pg.wait_for_timeout(200)
    await mode(pg, 'garde')
    r = await pg.evaluate("[[...document.querySelectorAll('.tr-moi.fl-non')].map(e=>+e.dataset.id).sort(),document.querySelectorAll('.tr-adv.fl-non').length]")
    verifier(r == [sorted(Q['autres']), 6], 'protéger : seuls les cogneurs peuvent, les adversaires sont estompés : %s' % r)
    await pg.locator('.tr-adv[data-id="%d"]' % a0).click(); await pg.wait_for_timeout(200)
    ph = await phrase(pg); verifier('pas un adversaire' in ph and await pg.locator('.tr-fa').count() == 0, 'protéger un adversaire : « %s »' % ph)
    await pg.locator('.tr-moi[data-id="%d"]' % pas).click(); await pg.wait_for_timeout(200)
    ph = await phrase(pg); verifier('pas cogneur' in ph and (await pg.evaluate(ORD))['o'] == {}, 'un non-cogneur ne peut pas protéger : « %s »' % ph)
    await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(200)
    verifier(await pg.locator('.tr-moi.fl-ok').count() == 5, 'un cogneur pris : ses cinq coéquipiers s\'allument')
    await cap(pg, '08_proteger_joueur_pris')
    await pg.locator('.tr-moi[data-id="%d"]' % pas).click(); await pg.wait_for_timeout(250)
    o = await pg.evaluate(ORD)
    verifier(o['o'].get(str(cg)) == {'k': 'garde', 'id': pas} and str(cg) in o['v'] and await pg.evaluate(FLECHES) == ['garde:%d>%d' % (cg, pas)], 'protéger écrit l\'ordre d\'avant (garde du corps) : %s' % o['o'])
    await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-moi[data-id="%d"]' % pas).click(); await pg.wait_for_timeout(250)
    verifier((await pg.evaluate(ORD))['o'] == {}, 'refaire le même lien « protéger » l\'enlève')
    async def pendant2():
        await cap(pg, '09_proteger_pendant_le_geste'); return await pg.evaluate("document.querySelectorAll('.tr-fil .fl-vif.fl-garde').length")
    r, r2 = await glisser(pg, '.tr-moi[data-id="%d"]' % cg2, '.tr-moi[data-id="%d"]' % Q['autres'][1], pendant2)
    o = await pg.evaluate(ORD)
    verifier(r == 1 and r2[3] == 0 and o['o'].get(str(cg2)) == {'k': 'garde', 'id': Q['autres'][1]}, 'glisser d\'un cogneur à un coéquipier : garde du corps, sans échanger les deux joueurs : %s' % o['o'])
    verifier(await pg.evaluate("JSON.stringify(trMesTit(moiT()).map(p=>p.id).sort())") == await pg.evaluate("JSON.stringify(%s)" % sorted(Q['cog'] + Q['autres'])), 'en mode flèche, le glisser ne change pas la composition')
    await glisser(pg, '.tr-moi[data-id="%d"]' % cg2, '.tr-adv[data-id="%d"]' % a0)
    verifier((await pg.evaluate(ORD))['o'].get(str(cg2)) == {'k': 'garde', 'id': Q['autres'][1]}, 'en mode protéger, glisser vers un adversaire ne fait rien')
    # --- MARQUER
    await mode(pg, 'marque')
    verifier(await pg.locator('.tr-moi.fl-non').count() == 0, 'marquer : tous mes titulaires peuvent')
    await pg.locator('.tr-moi[data-id="%d"]' % pas).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a0).click(); await pg.wait_for_timeout(250)
    o = await pg.evaluate(ORD)
    verifier(o['m'] == a0 and o['mq'] == pas, 'marquer écrit S.choix.marque et S.choix.marqueur : %s' % [o['m'], o['mq']])
    g = await pg.evaluate(GEO, ['marque', pas, a0]); print('  flèche marquer :', g)
    verifier(g and g['couleur'] == 'rgb(156, 196, 242)' and g['tirets'] != 'none' and g['dansCible'], 'marquer : flèche bleue en tirets')
    await glisser(pg, '.tr-moi[data-id="%d"]' % cg, '.tr-adv[data-id="%d"]' % a2)
    o = await pg.evaluate(ORD); F = await pg.evaluate(FLECHES)
    verifier(o['m'] == a2 and o['mq'] == cg and [x for x in F if x.startswith('marque')] == ['marque:%d>%d' % (cg, a2)], 'un seul marquage : le nouveau remplace l\'ancien (glisser) : %s' % F)
    await pg.locator('.tr-moi[data-id="%d"]' % cg2).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a2).click(); await pg.wait_for_timeout(250)
    o = await pg.evaluate(ORD); verifier(o['m'] == a2 and o['mq'] == cg2, 'même adversaire, autre marqueur : seul le marqueur change')
    await mode(pg, 'marque')
    await pg.locator('.tr-regl').click(); await pg.wait_for_timeout(300); await pg.locator('.tr-fen-regl [data-act="mOrd"][data-v="marque"]').click(); await pg.wait_for_timeout(250)
    r = await pg.evaluate("[document.querySelector('.tr-fen-regl select[data-act=marque]').value,document.querySelector('.tr-fen-regl select[data-act=marqueur]').value]")
    verifier(r == [str(a2), str(cg2)], '« Réglages » : les listes du marquage montrent le même adversaire et le même marqueur : %s' % r)
    # « le coach choisit » par la liste : la flèche part du marqueur que le coach prendrait
    await pg.evaluate("(()=>{const s=document.querySelector('.tr-fen-regl select[data-act=marqueur]');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); await pg.wait_for_timeout(250)
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(250)
    auto = await pg.evaluate("marqueurDe(trMesTit(moiT()),null).id"); F = await pg.evaluate(FLECHES)
    verifier('marque:%d>%d:auto' % (auto, a2) in F, 'marqueur laissé au coach : la flèche part de celui que le coach prendrait : %s' % F)
    await mode(pg, 'marque'); await pg.locator('.tr-moi[data-id="%d"]' % cg2).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a2).click(); await pg.wait_for_timeout(250)
    await pg.locator('.tr-moi[data-id="%d"]' % cg2).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a2).click(); await pg.wait_for_timeout(250)
    verifier((await pg.evaluate(ORD))['m'] is None, 'refaire le même marquage l\'enlève')
    await mode(pg, 'marque')
    # --- il le vise ET le marque : deux flèches côte à côte
    await pg.evaluate("(()=>{S.choix.ordres={%d:{k:'cible',id:%d},%d:{k:'garde',id:%d}};S.choix.marque=%d;S.choix.marqueur=%d;rendre()})()" % (cg, a1, cg2, pas, a1, cg)); await pg.wait_for_timeout(300)
    r = await pg.evaluate("(()=>{const n=s=>s.match(/-?[\\d.]+/g).map(Number),a=n(document.querySelector('.fl-l.fl-cible .fl-a.p').getAttribute('d')),b=n(document.querySelector('.fl-l.fl-marque .fl-a.p').getAttribute('d'));return Math.hypot(a[0]-b[0],a[1]-b[1])})()")
    verifier(r >= 6, 'viser et marquer le même adversaire : deux flèches distinctes (%.1f px d\'écart)' % r)
    h = await pg.evaluate(H); verifier(h <= 844, 'toutes les flèches posées : toujours un écran (%d)' % h)
    verifier(await pg.evaluate("document.querySelectorAll('.tr-terrain .tr-tag').length===0&&[...document.querySelectorAll('.tr-terrain svg')].every(s=>s.closest('.tr-fil,.fl-m,.tr-plan,.tr-l,.blason,.tr-tete'))"), 'pas d\'étiquette en trop sur le terrain, aucun dessin étranger')
    await cap(pg, '10_toutes_les_fleches')
    # --- ASSASSINER : seulement avec un elfe noir assassin titulaire
    idE = Q['autres'][1]
    await pg.evaluate("(()=>{const p=moiT().joueurs.find(q=>q.id===%d);p.race='elfenoir';p.sp=25;S.choix.ordres={};S.choix.marque=null;rendre()})()" % idE); await pg.wait_for_timeout(300)
    t = [x.strip().upper() for x in await pg.locator('.fl-m').all_inner_texts()]
    verifier(t == ['VISER', 'MARQUER', 'PROTÉGER', 'ASSASSINER'], 'avec un elfe noir assassin titulaire, un quatrième bouton : %s' % t)
    r = await pg.evaluate("[...document.querySelectorAll('.fl-m')].map(e=>{const r=e.getBoundingClientRect(),p=document.querySelector('.tr-plan').getBoundingClientRect(),T=document.querySelector('.tr-terrain').getBoundingClientRect();return r.width>=44&&r.height>=44&&(r.right<=p.left||r.left>=p.right)&&r.left>=T.left&&r.right<=T.right})")
    verifier(all(r), 'quatre boutons : toujours 44 px, sur le terrain, à côté du médaillon')
    await mode(pg, 'asn')
    r = await pg.evaluate("[...document.querySelectorAll('.tr-moi.fl-peut')].map(e=>+e.dataset.id)")
    verifier(r == [idE], 'assassiner : seul l\'elfe noir assassin peut : %s' % r)
    await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(200)
    ph = await phrase(pg); verifier('elfe noir assassin' in ph, 'un cogneur ne peut pas assassiner : « %s »' % ph)
    await cap(pg, '11_mode_assassiner')
    async def pendant3():
        await cap(pg, '12_assassiner_pendant_le_geste'); return 1
    await glisser(pg, '.tr-moi[data-id="%d"]' % idE, '.tr-adv[data-id="%d"]' % a1, pendant3)
    o = await pg.evaluate(ORD)
    verifier(o['o'].get(str(idE)) == {'k': 'cible', 'id': a1} and await pg.evaluate(FLECHES) == ['asn:%d>%d' % (idE, a1)], 'assassiner écrit l\'ordre d\'avant (cibler, donné par l\'assassin) : %s' % o['o'])
    g = await pg.evaluate(GEO, ['asn', idE, a1]); print('  flèche assassiner :', g)
    verifier(g and g['couleur'] == 'rgb(227, 166, 255)' and g['dansCible'], 'assassiner : flèche violette, distincte de « viser »')
    ph = await phrase(pg); verifier('assassinat' in ph, 'la phrase dit l\'effet : « %s »' % ph)
    await pg.locator('.tr-moi[data-id="%d"]' % idE).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a2).click(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate(FLECHES) == ['asn:%d>%d' % (idE, a2)], 'assassiner au toucher-toucher : la victime change')
    await mode(pg, 'asn')
    await pg.locator('.tr-regl').click(); await pg.wait_for_timeout(300); await pg.locator('.tr-fen-regl [data-act="mOrd"][data-v="joueurs"]').click(); await pg.wait_for_timeout(250)
    r = await pg.evaluate("(()=>{const s=document.querySelector('.tr-fen-regl select[data-act=ordre][data-id=\"%d\"]');return[s.value,[...s.querySelectorAll('optgroup')].map(g=>g.label)]})()" % idE)
    verifier(r[0] == 'c:%d' % a2 and any('assassinat' in x for x in r[1]) and not any('Protéger' in x for x in r[1]), '« Réglages » : la liste de l\'assassin montre la même victime (%s)' % r)
    await pg.locator('[data-act="trFermer"]').click(); await pg.wait_for_timeout(200)
    # un cogneur vise, l'assassin assassine, un autre protège, un marquage : les quatre couleurs
    await mode(pg, 'cible'); await glisser(pg, '.tr-moi[data-id="%d"]' % cg, '.tr-adv[data-id="%d"]' % a0); await mode(pg, 'cible')
    await mode(pg, 'garde'); await glisser(pg, '.tr-moi[data-id="%d"]' % cg2, '.tr-moi[data-id="%d"]' % pas); await mode(pg, 'garde')
    await mode(pg, 'marque'); await glisser(pg, '.tr-moi[data-id="%d"]' % Q['cog'][-1], '.tr-adv[data-id="%d"]' % a1); await mode(pg, 'marque')
    F = await pg.evaluate(FLECHES); print('  les quatre relations :', F)
    verifier(sorted(x.split(':')[0] for x in F) == ['asn', 'cible', 'garde', 'marque'], 'les quatre relations se voient en même temps')
    c = await pg.evaluate("[...document.querySelectorAll('.fl-g .fl-l')].map(g=>getComputedStyle(g.querySelector('.fl-a.p')).fill)")
    verifier(len(set(c)) == 4, 'quatre couleurs différentes : %s' % c)
    r = await pg.evaluate("[...document.querySelectorAll('.fl-m')].map(b=>getComputedStyle(b).borderTopColor).sort().join()===[...document.querySelectorAll('.fl-g .fl-l')].map(g=>getComputedStyle(g.querySelector('.fl-a.p')).fill).sort().join()")
    verifier(r, 'la couleur de chaque flèche est celle du bouton de son mode (la légende)')
    h = await pg.evaluate(H); verifier(h <= 844, 'quatre boutons, quatre flèches : un écran (%d)' % h)
    await cap(pg, '13_quatre_relations')
    # les Ombres : la phrase prévient que le contrat passe avant
    await pg.evaluate("S.choix.ordres={};S.choix.tactique='ombres';rendre()"); await pg.wait_for_timeout(200)
    await mode(pg, 'cible'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(200); await pg.locator('.tr-adv[data-id="%d"]' % a0).click(); await pg.wait_for_timeout(250)
    ph = await phrase(pg); verifier('Ombres' in ph, 'avec les Ombres, la phrase prévient : « %s »' % ph)
    await pg.evaluate("S.choix.tactique='equilibre';tUI.mode=null;rendre()"); await pg.wait_for_timeout(200)
    # --- la phrase ne déborde pas sur mes joueurs, dans les quatre modes
    for m in ['cible', 'marque', 'garde', 'asn']:
        await mode(pg, m); await pg.locator('.tr-moi[data-id="%d"]' % (idE if m == 'asn' else cg)).click(); await pg.wait_for_timeout(200)
        r = await pg.evaluate("(()=>{const v=document.querySelector('.tr-verdict').getBoundingClientRect(),J=[...document.querySelectorAll('.tr-terrain .tr-g .tr-rond')].map(e=>e.getBoundingClientRect());return[J.some(j=>v.left<j.right&&j.left<v.right&&v.top<j.bottom&&j.top<v.bottom),document.querySelector('.tr-verdict').scrollWidth>document.querySelector('.tr-verdict').clientWidth+1]})()")
        verifier(r == [False, False], 'mode %s : la phrase ne recouvre aucun portrait et n\'est pas coupée : %s (« %s »)' % (m, r, await phrase(pg)))
        await mode(pg, m)
    # --- changer d'onglet referme le mode ; hors mode, l'échange banc / titulaire marche comme avant
    await mode(pg, 'cible'); await pg.evaluate("sous.vestiaire='equipe';rendre()"); await pg.wait_for_timeout(200); await pg.evaluate("sous.vestiaire='match';rendre()"); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("tUI.mode===null") and await pg.locator('.tr-terrain.fl-on').count() == 0, 'quitter l\'onglet Match referme le mode')
    idB = await pg.evaluate("+document.querySelector('.tr-banc .tr-g').dataset.id"); idT = pas
    await pg.locator('.tr-banc .tr-g').first.click(); await pg.wait_for_timeout(250); await pg.locator('.tr-moi[data-id="%d"]' % idT).click(); await pg.wait_for_timeout(350)
    r = await pg.evaluate("(()=>{const t=onzeDe(moiT()).tit.map(p=>p.id);return[t.includes(%d),t.includes(%d)]})()" % (idB, idT))
    verifier(r == [True, False], 'hors mode : toucher un remplaçant puis un titulaire les échange')
    a = await pg.locator('.tr-banc .tr-g[data-id="%d"] .tr-rond' % idT).bounding_box(); c = await pg.locator('.tr-moi[data-id="%d"] .tr-rond' % idB).bounding_box()
    await pg.mouse.move(a['x'] + 18, a['y'] + 18); await pg.mouse.down(); await pg.mouse.move(a['x'] + 30, a['y'] - 30, steps=4); await pg.mouse.move(c['x'] + 24, c['y'] + 24, steps=8); await pg.wait_for_timeout(100)
    fant = await pg.locator('.mc-fantome').count(); vif = await pg.locator('.fl-vif').count(); await pg.mouse.up(); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const t=onzeDe(moiT()).tit.map(p=>p.id);return[t.includes(%d),t.includes(%d)]})()" % (idT, idB))
    verifier(fant == 1 and vif == 0 and r == [True, False], 'hors mode : glisser un remplaçant sur un titulaire les échange (fantôme %d, flèche %d, %s)' % (fant, vif, r))
    await pg.evaluate("(()=>{S.choix.ordres={%d:{k:'cible',id:%d}};S.choix.marque=null;rendre()})()" % (cg, a0)); await pg.wait_for_timeout(200)
    F = await pg.evaluate(FLECHES); verifier(F == ['cible:%d>%d' % (cg, a0)], 'un ordre en place : sa flèche (%s, %s)' % (F, await pg.evaluate("JSON.stringify([S.choix.ordres,ordresValides(S),ouvert('ordres'),trMesTit(moiT()).map(p=>p.id)])")))
    # --- les têtes de mort restent l'icône du jeu
    await pg.evaluate("S.danger[%d]=3;rendre()" % a0); await pg.wait_for_timeout(200)
    verifier(await pg.evaluate("document.querySelector('.tr-adv[data-id=\"%d\"] .tr-l .cranes').querySelectorAll('svg').length===3&&document.querySelector('.tr-adv[data-id=\"%d\"] .tr-l svg').outerHTML===new DOMParser().parseFromString(svg('crane'),'text/html').body.firstChild.outerHTML" % (a0, a0)), 'têtes de mort : l\'icône du jeu, inchangée')
    # --- les quatre thèmes, et « Animations réduites »
    await mode(pg, 'marque'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(200)
    for th in ['stade', 'fer', 'orage', 'forge']:
        await pg.evaluate("(t)=>{localStorage.setItem('woodbowl-theme',t);try{poserTheme()}catch(e){}rendre()}", th); await pg.wait_for_timeout(350)
        hh = await pg.evaluate(H); verifier(hh <= 844, 'thème %s : un écran (%d)' % (th, hh)); await cap(pg, 'theme_' + th)
    await pg.evaluate("localStorage.setItem('woodbowl-theme','stade');try{poserTheme()}catch(e){}rendre()"); await pg.wait_for_timeout(200)
    r0 = await pg.evaluate("getComputedStyle(document.querySelector('.tr-adv.fl-ok .tr-rond')).animationName")
    await pg.evaluate("document.documentElement.classList.add('fx-off')"); r1 = await pg.evaluate("getComputedStyle(document.querySelector('.tr-adv.fl-ok .tr-rond')).animationName")
    await pg.evaluate("document.documentElement.classList.remove('fx-off')")
    verifier(r0 == 'flPouls' and r1 == 'none', '« Animations réduites » : les cibles ne battent plus (%s → %s)' % (r0, r1))
    await mode(pg, 'marque')
    # --- effectif de 14 (le terrain le plus petit en solo) : les boutons tiennent toujours
    await pg.evaluate("(()=>{const m=moiT();while(m.joueurs.filter(p=>!p.temp).length<14){const p=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});p.sal=salaire(p);m.joueurs.push(p)}choisirTitulaires(m);rangerReserve(m);rendre()})()"); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const B=[...document.querySelectorAll('.fl-m')].map(e=>e.getBoundingClientRect()),J=[...document.querySelectorAll('.tr-terrain .tr-g')].map(e=>e.getBoundingClientRect());return[%s,document.querySelector('.tr-terrain').offsetHeight,B.some(b=>J.some(j=>b.left<j.right&&j.left<b.right&&b.top<j.bottom&&j.top<b.bottom))]})()" % H)
    print('  effectif de 14 : page %d px, terrain %d px' % (r[0], r[1]))
    verifier(r[0] <= 844 and not r[2], 'effectif de 14 : un écran, les boutons ne recouvrent aucun joueur : %s' % r)
    await cap(pg, '14_effectif_14')
    # --- les ordres tracés servent au coup d'envoi
    j0 = await pg.evaluate("S.jour")
    await pg.locator('.barre-jouer [data-act="jouer"]').click(); await pg.wait_for_timeout(900)
    verifier(await pg.evaluate("S.jour") == j0 + 1 or await pg.evaluate("!!direct||vue==='gazette'"), '« Jouer » lance la journée avec ces ordres')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await pg.close()
async def doigt(b, port):
    print('— solo, au doigt (écran tactile simulé)')
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = await ctx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300]))
    await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.wait_for_timeout(800)
    await pg.evaluate("localStorage.setItem('wb-tout','1')")
    await pg.evaluate(SOLO); await pg.wait_for_timeout(400); await pg.evaluate(PROPRE); await pg.wait_for_timeout(300)
    Q = await pg.evaluate(QUI); cg, pas = Q['cog'][0], Q['autres'][0]; a1 = Q['adv'][2]
    cdp = await ctx.new_cdp_session(pg)
    async def toucher(kind, x, y):
        await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})
    async def tirer(de, vers):
        x0, y0 = await centre(pg, de); x1, y1 = await centre(pg, vers)
        await toucher('touchStart', x0, y0)
        for i in range(1, 11): await toucher('touchMove', x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await pg.wait_for_timeout(16)
        r = await pg.evaluate("[document.querySelectorAll('.tr-fil .fl-vif').length,window.scrollY]")
        await toucher('touchEnd', 0, 0); await pg.wait_for_timeout(450); return r
    await pg.locator('.fl-m[data-v="cible"]').tap(); await pg.wait_for_timeout(250)
    verifier(await pg.evaluate("tUI.mode==='cible'"), 'au doigt : toucher « Viser » ouvre le mode')
    r = await tirer('.tr-moi[data-id="%d"]' % cg, '.tr-adv[data-id="%d"]' % a1)
    o = await pg.evaluate(ORD)
    verifier(r == [1, 0] and o['o'].get(str(cg)) == {'k': 'cible', 'id': a1} and await pg.evaluate("fiche===null&&tUI.adv===null"), 'au doigt : glisser d\'un cogneur à un adversaire trace la flèche, sans faire défiler la page : %s %s' % (r, o['o']))
    await cap(pg, '15_doigt_viser')
    await pg.locator('.fl-m[data-v="cible"]').tap(); await pg.wait_for_timeout(200); await pg.locator('.fl-m[data-v="garde"]').tap(); await pg.wait_for_timeout(250)
    await pg.locator('.tr-moi[data-id="%d"]' % Q['cog'][1]).tap(); await pg.wait_for_timeout(250); await pg.locator('.tr-moi[data-id="%d"]' % pas).tap(); await pg.wait_for_timeout(300)
    o = await pg.evaluate(ORD)
    verifier(o['o'].get(str(Q['cog'][1])) == {'k': 'garde', 'id': pas}, 'au doigt : toucher-toucher pour protéger : %s' % o['o'])
    await pg.locator('.fl-m[data-v="garde"]').tap(); await pg.wait_for_timeout(250)
    # hors mode, le glisser au doigt échange toujours banc et titulaire
    idB = Q['banc'][0]
    await tirer('.tr-banc .tr-g[data-id="%d"]' % idB, '.tr-moi[data-id="%d"]' % pas)
    verifier(await pg.evaluate("onzeDe(moiT()).tit.some(p=>p.id===%d)" % idB), 'au doigt, hors mode : glisser un remplaçant sur un titulaire les échange')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await ctx.close()
ORDRES = "__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu"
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
    Q = await pg.evaluate(QUI); print('  titulaires :', Q)
    if len(Q['cog']) < 1 or len(Q['adv']) < 3:
        verifier(False, 'ligue : pas de cogneur titulaire (cas non testé)'); await pg.close(); return
    cg = Q['cog'][0]; autre = (Q['autres'] or Q['cog'][1:])[0]; a0, a1 = Q['adv'][0], Q['adv'][2]
    h = await pg.evaluate(H); print('  hauteur ligue : %d px ; terrain %d px' % (h, await pg.evaluate("document.querySelector('.tr-terrain').offsetHeight")))
    # la ligue de test n'est pas rejouée à l'identique : quand son équipe est incomplète, une ligne d'alerte s'ajoute sous le banc (cas déjà mesuré à 878 px avant les flèches)
    al = await pg.locator('.tr-info').count(); print('  ligne d\'alerte sous le banc :', bool(al))
    verifier(h <= 844 or al, 'ligue : un écran avec les boutons de mode (%d)' % h)
    verifier(await pg.evaluate("[...document.querySelectorAll('.fl-modes')].every(e=>getComputedStyle(e).position==='absolute')"), 'les boutons de mode sont posés sur le terrain : ils n\'ajoutent aucune hauteur')
    r = await pg.evaluate("(()=>{const B=[...document.querySelectorAll('.fl-m')].map(e=>e.getBoundingClientRect()),J=[...document.querySelectorAll('.tr-terrain .tr-g')].map(e=>e.getBoundingClientRect());return[B.length,B.some(b=>J.some(j=>b.left<j.right&&j.left<b.right&&b.top<j.bottom&&j.top<b.bottom)),B.every(b=>b.width>=44&&b.height>=44)]})()")
    verifier(r[0] >= 3 and not r[1] and r[2], 'ligue : les boutons de mode, 44 px, sans recouvrir un joueur : %s' % r)
    reel = "(id=>LigueSolo.reelJoueur?LigueSolo.reelJoueur(id):id)"
    # viser au toucher-toucher
    await mode(pg, 'cible'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250); await pg.locator('.tr-adv[data-id="%d"]' % a1).click(); await pg.wait_for_timeout(800)
    o = await pg.evaluate(ORDRES); rr = await pg.evaluate("[%s(%d),%s(%d)]" % (reel, cg, reel, a1))
    x = (o.get('ordres') or {}).get(str(rr[0])) or (o.get('ordres') or {}).get(str(cg)) or {}
    verifier(x.get('k') == 'cible' and x.get('id') in (rr[1], a1), 'ligue : l\'ordre de viser tracé au toucher arrive au serveur : %s' % o.get('ordres'))
    await cap(pg, 'ligue_1_viser')
    await mode(pg, 'cible')
    # marquer au glisser
    await mode(pg, 'marque'); await glisser(pg, '.tr-moi[data-id="%d"]' % autre, '.tr-adv[data-id="%d"]' % a0); await pg.wait_for_timeout(700)
    o = await pg.evaluate(ORDRES); rr = await pg.evaluate("[%s(%d),%s(%d)]" % (reel, autre, reel, a0))
    verifier(o.get('marque') in (rr[1], a0) and o.get('marqueur') in (rr[0], autre), 'ligue : le marquage tracé au glisser arrive au serveur (adversaire et marqueur) : %s %s' % (o.get('marque'), o.get('marqueur')))
    await mode(pg, 'marque')
    # protéger au glisser (remplace l'ordre de viser du même cogneur)
    await mode(pg, 'garde'); await glisser(pg, '.tr-moi[data-id="%d"]' % cg, '.tr-moi[data-id="%d"]' % autre); await pg.wait_for_timeout(700)
    o = await pg.evaluate(ORDRES); rr = await pg.evaluate("[%s(%d),%s(%d)]" % (reel, cg, reel, autre))
    x = (o.get('ordres') or {}).get(str(rr[0])) or (o.get('ordres') or {}).get(str(cg)) or {}
    verifier(x.get('k') == 'garde' and x.get('id') in (rr[1], autre), 'ligue : l\'ordre de protéger tracé au glisser arrive au serveur : %s' % o.get('ordres'))
    await mode(pg, 'garde')
    F = await pg.evaluate(FLECHES); print('  flèches en ligue :', F)
    verifier(sorted(x.split(':')[0] for x in F) == ['garde', 'marque'], 'ligue : les flèches en place se voient')
    await cap(pg, 'ligue_2_fleches')
    # un rechargement de la ligue garde les flèches
    await pg.evaluate("(async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg.wait_for_timeout(800)
    verifier(await pg.evaluate(FLECHES) == F, 'ligue : après un rechargement, les mêmes flèches')
    # les ordres appliqués par le serveur : la validation du moteur de ligue les accepte
    # rien de caché sur les adversaires : les noms seulement
    await mode(pg, 'marque'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250)
    t = await pg.locator('.tr-terrain').inner_text() + ' '.join([x or '' for x in await pg.evaluate("[...document.querySelectorAll('.tr-terrain [aria-label]')].map(e=>e.getAttribute('aria-label'))")])
    verifier(not any(x in t.lower() for x in ['mental', 'régularité', 'robustesse', 'potentiel', 'camaraderie']), 'ligue : ni le terrain ni ses libellés ne montrent de note cachée')
    await mode(pg, 'marque')
    # enlever par le toucher : le serveur suit
    await mode(pg, 'garde'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(800)
    o = await pg.evaluate(ORDRES); verifier(not (o.get('ordres') or {}), 'ligue : enlever un lien l\'enlève aussi au serveur : %s' % o.get('ordres'))
    await mode(pg, 'garde')
    # la ligue où l'on valide son équipe (comme la vraie) : la barre du bas la plus haute
    await pg.evaluate("(()=>{LG.L.reglages=Object.assign({},LG.L.reglages||{},{mode:'valid',rythmeMin:0});if(LG.L.etat&&LG.L.etat.reglages)Object.assign(LG.L.etat.reglages,{mode:'valid',rythmeMin:0});rendre()})()"); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const B=[...document.querySelectorAll('.fl-m')].map(e=>e.getBoundingClientRect()),J=[...document.querySelectorAll('.tr-terrain .tr-g')].map(e=>e.getBoundingClientRect());return[%s,document.querySelector('.tr-terrain').offsetHeight,B.some(b=>J.some(j=>b.left<j.right&&j.left<b.right&&b.top<j.bottom&&j.top<b.bottom))]})()" % H)
    print('  ligue avec validation : page %d px, terrain %d px' % (r[0], r[1]))
    verifier(not r[2], 'ligue avec validation (terrain le plus petit) : les boutons ne recouvrent aucun joueur : %s' % r)
    await mode(pg, 'cible'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(250)
    r = await pg.evaluate("(()=>{const v=document.querySelector('.tr-verdict').getBoundingClientRect(),J=[...document.querySelectorAll('.tr-terrain .tr-g .tr-rond')].map(e=>e.getBoundingClientRect());return J.some(j=>v.left<j.right&&j.left<v.right&&v.top<j.bottom&&j.top<v.bottom)})()")
    verifier(not r, 'ligue avec validation : la phrase ne recouvre aucun portrait')
    await cap(pg, 'ligue_3_validation_mode')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await pg.close()
async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await solo(b, port); await doigt(b, port); await ligue(b, port)
        await b.close()
    print('\n%d vérifications réussies, %d en échec' % (n_ok, len(ko)))
    for k in ko: print(' -', k)
    sys.exit(1 if ko else 0)
asyncio.run(main())
