# 27/12 (Juju : « un appui long en restant appuyé ») : déplacer les joueurs dans Effectif, avec un VRAI doigt simulé (CDP Input.dispatchTouchEvent) et à la souris.
# Appui long sur la ligne, poignée, défilement normal, échange, zone libre, zone pleine, blessé, flèche sans place puis toucher, ordre et brassard, ligue.
# python3 multijoueur/test_effectif_doigt.py [dossier des captures]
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
SOLO = """()=>{R=graine(7);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;const m=S.teams[0];choisirTitulaires(m);
  for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}while(m.joueurs.filter(p=>!p.temp).length<14){const p=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});p.sal=salaire(p);m.joueurs.push(p)}
  m.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=Math.max(p.forme,70)});choisirTitulaires(m);rangerReserve(m);S.choix.ordres={};S.choix.marque=null;S.deuils=[];partieId=nouvelId();sauver();ecran='jeu';
  vue='vestiaire';sous.vestiaire='equipe';medNouv.length=0;try{nvxToutOuvrir()}catch(e){}window.scrollTo(0,0);rendre()}"""
Z = "(()=>{const z=k=>[...document.querySelectorAll('.zone-'+k+' .rj[data-id]')].map(e=>+e.dataset.id);return{jeu:z('jeu'),banc:z('banc'),reserve:z('reserve'),fiche}})()"
async def centre(pg, id, ou='nom'):
    s = '.compo-liste .rj[data-id="%d"] ' % id + {'nom': '.rj-nom', 'poignee': '.poignee', 'img': '.rj-img'}[ou]
    await pg.evaluate("(s)=>{const r=document.querySelector(s).getBoundingClientRect();if(r.top<130||r.bottom>innerHeight-170)window.scrollBy(0,r.top-innerHeight/2)}", s); await pg.wait_for_timeout(60)
    b = await pg.locator(s).bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
class Doigt:
    def __init__(s, cdp, pg): s.c = cdp; s.pg = pg
    async def ev(s, t, x=None, y=None): await s.c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if x is None else [{'x': x, 'y': y, 'id': 1}]})
    async def glisser(s, a, fin, attente=420, pas=10, lacher=True):
        x, y = a; await s.ev('touchStart', x, y); await s.pg.wait_for_timeout(attente)
        X, Y = fin
        for i in range(1, pas + 1): await s.ev('touchMove', x + (X - x) * i / pas, y + (Y - y) * i / pas); await s.pg.wait_for_timeout(16)
        await s.pg.wait_for_timeout(60)
        if lacher: await s.ev('touchEnd'); await s.pg.wait_for_timeout(260)
async def pos(pg, id):
    b = await pg.locator('.compo-liste .rj[data-id="%d"]' % id).bounding_box(); return b['x'] + 120, b['y'] + b['height'] / 2
async def doigt(p, port):
    print('— au doigt')
    b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=1)
    pg = await ctx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300]))
    await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.wait_for_timeout(500)
    await pg.evaluate(SOLO); await pg.wait_for_timeout(500)
    D = Doigt(await ctx.new_cdp_session(pg), pg); z = await pg.evaluate(Z)
    verifier(len(z['jeu']) == 6 and len(z['banc']) == 4 and len(z['reserve']) == 4, 'six en jeu, quatre au banc, quatre en réserve (%s)' % z)
    await cap(pg, 'effectif_1')
    r = await pg.evaluate("[...document.querySelectorAll('.compo-liste .poignee:not(.vide)')].map(e=>{const r=e.getBoundingClientRect(),y=r.top+r.height/2,H=[];for(let x=r.left-10;x<r.right+8;x++){const q=document.elementFromPoint(Math.max(0,x),y);if(q===e)H.push(x)}return[H.length,r.height,getComputedStyle(e).touchAction]}).filter((x,i)=>i<5)")
    verifier(all(x[0] >= 43 and x[1] >= 44 and x[2] == 'none' for x in r), 'poignée : une cible de 44 px, touch-action none (%s)' % r[:2])
    # 1. défilement normal : le doigt bouge tout de suite, la page défile, rien n'est pris
    a = await centre(pg, z['banc'][0]); y0 = await pg.evaluate("scrollY"); await D.glisser(a, (a[0], a[1] - 220), attente=20)
    await pg.wait_for_timeout(300); y1 = await pg.evaluate("scrollY")
    verifier(y1 > y0 + 80 and await pg.evaluate(Z) == z, 'un défilement normal fait défiler et ne déplace personne (%d → %d)' % (y0, y1))
    # 2. un toucher court ouvre toujours la fiche
    a = await centre(pg, z['jeu'][1]); await D.ev('touchStart', *a); await pg.wait_for_timeout(60); await D.ev('touchEnd'); await pg.wait_for_timeout(400)
    verifier(await pg.evaluate("fiche") == z['jeu'][1], 'un toucher court ouvre la fiche'); await pg.evaluate("fiche=null;rendre()"); await pg.wait_for_timeout(200)
    # 3. appui long sur le nom, on glisse sur un titulaire : échange
    await pg.evaluate("window.scrollTo(0,200)"); await pg.wait_for_timeout(150)
    B0, J5 = z['banc'][0], z['jeu'][5]; a = await pos(pg, B0); c = await pos(pg, J5); s0 = await pg.evaluate("scrollY")
    await D.glisser(a, c, lacher=False)
    r = await pg.evaluate("[document.querySelectorAll('.fantome-ligne').length,[...document.querySelectorAll('.rj.cible')].map(e=>+e.dataset.id),scrollY]")
    verifier(r[0] == 1 and r[1] == [J5] and r[2] == s0, 'appui long : la ligne se soulève, la cible s\'allume, la page ne défile pas (%s)' % r); await cap(pg, 'effectif_2_glisse')
    await D.ev('touchEnd'); await pg.wait_for_timeout(300); z2 = await pg.evaluate(Z)
    verifier(B0 in z2['jeu'] and J5 in z2['banc'] and len(z2['jeu']) == 6 and z2['fiche'] is None, 'lâcher sur un titulaire : échange, aucune fiche ouverte')
    verifier(await pg.evaluate("String(getSelection())") == '' and await pg.locator('.fantome-ligne').count() == 0, 'ni texte sélectionné, ni ligne fantôme oubliée')
    # 4. par la poignée, tout de suite, vers la zone pleine : échange avec le plus proche
    z = z2; R0 = z['reserve'][0]; await pg.evaluate("document.querySelector('.zone-banc').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(150)
    a = await pg.locator('.compo-liste .rj[data-id="%d"] .poignee' % R0).bounding_box(); t = await pg.locator('.zone-banc .zone-t').bounding_box()
    await D.glisser((a['x'] + a['width'] / 2, a['y'] + a['height'] / 2), (150, t['y'] + 8), attente=10, lacher=False)
    v = await pg.evaluate("[...document.querySelectorAll('.rj.cible')].map(e=>+e.dataset.id)"); await D.ev('touchEnd'); await pg.wait_for_timeout(300); z2 = await pg.evaluate(Z)
    verifier(v == [z['banc'][0]] and R0 in z2['banc'] and z['banc'][0] in z2['reserve'], 'poignée : prise immédiate ; banc plein, lâché sur la zone = échange avec le plus proche (%s)' % v)
    # 5. un titulaire vers un banc qui a une place : il y va, un remplaçant entre d'office et le dit
    await pg.evaluate("(()=>{const m=moiT();m.joueurs=m.joueurs.filter(p=>!p.reserve);const b=zonesMini(m).banc.pop();m.joueurs=m.joueurs.filter(p=>p!==b);window.scrollTo(0,150);rendre()})()"); await pg.wait_for_timeout(200)
    z = await pg.evaluate(Z); J = z['jeu'][3]; a = await pos(pg, J); t = await pg.locator('.zone-banc .zone-t').bounding_box(); await D.glisser(a, (150, t['y'] + 6)); z2 = await pg.evaluate(Z)
    verifier(J in z2['banc'] and len(z2['jeu']) == 6 and await pg.locator('.rj.auto .rj-remp').count() == 1, 'place libre sur le banc : il s\'assoit, un remplaçant entre d\'office (dit sur sa ligne)')
    # 6. un remplaçant vers le terrain à compléter : il prend la place
    z = z2; await pg.evaluate("window.scrollTo(0,190)"); await pg.wait_for_timeout(150); a = await pos(pg, J); await D.glisser(a, (150, 74), lacher=False); await pg.wait_for_timeout(900)
    s1 = await pg.evaluate("scrollY"); t = await pg.locator('.zone-jeu .zone-t').bounding_box(); await D.ev('touchMove', 150, t['y'] + 10); await pg.wait_for_timeout(60); await D.ev('touchEnd'); await pg.wait_for_timeout(300); z2 = await pg.evaluate(Z)
    verifier(s1 < 100, 'près du bord, la page défile toute seule (190 → %d)' % s1)
    verifier(J in z2['jeu'] and await pg.locator('.rj.auto').count() == 0, 'une place à prendre en jeu : lâché sur la zone, il entre')
    # 7. un blessé ne peut pas entrer en jeu, mais change de place entre banc et réserve
    await pg.evaluate("(()=>{const p=zonesMini(moiT()).banc[0];p.blesse=2;window.__b=p.id;window.scrollTo(0,150);rendre()})()"); await pg.wait_for_timeout(200); bl = await pg.evaluate("__b")
    z = await pg.evaluate(Z); a = await pos(pg, bl); c = await pos(pg, z['jeu'][4]); await D.glisser(a, c); z2 = await pg.evaluate(Z)
    verifier(bl not in z2['jeu'] and sorted(z2['jeu']) == sorted(z['jeu']) and 'bless' in await pg.locator('.compo-liste').inner_text(), 'un blessé n\'entre pas en jeu')
    await pg.evaluate("document.querySelector('.zone-reserve').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(150)
    a = await pos(pg, bl); t = await pg.locator('.zone-reserve').bounding_box(); await D.glisser(a, (150, t['y'] + t['height'] / 2)); z2 = await pg.evaluate(Z)
    verifier(bl in z2['reserve'], 'un blessé descend en réserve au doigt')
    # 8. l'ordre de la liste et le brassard
    await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(150); z = await pg.evaluate(Z); a = await pos(pg, z['jeu'][4]); c = await pos(pg, z['jeu'][0]); await D.glisser(a, (c[0], c[1] - 14), pas=20); z2 = await pg.evaluate(Z)
    verifier(z2['jeu'][0] == z['jeu'][4] and await pg.evaluate("moiT().brassard") == z['jeu'][4], 'glissé en tête : il prend le brassard')
    # 9. flèche sans place : on prend, puis on touche l'autre
    await pg.evaluate(SOLO); await pg.wait_for_timeout(300); z = await pg.evaluate(Z)
    await pg.locator('.rj[data-id="%d"] .rj-b' % z['reserve'][1]).tap(); await pg.wait_for_timeout(250)
    verifier(await pg.locator('.rj.pris[data-id="%d"]' % z['reserve'][1]).count() == 1 and 'touchez le joueur' in await pg.locator('.compo-pris').inner_text() and await pg.locator('.rj.offert').count() == 10, 'réserve ▲, banc plein : le joueur est pris, le jeu demande avec qui l\'échanger')
    await cap(pg, 'effectif_3_pris'); await pg.locator('.rj[data-id="%d"] .rj-nom' % z['banc'][2]).tap(); await pg.wait_for_timeout(300); z2 = await pg.evaluate(Z)
    verifier(z['reserve'][1] in z2['banc'] and z['banc'][2] in z2['reserve'] and z2['fiche'] is None and await pg.locator('.compo-pris').count() == 0, 'toucher l\'autre les échange, sans ouvrir de fiche')
    z = z2; await pg.locator('.rj[data-id="%d"] .rj-b' % z['banc'][0]).tap(); await pg.wait_for_timeout(200); await pg.locator('.rj[data-id="%d"] .rj-b' % z['jeu'][5]).tap(); await pg.wait_for_timeout(300); z2 = await pg.evaluate(Z)
    verifier(z['banc'][0] in z2['jeu'] and z['jeu'][5] in z2['banc'], 'banc ▲, terrain plein : même geste')
    await pg.locator('.rj[data-id="%d"] .rj-b' % z2['jeu'][0]).tap(); await pg.wait_for_timeout(200); await pg.locator('[data-act="compoLacher"]').tap(); await pg.wait_for_timeout(200)
    verifier(await pg.evaluate(Z) == z2 and await pg.locator('.compo-pris').count() == 0, '« Annuler » repose le joueur')
    # 10. le menu du téléphone ne sort pas sur un appui long
    verifier(await pg.evaluate("(()=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});document.querySelector('.compo-liste .rj[data-id] .rj-img img').dispatchEvent(e);return e.defaultPrevented})()"), 'pas de menu contextuel sur une ligne')
    await pg.evaluate("window.scrollTo(0,0)"); z = await pg.evaluate(Z); a = await pos(pg, z['jeu'][2]); await D.ev('touchStart', *a); await pg.wait_for_timeout(700); await D.ev('touchEnd'); await pg.wait_for_timeout(300)
    verifier(await pg.evaluate(Z) == z, 'appui long relâché sur place : rien ne change, aucune fiche')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await b.close()
async def souris(p, port):
    print('— à la souris')
    b = await p.chromium.launch(); pg, err = await C.ouvrir_page(b, port); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
    await pg.evaluate("window.scrollTo(0,200)"); await pg.wait_for_timeout(100); z = await pg.evaluate(Z); a = await pos(pg, z['banc'][1]); c = await pos(pg, z['jeu'][4])
    await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(a[0] + 3, a[1] - 12, steps=3); await pg.mouse.move(*c, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300); z2 = await pg.evaluate(Z)
    verifier(z['banc'][1] in z2['jeu'] and z['jeu'][4] in z2['banc'] and z2['fiche'] is None, 'souris : simple glisser sur toute la ligne')
    await pg.locator('.rj[data-id="%d"] .rj-nom' % z2['jeu'][1]).click(); await pg.wait_for_timeout(250); verifier(await pg.evaluate("fiche") == z2['jeu'][1], 'souris : un clic ouvre la fiche')
    verifier(not err, 'aucune erreur dans la page %s' % err[:2]); await b.close()
async def main():
    h, port = C.serveur()
    async with async_playwright() as p: await doigt(p, port); await souris(p, port)
    print('%d vérifications réussies, %d en échec' % (n_ok, len(ko))); [print(' -', k) for k in ko]; sys.exit(1 if ko else 0)
asyncio.run(main())
