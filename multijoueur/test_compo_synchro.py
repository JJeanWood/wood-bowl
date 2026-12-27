# 27/12 (Juju : « on bouge quelque chose dans Match et dans Effectif c'est plus la même chose ») : la même équipe partout.
# On déplace des joueurs d'un côté puis de l'autre, et on compare CE QUI EST À L'ÉCRAN : terrain, fenêtre « Toute la compo », Effectif ;
# en ligue (l'amie Léa, u2), aussi après l'aller-retour des ordres au serveur, et ce que le serveur alignera vraiment.
# python3 multijoueur/test_compo_synchro.py [dossier des captures]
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
  vue='vestiaire';sous.vestiaire='match';medNouv.length=0;try{nvxToutOuvrir()}catch(e){}rendre()}"""
LIRE = """()=>{const ids=s=>[...document.querySelectorAll(s)].map(e=>+e.dataset.id),va=(s,e)=>{fiche=null;mcSel=null;vue='vestiaire';sous.vestiaire=s;mUI.etape=e||null;deuil=null;rendre()};const v0=[vue,sous.vestiaire,mUI.etape];
  va('match');const T={jeu:ids('.tr-moi'),banc:ids('.tr-banc .tr-b.tr-g'),abs:ids('.tr-banc .tr-abs'),remp:[...document.querySelectorAll('.tr-moi.auto')].map(e=>[+e.dataset.id,e.querySelector('.tr-l').textContent]).sort()};
  va('match','compo');const M={jeu:ids('.mc-jeu .mc-v'),banc:ids('.mc-banc .mc-v'),res:ids('.mc-reserve .mc-v')};
  va('equipe');const E={jeu:ids('.zone-jeu .rj[data-id]'),banc:ids('.zone-banc .rj[data-id]:not(.out)'),abs:ids('.zone-banc .rj.out'),res:ids('.zone-reserve .rj[data-id]'),remp:[...document.querySelectorAll('.zone-jeu .rj.auto')].map(e=>[+e.dataset.id,e.querySelector('.rj-remp').textContent]).sort()};
  [vue,sous.vestiaire,mUI.etape]=v0;rendre();const F=onzeDe(moiT());return{T,M,E,F:{jeu:F.tit.filter(p=>!p.temp).map(p=>p.id),banc:F.reste.filter(p=>!p.temp).map(p=>p.id)}}}"""
async def pareil(pg, quoi):
    r = await pg.evaluate(LIRE); T, M, E, F = r['T'], r['M'], r['E'], r['F']; s = sorted
    ok = s(T['jeu']) == s(M['jeu']) == s(E['jeu']) == s(F['jeu']) and M['jeu'] == E['jeu'] and T['banc'] == M['banc'] == E['banc'] == F['banc'] and M['res'] == E['res'] and s(T['abs']) == s(E['abs']) and T['remp'] == E['remp'] and len(T['jeu']) == 6
    verifier(ok, quoi + ('' if ok else ' : %s' % r)); return r
async def va(pg, s):
    await pg.evaluate("(s)=>{fiche=null;mcSel=null;vue='vestiaire';sous.vestiaire=s;mUI.etape=null;window.scrollTo(0,0);rendre()}", s); await pg.wait_for_timeout(200)
async def ech_match(pg, i, j):
    await va(pg, 'match'); await pg.locator('.tr-banc .tr-b.tr-g').nth(i).click(); await pg.wait_for_timeout(150); await pg.locator('.tr-moi').nth(j).click(); await pg.wait_for_timeout(500)
async def ech_eff(pg, za, i, zb, j):
    await va(pg, 'equipe'); a = pg.locator('.zone-%s .rj[data-id]:not(.out)' % za).nth(i); await a.locator('.rj-b').click(); await pg.wait_for_timeout(200)
    if await pg.locator('.compo-pris').count(): await pg.locator('.zone-%s .rj[data-id]:not(.out)' % zb).nth(j).locator('.rj-nom').click()
    await pg.wait_for_timeout(500)
async def monter(pg, i):
    await va(pg, 'equipe'); L = pg.locator('.zone-jeu .rj[data-id]'); a = await L.nth(i).locator('.poignee').bounding_box(); b = await L.nth(1).bounding_box()
    await pg.mouse.move(a['x'] + 10, a['y'] + 20); await pg.mouse.down(); await pg.mouse.move(a['x'] + 10, b['y'] + 8, steps=10); await pg.mouse.up(); await pg.wait_for_timeout(500)
async def solo(b, port):
    print('— solo'); pg, err = await C.ouvrir_page(b, port); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
    await pareil(pg, 'au départ')
    await ech_match(pg, 1, 2); await pareil(pg, 'échange sur le terrain')
    await ech_eff(pg, 'banc', 0, 'jeu', 3); await pareil(pg, 'échange dans Effectif (▲ puis toucher)')
    await ech_eff(pg, 'reserve', 2, 'banc', 1); await pareil(pg, 'réserve ↔ banc dans Effectif')
    await monter(pg, 4); r = await pareil(pg, 'ordre changé à la main dans Effectif')
    await ech_match(pg, 2, 5); await pareil(pg, 'puis un échange sur le terrain')
    # deux titulaires blessés : les mêmes entrent d'office des deux côtés, avec la même mention
    await pg.evaluate("(()=>{const J=zonesMini(moiT()).jeu;J[1].blesse=2;J[4].suspendu=1;sauver();rendre()})()"); r = await pareil(pg, 'deux titulaires absents')
    verifier(len(r['T']['remp']) == 2 and all(x[1].startswith('remplace ') for x in r['T']['remp']), 'ceux qui entrent d\'office sont titulaires partout, « remplace Untel » (%s)' % r['T']['remp'])
    await va(pg, 'match'); await cap(pg, 'synchro_1_match'); await va(pg, 'equipe'); await cap(pg, 'synchro_2_effectif')
    await ech_match(pg, 0, 0); await pareil(pg, 'échange avec des absents')
    # l'autre qui guérit : jamais sept titulaires
    await pg.evaluate("(()=>{const m=moiT(),X=m.joueurs.filter(p=>p.titulaire&&!dispo(p));zonesMini(m).jeu.forEach(p=>{p.titulaire=true;delete p.auBanc});X.forEach(p=>{p.blesse=0;p.suspendu=0});sauver();rendre()})()")
    r = await pareil(pg, 'les blessés guéris alors que six autres sont titulaires'); verifier(await pg.evaluate("moiT().joueurs.filter(p=>p.titulaire).length") == 6, 'six titulaires, pas huit')
    await pg.evaluate("S=courant(migrer(JSON.parse(JSON.stringify(S))));rendre()"); await pareil(pg, 'après un rechargement de la partie')
    verifier(not err, 'aucune erreur %s' % err[:2]); await pg.close()
ALLER = """async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)}"""
async def ligue(b, port):
    print('— ligue (Léa, u2)'); pg, err = await C.ouvrir_page(b, port, ligue=True); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await C.entrer_ligue(pg, 3, uid='u2')
    # un effectif de 14 chez Léa, au serveur
    await pg.evaluate("""async()=>{const x=await __db.etat(LG.L.id),S1=x.etat;courant(S1);const T=S1.teams.find(t=>t.pseudo==='Léa');T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.mort=false});
      while(T.joueurs.length<14)T.joueurs.push(nouveauJoueur(S1,'nain',0,{poste:['Cogneur','Coureur','Passeur'][T.joueurs.length%3]}));choisirTitulaires(T);if(T.gest)T.gest.deuils=[];await __db.sauverEtat(LG.L.id,S1,x.rev);await __Jeu.publier(__db,LG.L.id,S1);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
    await pg.evaluate("(()=>{try{nvxToutOuvrir()}catch(e){}medNouv.length=0;message=null;deuil=null;(S.deuils||[]).forEach(d=>d.vu=true);rendre()})()"); await pg.wait_for_timeout(500)
    async def aller(quoi):
        r0 = await pareil(pg, 'ligue : ' + quoi); await pg.wait_for_timeout(700); await pg.evaluate(ALLER); await pg.wait_for_timeout(400)
        r1 = await pareil(pg, 'ligue : ' + quoi + ', après l\'aller-retour'); d = {k: (r0[k], r1[k]) for k in ('T', 'M', 'E') if r0[k] != r1[k]}
        verifier(not d, 'ligue : ' + quoi + ' : rien n\'a bougé au rafraîchissement %s' % (d or ''))
        # ce que le serveur alignera avec ces ordres
        s = await pg.evaluate("""async()=>{const x=await __db.etat(LG.L.id),S1=JSON.parse(JSON.stringify(x.etat)),k=S1.teams.findIndex(t=>t.pseudo==='Léa');const o=__B.ordres.filter(q=>q.club_index===k).sort((a,b)=>a.journee-b.journee).pop();
          const L=new Function(window.__SRC+'\\nreturn{appliquerOrdres,onzeDe,courant,rangerReserve}')();L.courant(S1);const T=S1.teams[k];L.appliquerOrdres(S1,T,o.contenu);const F=L.onzeDe(T);return{jeu:F.tit.map(p=>p.id),banc:F.reste.map(p=>p.id),res:T.joueurs.filter(p=>p.reserve&&!p.titulaire).map(p=>p.id)}}""")
        verifier(sorted(s['jeu']) == sorted(r1['T']['jeu']) and s['banc'] == r1['T']['banc'] and s['res'] == r1['E']['res'], 'ligue : ' + quoi + ' : le serveur aligne la même équipe, le même banc, la même réserve (%s | %s)' % (s, r1['E'])); return r1
    await aller('au départ')
    await ech_match(pg, 0, 1); await aller('échange sur le terrain')
    await ech_eff(pg, 'banc', 2, 'jeu', 4); await aller('échange dans Effectif')
    await ech_eff(pg, 'reserve', 0, 'banc', 0); await aller('réserve ↔ banc')
    await monter(pg, 5); await aller('ordre à la main')
    # un geste juste avant un rafraîchissement (les ordres ne sont pas encore partis)
    await va(pg, 'match'); await pg.locator('.tr-banc .tr-b.tr-g').nth(1).click(); await pg.locator('.tr-moi').nth(2).click(); r0 = await pg.evaluate(LIRE); await pg.evaluate(ALLER); r1 = await pg.evaluate(LIRE)
    verifier(r0 == r1, 'ligue : un rafraîchissement tombé juste après un geste ne le défait pas')
    # un titulaire blessé au serveur
    await pg.wait_for_timeout(700); id = (await pg.evaluate("zonesMini(moiT()).jeu[2].id"))
    await pg.evaluate("""async(id)=>{const x=await __db.etat(LG.L.id),S1=x.etat;S1.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.id===id)p.blesse=2}));await __db.sauverEtat(LG.L.id,S1,x.rev);await __Jeu.publier(__db,LG.L.id,S1)}""", id); await pg.evaluate(ALLER); await pg.wait_for_timeout(300)
    r = await aller('un titulaire blessé'); verifier(len(r['T']['remp']) == 1 and r['T']['remp'][0][1].startswith('remplace '), 'ligue : « remplace Untel » (%s)' % r['T']['remp'])
    await ech_match(pg, 0, 3); await aller('échange avec un blessé')
    await va(pg, 'match'); h = await pg.evaluate("[document.documentElement.scrollHeight,document.querySelector('.tr-terrain').offsetHeight,!!document.querySelector('.tr-info')]"); print('  hauteur ligue, un blessé :', h); await cap(pg, 'synchro_3_ligue')
    verifier(h[0] <= 844, 'ligue : un écran (%s)' % h); verifier(not err, 'aucune erreur %s' % err[:2]); await pg.close()
async def main():
    h, port = C.serveur()
    async with async_playwright() as p: b = await p.chromium.launch(); await solo(b, port); await ligue(b, port); await b.close()
    print('%d vérifications réussies, %d en échec' % (n_ok, len(ko))); [print(' -', k[:900]) for k in ko]; sys.exit(1 if ko else 0)
asyncio.run(main())
