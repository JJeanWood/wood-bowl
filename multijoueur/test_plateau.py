# 25/12 (Juju, maquette n° 40 « L'essentiel ») : l'écran des plans EN ORBITES, à l'écran, en 390 × 844, par de vrais touchers. Solo ET ligue.
#   python3 multijoueur/test_plateau.py [dossier du jeu]
# Le plan choisi au centre, ceux qu'il bat sur le cercle vert, ceux qui le battent sur le cercle rouge, les autres estompés ; toucher un médaillon le choisit ;
# toucher le centre ouvre le volet de sa famille (variantes) ; une jauge de maîtrise sans chiffre ; la pause en ligne repliée ; rien ne se perd après un rendu ;
# en ligue, le plan, la variante et la pause partent au serveur. (L'ancien dessin, derrière PLATEAU_ORBITES=false : test_plateau_disques.py.)
import asyncio, sys, os
RAC = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('WB_RACINE', RAC)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
ETAT = "(()=>{const c=document.querySelector('.orbites');if(!c)return null;const L=k=>[...c.querySelectorAll('.orb-n.k-'+k)].map(e=>e.dataset.v).sort();return{centre:L('centre')[0],bat:L('bat'),craint:L('craint'),neutre:L('neutre'),phrase:document.querySelector('.orb-phrase').innerText.replace(/\\s+/g,' ').trim(),volet:!!document.querySelector('.orb-volet'),plan:S.choix.tactique}})()"
ORDRES = "__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu"
async def toucher(pg, sel, attente=550):
    await pg.locator(sel).first.click(); await pg.wait_for_timeout(attente)
async def commun(pg, mode):
    await pg.evaluate("""()=>{const T=moiT(),st=stratDe(T);if(!S.enLigue)['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{st.xp[k]=pctVersXp(90)});nvxToutOuvrir();S.choix.mt=null;mUI.etape='plan';mUI.plan=true;mUI.orbV=false;vue='vestiaire';sous.vestiaire='match';rendre()}""")
    await pg.wait_for_timeout(400)
    if await pg.evaluate("S.choix.tactique") != 'equilibre': await toucher(pg, '.orbites .orb-n[data-v="equilibre"]')
    await toucher(pg, '.orbites .orb-n[data-v="mur"]', 700 if mode == 'ligue' else 550)
    e = await pg.evaluate(ETAT)
    verifier(e and e['centre'] == 'mur' and e['plan'] == 'mur', mode + ' : toucher « Mur » le choisit et le met au centre')
    verifier(e['bat'] == ['contre', 'sol'] and e['craint'] == ['aerien', 'pressing'] and e['neutre'] == ['equilibre'], mode + ' : cercle vert = ceux qu\'il bat (Au sol, Contre), cercle rouge = ceux qui le battent (Pressing, Aérien), Équilibré estompé ' + str([e['bat'], e['craint'], e['neutre']]))
    verifier(e['phrase'].startswith('Le Mur bat le Jeu au sol et la Contre. Il craint ') and 'le Pressing' in e['phrase'] and 'le Jeu aérien' in e['phrase'], mode + ' : la phrase sous le cadre : « ' + e['phrase'] + ' »')
    return e
async def solo(b, port):
    print('— solo')
    pg, erreurs = await ouvrir_page(b, port)
    await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
    await pg.evaluate("(()=>{completerEquipe(moiT());rendre()})()")
    await commun(pg, 'solo')
    d = await pg.evaluate("""(()=>{const c=document.querySelector('.orbites'),r=c.getBoundingClientRect();const N=[...c.querySelectorAll('.orb-n')].map(e=>e.getBoundingClientRect());
      return{vieux:document.querySelectorAll('.m-roue,.disque,.main-dq,.slot,.pl-liens').length,n:N.length,h:Math.round(r.height),w:Math.round(r.width),petit:N.filter(x=>x.width<44||x.height<44).length,dehors:N.filter(x=>x.left<r.left-1||x.right>r.right+1||x.top<r.top-1||x.bottom>r.bottom+1).length,
        cercles:c.querySelectorAll('svg circle').length,jauge:c.querySelectorAll('.k-centre .dq-m').length,chiffre:/[0-9]{2}/.test(c.querySelector('.k-centre .orb-l').childNodes[0].textContent),repere:(c.querySelector('.k-centre .orb-var')||{}).textContent||'',
        img:c.querySelector('.k-centre img')?c.querySelector('.k-centre img').getAttribute('src'):'',rc:Math.round(c.querySelector('.k-centre').getBoundingClientRect().width),rp:Math.round(c.querySelector('.k-bat').getBoundingClientRect().width)}})()""")
    print('   cadre :', d)
    verifier(d['vieux'] == 0, 'plus de roue, de flèches, de disques, de main ni de réceptacle')
    verifier(d['n'] == 6 and d['cercles'] == 2 and d['dehors'] == 0 and d['petit'] == 0, 'six médaillons dans le cadre, deux cercles, tous touchables (44 px au moins)')
    verifier(d['h'] <= 844 - 58 - 190, 'le cadre tient dans un écran avec l\'en-tête et la barre « Jouer » (%d px de haut)' % d['h'])
    verifier('embl/mur' in d['img'] and d['rc'] > d['rp'] * 1.8, 'au centre, le grand médaillon du plan (emblème %s, %d px contre %d)' % (d['img'], d['rc'], d['rp']))
    verifier(d['jauge'] == 1 and not d['chiffre'], 'une seule jauge de maîtrise sous le nom, sans chiffre')
    verifier('variante' in d['repere'], 'un repère discret près du centre : « ' + d['repere'] + ' »')
    # un toucher : animation si « Animations » est activé
    await pg.evaluate("(()=>{window.__anim=0;const o=Element.prototype.animate;Element.prototype.animate=function(k,op){if(this.classList.contains('orb-n'))window.__anim++;return o.call(this,k,op)};return 1})()")  # on compte les glissements lancés (la page peut être lente : getAnimations() les raterait)
    await pg.locator('.orbites .orb-n[data-v="pressing"]').click(); await pg.wait_for_timeout(600)
    anim = await pg.evaluate("window.__anim"); e = await pg.evaluate(ETAT)
    verifier(e['centre'] == 'pressing' and e['bat'] == ['aerien', 'mur'] and e['craint'] == ['contre', 'sol'], 'toucher « Pressing » : il passe au centre et tout se réorganise ' + str([e['bat'], e['craint']]))
    verifier(anim >= 3, 'les médaillons glissent vers leur nouvelle place (%d glissements lancés)' % anim)
    await pg.evaluate("document.documentElement.classList.add('fx-off')")
    await pg.evaluate("window.__anim=0"); await pg.locator('.orbites .orb-n[data-v="equilibre"]').click(); await pg.wait_for_timeout(600)
    anim = await pg.evaluate("window.__anim")
    await pg.evaluate("document.documentElement.classList.remove('fx-off')"); e = await pg.evaluate(ETAT)
    verifier(anim == 0, '« Animations » coupé : aucun glissement')
    verifier(e['centre'] == 'equilibre' and len(e['neutre']) == 5 and not e['bat'] and not e['craint'], 'Équilibré au centre : les cinq autres autour, tous estompés')
    verifier('Équilibré' in e['phrase'], 'sa phrase : « ' + e['phrase'] + ' »')
    # le volet de la famille : toucher le centre
    await toucher(pg, '.orbites .orb-n.k-centre', 300)
    v = await pg.evaluate("(()=>{const V=[...document.querySelectorAll('.orb-volet .orb-v')];return{n:V.length,noms:V.map(b=>b.dataset.v),centre:document.querySelector('.orbites .k-centre').getAttribute('aria-expanded'),plan:S.choix.tactique}})()")
    verifier(v['n'] >= 3 and set(['equilibre', 'lecture', 'chaos']) <= set(v['noms']) and v['centre'] == 'true' and v['plan'] == 'equilibre', 'toucher le centre ouvre le volet de la famille neutre (Équilibré, Lecture, Chaos) sans changer de plan ' + str(v['noms']))
    # une variante jouable ce soir, choisie par le volet
    var = await pg.evaluate("(()=>{const L=tacDispo().filter(k=>SCHEMAS[k]&&ROUE5.includes(FAM_K(k)));return L.length?[L[0],FAM_K(L[0])]:null})()")
    if not var:
        var = await pg.evaluate("(()=>{const T=moiT();T.strat.varLib=(T.strat.varLib||[]);const P=onzeDe(T).tit;for(const k of Object.keys(FAMILLE_V)){if(!SCHEMAS[k]||!ROUE5.includes(FAM_K(k)))continue;if(preuveSig(k,P).every(x=>x[0]))return[k,FAM_K(k)]}return null})()")
    print('   variante jouable ce soir :', var)
    if var:
        await toucher(pg, '.orbites .orb-n[data-v="%s"]' % var[1])
        verifier(not (await pg.evaluate(ETAT))['volet'], 'changer de famille referme le volet')
        await toucher(pg, '.orbites .orb-n.k-centre', 300)
        base = await pg.evaluate(ETAT)
        await toucher(pg, '.orb-volet .orb-v[data-v="%s"]' % var[0])
        e = await pg.evaluate(ETAT)
        verifier(e['plan'] == var[0] and e['centre'] == var[0], 'une variante choisie dans le volet passe au centre (%s)' % var[0])
        verifier(e['bat'] == base['bat'] and e['craint'] == base['craint'], 'ses liens sont ceux de sa famille')
        verifier(e['volet'] and await pg.locator('.orb-volet .orb-v.on[data-v="%s"]' % var[0]).count() == 1, 'le volet reste ouvert, la variante y est marquée')
        verifier(await pg.locator('.orbites .orb-n[data-v="%s"]' % var[1]).count() == 0 and await pg.locator('.orb-volet .orb-v[data-v="%s"]' % var[1]).count() == 1, 'le plan de base de la famille se retrouve dans le volet')
        await toucher(pg, '.orb-volet .orb-v[data-v="%s"]' % var[1]); verifier((await pg.evaluate(ETAT))['centre'] == var[1], 'et on y revient d\'un toucher')
    else: verifier(False, 'aucune variante jouable dans cette partie de test : le choix d\'une variante n\'a pas pu être essayé')
    # une variante pas encore jouable : grisée, avec ce qui manque ; le toucher explique, sans rien changer
    if not (await pg.evaluate(ETAT))['volet']: await toucher(pg, '.orbites .orb-n.k-centre', 300)
    vr = pg.locator('.orb-volet .orb-v.verrou').first
    if await vr.count():
        why = await vr.locator('small').inner_text(); p0 = await pg.evaluate("S.choix.tactique")
        await vr.click(); await pg.wait_for_timeout(300)
        verifier(len(why) > 3 and await pg.evaluate("!!message") and await pg.evaluate("S.choix.tactique") == p0, 'variante fermée : grisée avec la condition qui manque (« %s »), le toucher l\'explique sans rien changer' % why)
        await pg.evaluate("message=null;rendre()")
    # rien ne se perd après un rendu
    y0 = await pg.evaluate("scrollY"); a0 = await pg.evaluate(ETAT)
    await pg.evaluate("rendre();rendre()"); await pg.wait_for_timeout(300)
    a1 = await pg.evaluate(ETAT)
    verifier(a0 == a1 and a1['volet'] and abs(await pg.evaluate("scrollY") - y0) < 3, 'après un rendu : même plan, volet toujours ouvert, écran au même endroit')
    # 25/12 (le terrain) : le plan est dans la fenêtre du médaillon, la ligne « À la pause » dans la fenêtre « Réglages »
    await pg.click('[data-act="trFermer"]'); await pg.wait_for_timeout(200); await pg.click('.tr-regl'); await pg.wait_for_timeout(300)
    await pg.click('details.m-pause>summary'); await pg.wait_for_timeout(200)
    await pg.select_option('details.m-pause select[data-act="mt"][data-v="mene"]', 'contre'); await pg.wait_for_timeout(300)
    await pg.evaluate("rendre();rendre()"); await pg.wait_for_timeout(300)
    pz = await pg.evaluate("[document.querySelector('details.m-pause').open,JSON.stringify(S.choix.mt||{}),document.querySelector('details.m-pause select[data-v=mene]').value]")
    verifier(pz == [True, '{"mene":"contre"}', 'contre'], 'la pause réglée (ligne « À la pause » des Réglages) tient après un rendu ' + str(pz))
    await pg.click('[data-act="trFermer"]'); await pg.wait_for_timeout(200); await pg.click('.tr-plan'); await pg.wait_for_timeout(400)
    a2 = await pg.evaluate(ETAT); verifier(a2 == a1, 'fermer puis rouvrir le plan : même plan, même volet')
    # un seul lien discret sous le cadre
    L = await pg.evaluate("[...document.querySelectorAll('.tr-fen .orb-pied [data-act],.tr-fen .m-et-aide [data-act]')].map(b=>b.dataset.act+':'+(b.dataset.v||''))")
    verifier(L == ['guide:plans'], 'un seul lien sous le cadre (« tout sur les plans ») ' + str(L))
    await toucher(pg, '.orb-pied [data-act="guide"]', 400)
    g = await pg.evaluate("[!!guide,document.body.innerText.includes('qui bat qui'),document.querySelectorAll('.plan-carte').length,document.querySelectorAll('[data-act=carnet]').length]")
    verifier(g[0] and g[1] and g[2] >= 6 and g[3] >= 1, 'il mène à « qui bat qui » (une carte par plan) et à l\'album ' + str(g))
    verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2]); await pg.close()
async def ligue(b, port):
    print('— ligue')
    pg, erreurs = await ouvrir_page(b, port, ligue=True)
    await pg.evaluate("localStorage.setItem('wb-tout','1')"); await entrer_ligue(pg, 3)
    # la maîtrise est posée SUR LE SERVEUR (une maîtrise posée dans la page seule disparaîtrait au premier rafraîchissement)
    await pg.evaluate("""async()=>{const id=LG.L.id,x=await __db.etat(id),E=x.etat;E.teams.filter(T=>T.humain).forEach(T=>{T.strat=T.strat||{xp:{},max:{},carnet:[],vus:[],dec:{},silence:0};['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{T.strat.xp[k]=pctVersXp(90);(T.strat.max=T.strat.max||{})[k]=T.strat.xp[k]})});
      await __db.sauverEtat(id,E,x.rev);await __Jeu.publier(__db,id,E);LG.touche=0;LG.signature='';await ligueRecharger(true)}"""); await pg.wait_for_timeout(500)
    await commun(pg, 'ligue'); await pg.wait_for_timeout(700)
    o = await pg.evaluate(ORDRES); verifier(o['tactique'] == 'mur', 'le plan touché part au serveur avec les ordres (%s)' % o['tactique'])
    await toucher(pg, '.orbites .orb-n.k-centre', 300)
    verifier(await pg.locator('.orb-volet .orb-v').count() >= 1, 'le volet de la famille s\'ouvre en ligue')
    var = await pg.evaluate("(()=>{const L=tacDispo().filter(k=>SCHEMAS[k]&&ROUE5.includes(FAM_K(k)));return L.length?[L[0],FAM_K(L[0])]:null})()")
    print('   variante jouable ce soir :', var)
    if var:
        if var[1] != 'mur': await toucher(pg, '.orbites .orb-n[data-v="%s"]' % var[1], 700); await toucher(pg, '.orbites .orb-n.k-centre', 300)
        await toucher(pg, '.orb-volet .orb-v[data-v="%s"]' % var[0], 900)
        o = await pg.evaluate(ORDRES); verifier(o['tactique'] == var[0], 'une variante choisie par le volet part au serveur (%s)' % o['tactique'])
    else: print('   (aucune variante jouable dans cette ligue de test : envoi d\'une variante non essayé)')
    a0 = await pg.evaluate(ETAT)
    await pg.evaluate("(async()=>{LG.touche=0;await ligueRecharger(true);await new Promise(r=>setTimeout(r,80));await ligueRecharger(false);rendre()})()"); await pg.wait_for_timeout(700)
    a1 = await pg.evaluate(ETAT)
    await pg.click('[data-act="trFermer"]'); await pg.wait_for_timeout(200); await pg.click('.tr-regl'); await pg.wait_for_timeout(300)  # 25/12 (le terrain) : la pause est dans « Réglages »
    await pg.click('details.m-pause>summary'); await pg.wait_for_timeout(200)
    await pg.select_option('details.m-pause select[data-act="mt"][data-v="egal"]', 'pressing'); await pg.wait_for_timeout(900)
    o = await pg.evaluate(ORDRES); verifier((o.get('mt') or {}).get('egal') == 'pressing', 'la pause part au serveur ' + str(o.get('mt')))
    await pg.evaluate("(async()=>{LG.touche=0;await ligueRecharger(true);await new Promise(r=>setTimeout(r,80));await ligueRecharger(false);rendre()})()"); await pg.wait_for_timeout(700)
    pz = await pg.evaluate("[document.querySelector('details.m-pause').open,document.querySelector('details.m-pause select[data-v=egal]').value]")
    verifier(a0 == a1 and pz == [True, 'pressing'], 'après un rafraîchissement du serveur : même plan, même volet, pause conservée ' + str([a1['centre'], a1['volet'], pz]))
    verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2]); await pg.close()
async def main():
    httpd, port = serveur(RAC)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await solo(b, port); await ligue(b, port)
        await b.close()
    print('ÉCHECS : %d' % len(ko) if ko else 'OK : le plan en orbites (solo et ligue)')
    sys.exit(1 if ko else 0)
asyncio.run(main())
