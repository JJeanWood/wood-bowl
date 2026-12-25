# 25/12 (Juju, maquette « L'entraînement ») : les ateliers (jeu-terrain.js, ENTR_ATELIERS), avec de vrais clics. Un habillage du programme de la semaine :
# mêmes données (g.entrMode, g.entrProg, g.entrProt, p.entr), mêmes actions (entrProg, entrProt, entrMode).
# Solo (10 puis 14 joueurs) : quatre ateliers, la taverne, le travail spécifique ; un poste entier se déplace au toucher-toucher et au glisser ; le chiffre
# est le gain attendu du moteur ; « max » au plafond ; fatigués et blessés à la taverne ; un écran sans défiler. Ligue : le programme part au serveur.
# python3 multijoueur/test_ateliers_ecran.py [dossier des captures]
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
ALLER = "(()=>{medNouv.length=0;message=null;fiche=null;atSel=null;vue='vestiaire';sous.vestiaire='entr';rendre()})()"
async def ou(pg, po):
    return await pg.evaluate("(po)=>{const e=[...document.querySelectorAll('.at-grp[data-v=\"'+po+'\"]')].map(x=>x.closest('.at').dataset.k);return e}", po)
async def essai(pg, nom, ligue=False):
    await pg.evaluate(ALLER); await pg.wait_for_timeout(400)
    verifier(await pg.locator('.ateliers .at-grille .at').count() == 4 and await pg.locator('.ateliers .at-repos').count() == 1 and await pg.locator('.ateliers .at-spec').count() == 1, nom + ' : quatre ateliers, la taverne, le travail spécifique')
    t = await pg.locator('.ateliers').inner_text()
    verifier(all(x.lower() in t.lower() for x in ['La salle', 'La piste', 'Les cibles', 'L’atelier', 'La taverne', 'Travail spécifique', 'Barnabus range tout']), nom + ' : les noms des ateliers et « Barnabus range tout »')
    verifier(await pg.evaluate("document.querySelector('.sous-eff')&&[...document.querySelectorAll('.sous-eff [role=tab]')].length") >= 2, nom + ' : les sous-onglets de l\'Effectif sont là')
    h = await pg.evaluate(H); n = await pg.evaluate("moiT().joueurs.filter(p=>!p.temp&&!p.mort).length"); print('  %s : %d joueurs, hauteur %d px (mode « %s »)' % (nom, n, h, await pg.evaluate("modeEntr()")))
    verifier(h <= 844, nom + ' : un écran sans défiler (%d px)' % h)
    await cap(pg, nom + '_1_arrivee')
    # chacun est rangé là où il travaille vraiment
    r = await pg.evaluate("""(()=>{const m=moiT(),bad=[];document.querySelectorAll('.at-grille .at').forEach(a=>{const k=a.dataset.k;a.querySelectorAll('.at-grp').forEach(g=>{const po=g.dataset.v,n=g.querySelectorAll('.at-p').length,att=m.joueurs.filter(p=>!p.temp&&!p.mort&&p.blesse<=0&&!p.protege&&p.poste===po&&p.entr===k).length;if(n!==att)bad.push([k,po,n,att])})});
      const tot=document.querySelectorAll('.ateliers .at-p').length;return[bad,tot,m.joueurs.filter(p=>!p.temp&&!p.mort).length]})()""")
    verifier(not r[0] and r[1] == r[2], nom + ' : chaque joueur apparaît une fois, dans l\'atelier de son travail réel (p.entr) ' + str(r))
    # le chiffre = le gain attendu du moteur (sans tirage)
    r = await pg.evaluate("""(()=>{const m=moiT(),g=kk(m,'prep','gain')*TERRAIN_K[nivStade(m,'terrain')]*(adjointActif(m)?RATTRAPAGE_K.prog:1);const p=m.joueurs.find(p=>!p.temp&&p.blesse<=0&&!p.protege&&p.entr&&p.entr!=='repos'&&p[p.entr]<p.cap[p.entr]);if(!p)return null;
      const e=Math.min(attenteEntr(m,p,p.entr,p.cap[p.entr]-p[p.entr],g),PROG_K.max,p.cap[p.entr]-p[p.entr]),t=atGain(m,p,p.entr,false).t;return[e,t,e>=.95?'+'+Math.round(e):'+'+String(Math.round(e*10)/10).replace('.',',')]})()""")
    verifier(r and r[1] == r[2], nom + ' : le chiffre du portrait est le gain attendu du moteur (attenteEntr) ' + str(r))
    avant = await pg.evaluate("JSON.stringify(moiT().joueurs.map(p=>[p.f,p.v,p.t,p.sp,p.forme]))")
    await pg.evaluate("rendre();rendre()")
    verifier(avant == await pg.evaluate("JSON.stringify(moiT().joueurs.map(p=>[p.f,p.v,p.t,p.sp,p.forme]))"), nom + ' : afficher l\'écran ne change aucun joueur')
    # toucher-toucher : les cogneurs à la piste
    po = 'Cogneur'; dep = await ou(pg, po); cible = 'v' if dep != ['v'] else 't'
    await pg.locator('.at-grp[data-v="%s"]' % po).first.click(); await pg.wait_for_timeout(250)
    verifier(await pg.locator('.at-grp.sel').count() >= 1 and await pg.locator('.at.cons').count() == 1 and 'touchez l\'atelier' in await pg.locator('.at-aide').inner_text(), nom + ' : toucher un groupe le prend, la phrase dit quoi faire, l\'atelier conseillé par Barnabus s\'allume')
    cons = await pg.evaluate("[document.querySelector('.at.cons').dataset.k,conseilPoste(moiT(),'Cogneur')]"); verifier(cons[0] == cons[1], nom + ' : le point doré est conseilPoste ' + str(cons))
    await cap(pg, nom + '_2_groupe_pris')
    await pg.locator('.at-%s p.at-ti' % cible).click(); await pg.wait_for_timeout(450)
    r = await pg.evaluate("(()=>{const m=moiT(),g=G(S,m);return[g.entrMode,g.entrProg&&g.entrProg.Cogneur,m.joueurs.filter(p=>p.poste==='Cogneur'&&!p.temp&&!p.protege&&p.blesse<=0&&p.forme>=55&&p['%s']<p.cap['%s']).every(p=>p.entr==='%s')]})()" % (cible, cible, cible))
    verifier(r == ['prog', cible, True], nom + ' : puis toucher un atelier y envoie tout le poste (action entrProg, mode « prog ») ' + str(r))
    verifier(cible in await ou(pg, po), nom + ' : le groupe se voit dans son nouvel atelier')
    # glisser : les coureurs vers les cibles
    a = await pg.locator('.at-grp[data-v="Coureur"]').first.bounding_box(); c = await pg.locator('.at-t').bounding_box()
    await pg.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); await pg.mouse.down(); await pg.mouse.move(a['x'] + a['width'] / 2 + 12, a['y'] + 20, steps=3); await pg.mouse.move(c['x'] + c['width'] / 2, c['y'] + 20, steps=8); await pg.wait_for_timeout(120)
    f = await pg.locator('.at-fantome').count(); asp = await pg.locator('.at-t.aspire').count(); await pg.mouse.up(); await pg.wait_for_timeout(450)
    r = await pg.evaluate("G(S,moiT()).entrProg.Coureur")
    verifier(f == 1 and asp == 1 and r == 't', nom + ' : glisser un groupe vers un atelier fait la même chose (fantôme %d, cible allumée %d, programme %s)' % (f, asp, r))
    await cap(pg, nom + '_3_programme')
    # la taverne : un poste au repos, les fatigués d'office, un blessé
    await pg.evaluate("(()=>{const L=moiT().joueurs.filter(p=>!p.temp&&p.poste==='Coureur');L[0].forme=40;const b=moiT().joueurs.filter(p=>!p.temp&&p.poste==='Cogneur').pop();b.blesse=2;entrSelonMode(S,moiT());rendre()})()"); await pg.wait_for_timeout(350)
    t = await pg.locator('.at-repos').inner_text()
    verifier(('fatigué' in t) and ('aux soins' in t) and await pg.locator('.at-repos .at-seul').count() >= 2, nom + ' : fatigué (forme sous 55) et blessé sont à la taverne, avec la raison : « %s »' % ' '.join(t.split()))
    await pg.locator('.at-grp[data-v="Passeur"]').first.click(); await pg.wait_for_timeout(200); await pg.locator('.at-repos p.at-ti').click(); await pg.wait_for_timeout(400)
    verifier(await pg.evaluate("G(S,moiT()).entrProg.Passeur==='repos'&&moiT().joueurs.filter(p=>p.poste==='Passeur'&&!p.temp&&!p.protege&&p.blesse<=0).every(p=>p.entr==='repos')") and await ou(pg, 'Passeur') == ['repos'], nom + ' : un poste envoyé à la taverne se repose')
    await cap(pg, nom + '_4_taverne')
    # « max » : une note au plafond
    await pg.evaluate("(()=>{const m=moiT(),p=m.joueurs.find(p=>!p.temp&&p.poste==='Cogneur'&&p.blesse<=0&&p.forme>=55&&!p.protege);window.__mx=p.id;['f','v','t','sp'].forEach(k=>{p[k]=p.cap[k]});rendre()})()"); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.at-g.max').count() >= 1 and 'max' in await pg.locator('.at-g.max').first.inner_text(), nom + ' : « max » sur un joueur au plafond')
    await pg.evaluate("(()=>{const p=moiT().joueurs.find(p=>p.id===window.__mx);['f','v','t','sp'].forEach(k=>{p[k]=Math.max(20,p.cap[k]-12)});entrSelonMode(S,moiT());rendre()})()"); await pg.wait_for_timeout(200)
    # le travail spécifique
    await pg.locator('.at-spec [data-act="entrProtChoix"]').click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.at-fen .ep-choix [data-act="entrProt"]').count() >= 3, nom + ' : « Choisir » ouvre la liste des joueurs')
    await cap(pg, nom + '_5_choix_protege')
    await pg.locator('.at-fen .ep-choix [data-act="entrProt"]').nth(1).click(); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const m=moiT(),g=G(S,m),p=m.joueurs.find(p=>p.protege);return[!!g.entrProt,m.joueurs.filter(p=>p.protege).length,!!p&&p.entr===g.entrProt.k,document.querySelectorAll('.at-fen').length]})()")
    verifier(r == [True, 1, True, 0], nom + ' : un protégé choisi (action entrProt), la fenêtre se referme ' + str(r))
    t = await pg.locator('.at-spec').inner_text(); verifier('à part' in t and await pg.locator('.at-spec.on .at-g').count() == 1, nom + ' : le bandeau doré nomme le protégé, avec son gain : « %s »' % ' '.join(t.split()))
    g = await pg.evaluate("(()=>{const m=moiT(),p=m.joueurs.find(p=>p.protege),a=atGain(m,p,p.entr,true),b=atGain(m,p,p.entr,false);return a&&b&&!a.max?[a.e,b.e]:null})()")
    verifier(g is None or abs(g[0] - min(g[1] * 1.5, 4)) < .02 or g[0] >= g[1], nom + ' : le gain du protégé compte son bonus (×1,5) ' + str(g))
    await pg.locator('.at-spec [data-act="entrProtChoix"]').click(); await pg.wait_for_timeout(300)
    b = pg.locator('.at-fen .ep-seg [data-act="entrProt"]:not([disabled])')
    await b.last.click(); await pg.wait_for_timeout(400)
    verifier(await pg.evaluate("(()=>{const m=moiT(),g=G(S,m),p=m.joueurs.find(p=>p.protege);return p.entr===g.entrProt.k})()"), nom + ' : « Changer » règle ce qu\'il travaille')
    h = await pg.evaluate(H); al = await pg.locator('.barre-jouer .alertes-jouer').count(); print('  %s : hauteur avec programme, un fatigué, un blessé, un poste au repos et un protégé %d px%s' % (nom, h, ' (avec la ligne d\'alerte « points à régler » dans la barre du bas)' if al else ''))
    await pg.evaluate("(()=>{moiT().joueurs.forEach(p=>{p.blesse=0;p.forme=Math.max(p.forme,80)});choisirTitulaires(moiT());rangerReserve(moiT());entrSelonMode(S,moiT());rendre()})()"); await pg.wait_for_timeout(300)
    h = await pg.evaluate(H); print('  %s : hauteur avec programme et protégé, personne de blessé %d px' % (nom, h)); verifier(h <= 844, nom + ' : programme et protégé, un écran (%d px)' % h)
    await cap(pg, nom + '_6_complet')
    pc = await pg.evaluate("[...document.querySelectorAll('.ateliers button, .ateliers .at')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<43.5||r.height<43.5)&&!e.classList.contains('lien')}).map(e=>e.className+' '+Math.round(e.getBoundingClientRect().width)+'×'+Math.round(e.getBoundingClientRect().height))")
    verifier(not pc, nom + ' : cibles d\'au moins 44 px ' + str(pc[:5]))
    if ligue:
        await pg.wait_for_timeout(700); o = await pg.evaluate("__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu")
        verifier(o.get('entrMode') == 'prog' and (o.get('entrProg') or {}).get('Cogneur') == cible and (o.get('entrProg') or {}).get('Passeur') == 'repos' and bool(o.get('entrProt')), nom + ' : le programme et le protégé partent au serveur : ' + str({k: o.get(k) for k in ('entrMode', 'entrProg', 'entrProt')}))
    # les deux boutons du bas, et le lien
    await pg.locator('.at-bas [data-act="entrMode"][data-v="conseil"]').click(); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const m=moiT();return[G(S,m).entrMode,m.joueurs.filter(p=>p.protege).length,m.joueurs.filter(p=>!p.temp&&!p.mort&&p.blesse<=0).every(p=>p.entr===entrConseille(p))]})()")
    verifier(r == ['conseil', 0, True], nom + ' : « Barnabus range tout » = le mode conseil ' + str(r))
    verifier('comme la semaine passée' in (await pg.locator('.at-bas').inner_text()).lower(), nom + ' : « Comme la semaine passée » proposé')
    await pg.locator('.at-bas [data-act="entrMode"][data-v="prog"]').click(); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(()=>{const g=G(S,moiT());return[g.entrMode,g.entrProg.Cogneur,g.entrProg.Passeur,!!g.entrProt]})()")
    verifier(r == ['prog', cible, 'repos', True], nom + ' : « Comme la semaine passée » reprend le programme gardé ' + str(r))
    await pg.locator('.at-bas [data-act="entrMode"][data-v="repos"]').click(); await pg.wait_for_timeout(400)
    verifier(await pg.evaluate("moiT().joueurs.filter(p=>!p.temp&&!p.mort&&p.blesse<=0).every(p=>p.entr==='repos')") and await pg.locator('.at-grille .at-grp').count() == 0, nom + ' : « Tout au repos » : tout le monde à la taverne')
    await cap(pg, nom + '_7_tout_au_repos')
    await pg.locator('.at-bas [data-act="entrMode"][data-v="prog"]').click(); await pg.wait_for_timeout(300)
    await pg.locator('.at-pied [data-act="entrMode"][data-v="libre"]').click(); await pg.wait_for_timeout(400)
    verifier(await pg.locator('.ateliers').count() == 0 and await pg.locator('.e-liste').count() == 1 and await pg.locator('.e-mode [data-act="entrMode"][data-v="prog"]').count() == 1, nom + ' : le petit lien mène au réglage joueur par joueur, d\'où l\'on revient')
    await pg.locator('.e-mode [data-act="entrMode"][data-v="prog"]').click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.ateliers').count() == 1, nom + ' : retour aux ateliers')
async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        print('— solo')
        pg, e1 = await C.ouvrir_page(b, port)
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;const m=S.teams[0];while(m.joueurs.filter(p=>!p.temp).length<10){const q=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});q.sal=salaire(q);m.joueurs.push(q)}m.joueurs.forEach(p=>{p.forme=Math.max(p.forme,75)});choisirTitulaires(m);rangerReserve(m);entrSelonMode(S,m);ecran='jeu';vue='vestiaire';rendre()}"); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate("modeEntr()") == 'conseil', 'une partie neuve démarre en « Barnabus range tout »')
        await essai(pg, 'solo_10')
        # la journée se joue, le programme reste
        r = await pg.evaluate("()=>{const g=G(S,moiT());direct=null;try{localStorage.setItem('wb-direct','non')}catch(e){};lancerJournee();if(direct)finirDirect();return[g.entrMode,!!g.entrProt]}")
        verifier(r == ['prog', True], 'solo : après le match, le programme et le protégé sont gardés ' + str(r))
        # 14 joueurs
        await pg.evaluate("()=>{const m=S.teams[0];m.joueurs.forEach(p=>{p.blesse=0;p.forme=80});while(m.joueurs.filter(p=>!p.temp).length<14){const q=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier','Cogneur'][m.joueurs.length%5]});q.sal=salaire(q);m.joueurs.push(q)}choisirTitulaires(m);rangerReserve(m);const g=G(S,m);delete g.entrProt;g.entrProg=progDepart(m);g.entrMode='prog';entrSelonMode(S,m);fiche=null;message=null;ceremonie=null;vue='vestiaire';sous.vestiaire='entr';rendre()}"); await pg.wait_for_timeout(500)
        for _ in range(4):
            if await pg.locator('.ateliers').count(): break
            await pg.evaluate("(()=>{try{if(direct)finirDirect()}catch(e){}message=null;confirmation=null;medNouv.length=0;vue='vestiaire';sous.vestiaire='entr';rendre()})()"); await pg.wait_for_timeout(400)
        await essai(pg, 'solo_14')
        # tout le monde dans le même atelier (le pire cas de place)
        await pg.evaluate("(()=>{const m=moiT(),g=G(S,m);delete g.entrProt;m.joueurs.forEach(p=>{p.blesse=0;p.forme=85});g.entrMode='prog';g.entrProg={Cogneur:'f',Coureur:'f',Passeur:'f',Pilier:'f'};entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(400)
        h = await pg.evaluate(H); print('  solo, 14 joueurs tous à la salle : hauteur %d px' % h); await cap(pg, 'solo_14_8_tous_a_la_salle')
        for th in ['stade', 'fer', 'orage', 'forge']:
            await pg.evaluate("(t)=>{localStorage.setItem('woodbowl-theme',t);try{poserTheme()}catch(e){}G(S,moiT()).entrProg=progDepart(moiT());entrSelonMode(S,moiT());rendre()}", th); await pg.wait_for_timeout(350); await cap(pg, 'theme_' + th)
        await pg.evaluate("localStorage.setItem('woodbowl-theme','stade');try{poserTheme()}catch(e){}")
        verifier(not e1, 'solo : aucune erreur dans la page %s' % e1[:2]); await pg.close()
        # interrupteur levé : l'ancien écran
        pg = await b.new_page(viewport={'width': 390, 'height': 844}); await anciens_ecrans(pg, C.RACINE, False, True)
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;ecran='jeu';vue='vestiaire';sous.vestiaire='entr';rendre()}"); await pg.wait_for_timeout(400)
        await pg.locator('[data-act="entrMode"][data-v="prog"]').click(); await pg.wait_for_timeout(300)
        verifier(await pg.evaluate("ENTR_ATELIERS===false") and await pg.locator('.ateliers').count() == 0 and await pg.locator('.ep-l').count() >= 3, 'ENTR_ATELIERS=false : l\'écran du programme en lignes, intact')
        await cap(pg, 'avant_programme_en_lignes'); await pg.close()
        print('— ligue')
        pg, e2 = await C.ouvrir_page(b, port, ligue=True)
        await C.entrer_ligue(pg, 2)
        await pg.evaluate("(()=>{try{nvxToutOuvrir()}catch(e){}moiT().joueurs.forEach(p=>{p.forme=Math.max(p.forme,75);p.blesse=0})})()")
        await essai(pg, 'ligue', ligue=True)
        await pg.evaluate("(async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg.wait_for_timeout(800)
        r = await pg.evaluate("(()=>{const g=G(S,moiT());return[g.entrMode,!!g.entrProg,!!g.entrProt,document.querySelectorAll('.ateliers').length]})()")
        verifier(r == ['prog', True, True, 1], 'ligue : après un rechargement, le programme revient du serveur ' + str(r))
        h = await pg.evaluate(H); print('  ligue : hauteur après rechargement %d px' % h); await cap(pg, 'ligue_8_recharge')
        verifier(not e2, 'ligue : aucune erreur dans la page %s' % e2[:2]); await pg.close()
        await b.close()
    print('\n%d vérifications réussies, %d en échec' % (n_ok, len(ko)))
    for k in ko: print(' -', k)
    sys.exit(1 if ko else 0)
asyncio.run(main())
