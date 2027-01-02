# Test des écrans de ligue dans un vrai navigateur, sans Supabase : python3 multijoueur/test_ecrans.py
# Le serveur (multijoueur/serveur.js) tourne dans la page sur une fausse base ; trois faux amis s'inscrivent et font une draft.
import asyncio, os, subprocess, sys, json, re
from playwright.async_api import async_playwright
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
source = subprocess.run(['node', '-e', "process.stdout.write(require('./multijoueur/construire.js').source())"], cwd=RACINE, capture_output=True, text=True).stdout
fausse = open(os.path.join(RACINE, 'multijoueur/fausse_base.js'), encoding='utf-8').read()
INIT = "window.__SRC=" + json.dumps(source) + ";\n" + fausse + r"""
(function(){
  const Jeu=new Function(window.__SRC+'\nreturn {tick,demande,graine,marcheCommun,publier}')();
  const db=fausseBase(),B=db.B;window.__B=B;window.__uid='u0';window.__now=Date.now();window.__Jeu=Jeu;window.__db=db;
  const copie=x=>JSON.parse(JSON.stringify(x));
  window.__API_LIGUE={
    async init(){return window.__uid},
    async demande(q){return Jeu.demande(db,window.__uid,copie(q),window.__now)},
    async ligues(uid){return B.clubs.filter(c=>c.user_id===uid).map(c=>({L:copie(B.ligues.find(l=>l.id===c.ligue_id)),club:copie(c)}))},
    async charger(id,uid){const L=copie(B.ligues.find(l=>l.id===id)),clubs=copie(B.clubs.filter(c=>c.ligue_id===id).sort((a,b)=>a.club_index-b.club_index));const moi=clubs.find(c=>c.user_id===uid);
      const tour=L.etat&&L.etat.encheres&&L.etat.encheres.tour;const mises={};if(moi&&tour)B.encheres.filter(e=>e.ligue_id===id&&e.club_index===moi.club_index&&e.tour===tour).forEach(e=>{mises[e.joueur_id]=e.montant});
      let ordres=null,gaz=null,gazettes=[];if(moi){const o=B.ordres.find(x=>x.ligue_id===id&&x.club_index===moi.club_index&&x.journee===L.version+1);ordres=o?copie(o.contenu):null;
        const tri=(a,b)=>a.saison-b.saison||a.journee-b.journee;gazettes=B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===moi.club_index).sort(tri).map(g=>copie(g.contenu));const c=B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===-1).sort(tri).pop();gaz={commune:c?copie(c.contenu):null}}
      return{L,clubs,vue:moi?copie(B.vues[id+':'+moi.club_index]||null):null,mises,ordres,gaz,gazettes}},
    async editions(id){const tri=(a,b)=>b.saison-a.saison||b.journee-a.journee;return B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===-1).sort(tri).slice(0,40).map(g=>copie(g.contenu))},
    async envoyerOrdres(id,club,journee,contenu){B.ordres=B.ordres.filter(x=>!(x.ligue_id===id&&x.club_index===club&&x.journee===journee));B.ordres.push({ligue_id:id,club_index:club,journee,contenu:copie(contenu)});return{ok:true}},
    async miser(id,club,tour,joueur,montant){B.encheres=B.encheres.filter(e=>!(e.ligue_id===id&&e.club_index===club&&e.tour===tour&&e.joueur_id===joueur));B.encheres.push({ligue_id:id,club_index:club,tour,joueur_id:joueur,montant});return{ok:true}},
    async retirer(id,club,tour,joueur){B.encheres=B.encheres.filter(e=>!(e.ligue_id===id&&e.club_index===club&&e.tour===tour&&e.joueur_id===joueur));return{ok:true}}
  };
})();
"""
echecs = []
def verifier(c, msg):
    if not c: echecs.append(msg); print('  ✗', msg)
async def voir(pg, i):  # 02/01 : la liste est en pages
    for k in range(6):
        if await pg.locator('.at-j[data-id="%d"]' % i).is_visible(): return
        await pg.evaluate("k=>{uePg.entr=k;rendre()}", k); await pg.wait_for_timeout(80)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': int(os.environ.get('LARGEUR', 420)), 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.add_init_script(INIT)
        await pg.goto('file://' + RACINE + '/index.html'); await pg.evaluate("localStorage.setItem('wb-eff-vue','liste');localStorage.setItem('wb-direct','0');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-install-vu','1');localStorage.setItem('wb-code-note','1');localStorage.setItem('wb-mode','expert')"); await pg.wait_for_timeout(600)
        # le Labo ne charge pas les écrans de ligue (il ne se joue qu'en solo) : on les ajoute pour le test
        if not await pg.evaluate("typeof vueLigueAmis==='function'"):
            await pg.add_script_tag(path=os.path.join(RACINE, 'ligue-ui.js')); await pg.wait_for_timeout(200)
        txt = lambda: pg.evaluate("document.body.innerText")
        async def changer(uid):
            await pg.evaluate("(u)=>{window.__uid=u;try{localStorage.removeItem('woodbowl-code')}catch(e){};Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,code:null,onglet:'ligue',mises:{},saisie:{}});ecran='multi';rendre()}", uid)
            await pg.wait_for_timeout(300)
        ACCUEIL_VU = []
        async def ouvrir_boite():
            if not await pg.locator('.courrier').count() and await pg.locator('[data-act="boite"]').count():
                await pg.locator('[data-act="boite"]').first.click(); await pg.wait_for_timeout(300)
        async def fermer_boite():
            if await pg.locator('.courrier').count(): await pg.locator('[data-act="fermerCourrier"]').click(); await pg.wait_for_timeout(250)
        async def clic(sel):
            # 28/12 : Commissaire, Membres, Légendes… sont rangés derrière l'onglet « Plus »
            if 'ligue:' in sel and not await pg.locator(sel).count() and await pg.locator('[data-act="sous"][data-v="ligue:plus"]').count(): await pg.locator('[data-act="sous"][data-v="ligue:plus"]').first.click(); await pg.wait_for_timeout(200)
            # LABO : l'après-match (niveau supérieur, bilan d'entraînement) peut s'ouvrir par-dessus : on le referme
            for _ in range(4):
                b = await pg.query_selector('[data-act="suiteOk"]')
                if not b: break
                await b.click(); await pg.wait_for_timeout(150)
            # LABO : un rebondissement arrive comme une lettre par-dessus : « Plus tard »
            if 'lettre' not in sel and 'evt' not in sel:
                b = await pg.query_selector('.lettre [data-act="evtPlusTard"]')
                if b: await b.click(); await pg.wait_for_timeout(150)
            # LABO : les cartes d'accueil de la ligue, à la première entrée dans son club
            if 'acc' not in sel:
                b = await pg.query_selector('[data-l="accPasser"]')
                if b: ACCUEIL_VU.append(1); await b.click(); await pg.wait_for_timeout(200)
            # 19/12 (navigation en 5 onglets) : le Marché est dans l'onglet Effectif → Recruter
            if (sel.endswith('[data-act="vue"][data-v="marche"]') or 'vestiaire:equipe' in sel or 'vestiaire:entr' in sel) and not await pg.locator(sel).count() and await pg.locator('nav [data-v="effectif"]').count():
                await pg.click('nav [data-v="effectif"]'); await pg.wait_for_timeout(250)
            # 21/12 (une seule navigation) : la saison lancée, la ligue se vit dans « Mon club » ; l'onglet Ligue du club contient Les matchs, Membres,
            # Commissaire, Guide. Les anciens onglets de la « coquille » sont joués là (et « ‹ Mes ligues » ramène à la liste des ligues).
            await pg.wait_for_timeout(50)
            m = re.match(r'^\[data-l="onglet"\]\[data-v="(\w+)"\]$', sel)
            if (sel == '[data-l="sortirClub"]' or (m and not await pg.locator(sel).count())) and await pg.evaluate("!!(S&&S.enLigue)"):
                o = m.group(1) if m else 'matchs'
                if o in ('matchs', 'membres', 'commissaire', 'guide'): await pg.evaluate("(o)=>{vue='ligue';sous.ligue='lg-'+o;rendre()}", o)
                elif o == 'club': await pg.evaluate("vue='vestiaire';rendre()")
                elif o == 'gazette': await pg.evaluate("vue='gazette';rendre()")
                await pg.wait_for_timeout(250); return
            if sel == '[data-l="aller"][data-v="accueil"]' and not await pg.locator(sel).count() and await pg.evaluate("!!(S&&S.enLigue)"):
                b = await pg.query_selector('[data-l="accPasser"]')
                if b: ACCUEIL_VU.append(1); await b.click(); await pg.wait_for_timeout(200)
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150); await pg.click('[data-l="sortirClub"]', force=True); await pg.wait_for_timeout(400); return  # « ‹ Mes ligues » depuis son club
            if m and m.group(1) == 'club' and not await pg.locator(sel).count():
                for _ in range(10):
                    if await pg.evaluate("!!(S&&S.enLigue)"): return
                    await pg.wait_for_timeout(150)
            await pg.click(sel); await pg.wait_for_timeout(250)
        # --- u0 crée la ligue
        await clic('[data-act="ecran"][data-v="multi"]')
        verifier('Vous n\'êtes dans aucune ligue' in await txt(), 'accueil de la ligue affiché')
        await clic('[data-l="montrer"]'); code_secret = await pg.inner_text('.lg-code')
        verifier(len(code_secret.split('-')) == 4, 'code secret de 4 mots : ' + code_secret)
        await clic('[data-l="aller"][data-v="creer"]')
        await pg.fill('#lg-nomLigue', 'Ligue de test'); await pg.fill('#lg-pseudo', 'Juju'); await pg.fill('#lg-club', 'Les Gros Bras')
        await clic('[data-l="couleur"][data-v="#c8402c"]'); await clic('[data-l="peuple"][data-v="orque"]')
        verifier(await pg.input_value('#lg-pseudo') == 'Juju', 'la saisie survit au changement de couleur')
        await clic('[data-l="creer"]'); await pg.wait_for_timeout(300)
        code = await pg.inner_text('.lg-code.grand'); verifier(len(code) == 6, 'code d\'invitation affiché : ' + code)
        await pg.screenshot(path=SORTIE + '/ecran1_attente.png', full_page=True)
        # --- u1 et u2 rejoignent
        for uid, nom in (('u1', 'Hugo'), ('u2', 'Léa')):
            await changer(uid); await clic('[data-l="aller"][data-v="rejoindre"]')
            await pg.fill('#lg-code', code.lower()); await pg.fill('#lg-pseudo', nom); await pg.fill('#lg-club', 'FC ' + nom)
            await clic('[data-l="rejoindre"]'); await pg.wait_for_timeout(300)
            verifier('clubs inscrits' in await txt(), nom + ' est dans la salle d\'attente')
        verifier(await pg.locator('[data-l="onglet"][data-v="commissaire"]').count() == 0, 'un simple membre n\'a pas l\'onglet Commissaire')
        # --- u0 revient, nomme Hugo adjoint, lance la draft
        await changer('u0'); await clic('[data-l="ouvrir"]'); await clic('[data-l="onglet"][data-v="membres"]')
        verifier('Hugo' in await txt() and 'Léa' in await txt(), 'liste des membres')
        await clic('[data-l="adjoint"][data-id="1"]'); await pg.wait_for_timeout(300)
        verifier('Adjoint du commissaire' in await txt(), 'Hugo nommé adjoint')
        await pg.screenshot(path=SORTIE + '/ecran2_membres.png', full_page=True)
        await clic('[data-l="onglet"][data-v="commissaire"]')
        await pg.select_option('select[data-sel="reg:taille"]', '8'); await pg.wait_for_timeout(500)
        await clic('[data-l="demarrer"]')
        verifier('Lancer la draft ?' in await txt(), 'confirmation avant de lancer')
        await clic('[data-act="oui"]'); await pg.wait_for_timeout(600)
        verifier('Draft · premier tour' in await txt(), 'écran de draft affiché')
        verifier("j'ai fini mes mises" in (await txt()).lower(), 'bouton « J\'ai fini mes mises » en draft')
        verifier(await pg.evaluate("LG.L.etat.teams.length") == 8, 'ligue de 8 clubs choisie par le commissaire')
        verifier('Le conseiller de draft' in await txt() and 'repère ~' in await txt(), 'conseiller de draft et repères de prix')
        await pg.screenshot(path=SORTIE + '/ecran_draft_conseil.png', full_page=False)
        await clic('[data-l="onglet"][data-v="guide"]'); verifier('Le Wood Bowl entre amis' in await txt(), 'guide de la ligue'); await pg.screenshot(path=SORTIE + '/ecran_guide.png', full_page=True)
        await clic('[data-l="onglet"][data-v="ligue"]')
        nbv = lambda: pg.locator('.lg-vivier .ligne-marche, .lg-vivier .lg-carte').count()  # 21/12 : la draft en lignes, comme le mercato
        n = await nbv(); verifier(n == 36, '36 joueurs au vivier pour 3 amis : ' + str(n))
        verifier(await pg.locator('[data-l="filtre"][data-v="Magicien"]').count() == 0, 'pas de filtre « Magiciens » tant que les mages sont en pause')
        async def ouvrir_ligne(i):
            if not await pg.locator('[data-mise="%d"]' % i).count(): await clic('[data-l="lgOuvrir"][data-id="%d"]' % i)
        # --- mises de u0
        ids = await pg.evaluate("LG.L.etat.draft.vivier.slice().sort((a,b)=>valeur(b)-valeur(a)).slice(0,10).map(p=>[p.id,p.plancher])")
        await ouvrir_ligne(ids[0][0]); await pg.fill('[data-mise="%d"]' % ids[0][0], '1'); await clic('[data-l="miser"][data-id="%d"]' % ids[0][0])
        verifier('Mise trop basse' in await txt(), 'mise sous le plancher refusée'); await clic('[data-act="ok"]') if await pg.locator('[data-act="ok"]').count() else await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(200)
        for i, pl in ids[:9]:
            await ouvrir_ligne(i); await pg.fill('[data-mise="%d"]' % i, str(pl + 8)); await clic('[data-l="miser"][data-id="%d"]' % i)
        verifier('9 mises' in (await txt()).replace('\n', ' '), 'neuf mises comptées')
        await ouvrir_ligne(ids[8][0]); await clic('[data-l="retirer"][data-id="%d"]' % ids[8][0])
        await clic('[data-l="filtre"][data-v="mises"]'); verifier(await nbv() == 8, 'filtre « Mes mises »')
        await clic('[data-l="filtre"][data-v="tous"]'); r0 = await pg.evaluate("LG.L.etat.draft.vivier[0].race"); await pg.select_option('[data-sel="draft:race"]', r0); await pg.wait_for_timeout(200)
        verifier(await nbv() == await pg.evaluate("LG.L.etat.draft.vivier.filter(p=>p.race===%r).length" % r0), 'filtre des peuples à la draft'); await pg.select_option('[data-sel="draft:race"]', 'tous'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SORTIE + '/ecran3_draft.png')
        # les deux autres misent (directement dans la fausse base), puis le commissaire clôt les deux tours
        await pg.evaluate("""()=>{const S=__B.etats[LG.L.id].etat;[1,2].forEach(c=>S.draft.vivier.slice().sort(()=>Math.random()-.5).slice(0,12).forEach(p=>__B.encheres.push({ligue_id:LG.L.id,club_index:c,tour:'draft-1',joueur_id:p.id,montant:p.plancher+5})))}""")
        await clic('[data-l="onglet"][data-v="commissaire"]'); await clic('[data-l="lancer"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(600)
        await clic('[data-l="onglet"][data-v="ligue"]')
        t = await txt(); verifier('second tour' in t and 'Votre club :' in t and 'acheté' in t and 'Résultats du premier tour' in t, 'second tour, joueurs gagnés en détail et résultats visibles')
        await pg.screenshot(path=SORTIE + '/ecran4_draft2.png', full_page=True)
        await clic('[data-l="onglet"][data-v="commissaire"]'); await clic('[data-l="lancer"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(600)
        await clic('[data-l="onglet"][data-v="matchs"]')
        t = await txt(); verifier('Saison 1 · journée 1 sur 14' in t and await pg.locator('[data-l="onglet"][data-v="ligue"]').count() == 0 and 'Prochain match' in t and 'Clôture du mercato' not in t and 'Vous ' in t, 'la saison démarre : classement et horaires')
        await pg.screenshot(path=SORTIE + '/ecran5_saison.png', full_page=True)
        # --- Mon club : en ligue, ce sont les écrans du solo
        solo = lambda: pg.evaluate("!!(S&&S.enLigue)")
        async def trouver_et_cliquer(sel):
            b = await pg.query_selector('[data-l="accPasser"]')
            if b: ACCUEIL_VU.append(1); await b.click(); await pg.wait_for_timeout(200)
            b = await pg.query_selector('.lettre [data-act="evtPlusTard"]')
            if b: await b.click(); await pg.wait_for_timeout(150)
            if await pg.locator(sel).count() == 0 and ('basculeJ' in sel or 'fiche' in sel) and await pg.locator('nav [data-v="effectif"]').count():
                await pg.click('nav [data-v="effectif"]'); await pg.wait_for_timeout(250)  # 19/12 : l'équipe est dans l'onglet Effectif
            if await pg.locator(sel).count() == 0:
                for v in await pg.evaluate("[...document.querySelectorAll('[data-act=sous]')].map(b=>b.dataset.v)"):
                    if await pg.locator('[data-act="sous"][data-v="%s"]' % v).count():
                        await pg.locator('[data-act="sous"][data-v="%s"]' % v).first.click(); await pg.wait_for_timeout(200)
                    if await pg.locator(sel).count(): break
            await pg.evaluate("document.querySelectorAll('details.feuille').forEach(d=>d.open=true)")
            await pg.locator(sel).first.click(); await pg.wait_for_timeout(500)
        await clic('[data-l="onglet"][data-v="club"]'); await pg.wait_for_timeout(700); t = (await txt()).lower()
        verifier(await solo() and await pg.locator('nav.onglets').count() == 1 and await pg.locator('.vos-chances, .tr-ch').count() == 1, 'Mon club = le vestiaire du solo, avec « Vos chances »')
        verifier(await pg.locator('[data-act="jouer"]').count() == 0 and 'coup d\'envoi' in t, 'le bouton « Jouer la journée » est remplacé par l\'heure du match')
        verifier(await pg.evaluate("__B.ordres.length") == 1, 'ouvrir son club vaut présence : des ordres sont déposés')
        # 18/12 (ergonomie, étape 2) : l'écran du match en 4 étapes repliables, une seule ouverte à la fois
        # 25/12 (le terrain) : l'écran du match en un écran ; la consigne dessus, le plan en orbites derrière le médaillon (l'ancien écran en étapes : test_simplification, interrupteur levé)
        for _ in range(4):
            x = await pg.query_selector('.vue [data-act="decOk"], .vue .bulle-barn .discret.or')
            if not x: break
            await x.click(); await pg.wait_for_timeout(200)
        verifier(await pg.locator('.tr-terrain').count() == 1 and await pg.locator('.tr-fen').count() == 0 and await pg.locator('.tr-adv').count() >= 4, 'match : le terrain, aucune fenêtre ouverte au départ (%d adversaires)' % await pg.locator('.tr-adv').count())
        await trouver_et_cliquer('.tr-cons [data-act="consigne"][data-v="brutal"]')
        verifier(await pg.locator('.tr-cons [data-v="brutal"][aria-pressed="true"]').count() == 1, 'la consigne choisie est allumée sur le terrain')
        await clic('[data-act="etape"][data-v="plan"]'); verifier(await pg.locator('.tr-fen').count() == 1 and await pg.locator('.tr-fen-plan .orbites .orb-n').count() >= 6, 'plan de jeu : le médaillon ouvre le plan en orbites (une seule fenêtre)'); await trouver_et_cliquer('.orbites .orb-n[data-v="mur"]'); await clic('[data-act="trFermer"]')  # 25/12 : maquette 40
        await trouver_et_cliquer('.zone-jeu [data-act="basculeJ"]'); tit = await pg.evaluate("S.teams[0].joueurs.filter(p=>p.titulaire&&dispo(p)).map(p=>p.id)")
        if not tit: await trouver_et_cliquer('[data-act="auto"]'); await pg.keyboard.press('Escape')
        tit = await pg.evaluate("S.teams[0].joueurs.filter(p=>p.titulaire&&dispo(p)).map(p=>p.id)"); await trouver_et_cliquer('.zone-jeu [data-act="basculeJ"][data-id="%d"]' % tit[0])
        # 27/12 : sans place libre sur le banc, la flèche PREND le joueur et l'on touche celui qui le remplace ; sans aucun remplaçant valide, personne ne peut sortir
        rb = await pg.evaluate("[...document.querySelectorAll('.zone-banc .rj[data-id]:not(.out)')].map(e=>+e.dataset.id)[0]||null")
        if await pg.evaluate("!!mcSel") and rb: await trouver_et_cliquer('.zone-banc .rj[data-id="%d"]' % rb)
        sorti = bool(rb) or await pg.evaluate("(id)=>!S.teams[0].joueurs.find(p=>p.id===id).titulaire", tit[0]); await pg.evaluate("mcSel=null;rendre()"); await pg.wait_for_timeout(300)
        if await pg.evaluate("typeof decLigueN==='function'&&decLigueN()"):  # LABO 10/10 (t2) : début de ligue, les règles se dévoilent aussi en ligue
            verifier(await pg.evaluate("notionsCachees().length>0"), 'ligue neuve : des notions attendent leur tour (dévoilement progressif)')
            await pg.evaluate("ecrireNotL(Object.assign(notL(),{tout:true}));rendre()"); await pg.wait_for_timeout(300)
            verifier(await pg.evaluate("!decLigueN()&&notionsCachees().length===0"), '« Je connais : tout afficher » fonctionne en ligue')
        # 25/12 (ateliers, un jeton par joueur) : toucher un joueur puis la taverne l'envoie au repos ; l'ancienne liste en lignes (titulaire / banc / réserve) n'est plus proposée
        premier = await pg.evaluate("(()=>{const m=S.teams[0],p=m.joueurs.find(p=>!p.temp&&p.blesse<=0&&p.forme>=55);return p.id})()"); await pg.evaluate("vue='vestiaire';sous.vestiaire='entr';rendre()"); await pg.wait_for_timeout(400)
        await voir(pg, premier); await pg.locator('.at-j[data-id="%d"]' % premier).click(); await pg.wait_for_timeout(250); await pg.locator('.ue-lx [data-v="repos"]').click(); await pg.wait_for_timeout(700)
        verifier(await pg.evaluate("(id)=>S.teams[0].joueurs.find(p=>p.id===id).entr==='repos'&&modeEntr()==='libre'&&!!document.querySelector('.at-repos .at-j[data-id=\"'+id+'\"]')", premier), 'entraînement : un joueur touché puis la taverne, il est au repos (réglage par joueur)')
        o = await pg.evaluate("__B.ordres.find(x=>x.club_index===0).contenu")
        verifier(o['consigne'] == 'brutal' and o['tactique'] == 'mur' and (tit[0] not in o['titulaires'] or not sorti) and o['entr'][str(premier)] == 'repos', 'ordres transmis au serveur à chaque changement : ' + str({k: o[k] for k in ('consigne', 'tactique')}) + ' ; mis au banc %s, titulaires %s, repos %s' % (tit[0], o['titulaires'], o['entr'].get(str(premier))))
        await pg.screenshot(path=SORTIE + '/ecran7_club.png', full_page=True)
        # 18/12 : mes consignes permanentes (plan de jeu), envoyées avec les ordres
        await pg.evaluate("sous.vestiaire='match';rendre()"); await pg.wait_for_timeout(300)
        if not await pg.locator('details.perm').count() and await pg.locator('[data-act="etape"][data-v="ordres"]').count(): await clic('[data-act="etape"][data-v="ordres"]')  # 25/12 : dans « Réglages avancés »
        await pg.evaluate("document.querySelectorAll('details.perm').forEach(d=>d.open=true)")
        verifier(await pg.locator('select[data-act="perm"][data-v="plan"]').count() == 1, 'les consignes permanentes sont dans « Réglages avancés » ' + str(await pg.evaluate("[S.enLigue,!!document.querySelector('.m-etape[data-e=plan]'),document.querySelectorAll('[data-act=etape]').length,typeof blocPermanentes,sous&&sous.vestiaire,(document.querySelector('main')||document.body).innerText.slice(0,200)]")))
        if await pg.locator('select[data-act="perm"][data-v="plan"]').count():
            await pg.locator('select[data-act="perm"][data-v="plan"]').select_option('contre'); await pg.wait_for_timeout(300)
            await pg.evaluate("document.querySelectorAll('details.perm').forEach(d=>d.open=true)")
            await pg.locator('select[data-act="perm"][data-v="si0"]').select_option('sol'); await pg.wait_for_timeout(300)
            await pg.evaluate("document.querySelectorAll('details.perm').forEach(d=>d.open=true)")
            await pg.locator('select[data-act="perm"][data-v="alors0"]').select_option('mur'); await pg.wait_for_timeout(800)
            o = await pg.evaluate("__B.ordres.find(x=>x.club_index===0).contenu")
            verifier((o.get('perm') or {}).get('plan') == 'contre' and (o.get('perm') or {}).get('regles') == [{'si': 'sol', 'alors': 'mur'}], 'consignes permanentes transmises au serveur : ' + str(o.get('perm')))
            await pg.evaluate("document.querySelectorAll('details.perm').forEach(d=>d.open=true)"); await pg.locator('details.perm').screenshot(path=SORTIE + '/ecran7c_permanentes.png')
        await pg.evaluate("document.querySelectorAll('details.feuille').forEach(d=>d.open=true)"); await trouver_et_cliquer('[data-act="coach"]'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(700)
        o = await pg.evaluate("__B.ordres.find(x=>x.club_index===0).contenu")
        pl = await pg.evaluate("ids=>places(S.teams[0].joueurs.filter(p=>ids.includes(LigueSolo.reelJoueur?LigueSolo.reelJoueur(p.id):p.id)))", o['titulaires'])
        verifier(abs(pl - 6) < 0.01 and o['consigne'] in ('prudent','normal','brutal') and not o.get('pot'), '« Régler comme le coach » : 6 places de titulaires (un rat compte pour une demi-place) et ordres envoyés au serveur '+str(pl))
        await pg.evaluate("localStorage.removeItem('wb-tac')")
        # fiche d'un joueur, pronostic détaillé, observation de l'adversaire : comme en solo
        await trouver_et_cliquer('[data-act="fiche"]:visible'); verifier(await pg.locator('.fiche').count() >= 1, 'fiche du joueur'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await clic('[data-act="vue"][data-v="vestiaire"]'); await trouver_et_cliquer('[data-act="prono"]'); await pg.wait_for_timeout(1500); tp = (await txt()).lower(); verifier(any(x in tp for x in ('pronostic contre','vos chances contre')), '« Comprendre et améliorer mes chances »')
        await pg.screenshot(path=SORTIE + '/ecran7b_prono.png'); await clic('[data-act="fermer-prono"]')
        # 21/12 (Juju) : la grande foire de la relève s'explique dans une petite fenêtre, une seule fois, avec un bouton vers les offres
        await pg.evaluate("()=>{const m=LG.vue.club;m.gest=m.gest||{};const P=(LG.L.etat.teams[1]||{}).joueurs||[];const p=Object.assign({},m.joueurs[0],{id:987654,nom:'Forain Testeur',foire:true,prixP:30});m.gest.marcheP=(m.gest.marcheP||[]).concat([p]);confirmation=null;message=null;annonceFoire();rendre()}"); await pg.wait_for_timeout(300)
        if 'voir mes offres' not in (await txt()).lower(): print('  foire :', await pg.evaluate("JSON.stringify({c:!!confirmation,m:!!message,v:!!(LG.vue&&LG.vue.club),n:((LG.vue.club.gest||{}).marcheP||[]).filter(p=>p.foire).length})"))
        t = (await txt()).lower(); verifier('grande foire de la relève' in t and 'voir mes offres' in t, 'fenêtre de la grande foire de la relève')
        await pg.screenshot(path=SORTIE + '/ecran_foire.png')
        await clic('[data-act="oui"]'); await pg.wait_for_timeout(500)
        verifier('Forain Testeur' in await txt() or await pg.locator('[data-l="mercOng"][data-v="prive"][aria-selected="true"]').count() == 1, 'la fenêtre mène aux offres privées')
        await pg.evaluate("annonceFoire();rendre()"); await pg.wait_for_timeout(200); verifier('voir mes offres' not in (await txt()).lower(), 'la fenêtre de la foire ne revient pas')
        await pg.evaluate("()=>{const m=LG.vue.club;m.gest.marcheP=(m.gest.marcheP||[]).filter(p=>p.id!==987654);LG.mercOng='ench'}")
        await clic('[data-act="vue"][data-v="vestiaire"]')
        for v in ('ligue', 'legendes', 'club', 'gazette', 'vestiaire'):
            if v == 'legendes' and not await pg.locator('[data-act="vue"][data-v="legendes"]').count(): await pg.evaluate("vue='ligue';sous.ligue='plus';rendre()"); await clic('[data-act="sous"][data-v="ligue:legendes"]'); continue  # Labo : les Légendes sont dans Ligue
            await clic('[data-act="vue"][data-v="%s"]' % v)
        # 19/12 : navigation en 5 onglets ; l'onglet Ligue du club reprend Les matchs, Membres, Commissaire, Guide
        verifier(await pg.locator('nav.onglets button').count() == 5, 'barre du bas en 5 onglets')
        await clic('nav [data-act="vue"][data-v="ligue"]'); await clic('[data-act="sous"][data-v="ligue:lg-matchs"]'); await pg.wait_for_timeout(500)
        verifier(await pg.locator('.lg-club').count() == 1 and await pg.locator('nav.onglets').count() == 1, 'Les matchs dans l\'onglet Ligue du club')
        await clic('[data-act="sous"][data-v="ligue:lg-commissaire"]'); await pg.wait_for_timeout(300)
        verifier('sauvegardes de la ligue' in (await txt()).lower(), 'Commissaire dans l\'onglet Ligue du club'); await pg.screenshot(path=SORTIE + '/ecran_nav5_commissaire.png')
        if await pg.evaluate("LG.L.etat.teams.some(T=>!T.humain)"): verifier('un nouvel ami reprend un club' in (await txt()).lower(), 'Commissaire : reprise d\'un club de l\'ordinateur (19/12)')
        await clic('[data-act="sous"][data-v="ligue:classement"]')
        # sponsor, depuis l'écran Club du solo ; le serveur l'enregistre
        await clic('[data-act="vue"][data-v="club"]'); await clic('[data-act="sous"][data-v="club:sponsor"]'); await trouver_et_cliquer('[data-act="sponsor"]')
        if await pg.locator('[data-act="oui"]').count(): await clic('[data-act="oui"]'); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("!!__B.etats[LG.L.id].etat.teams[0].gest.sponsor") and await pg.evaluate("!!S.sponsor"), 'sponsor signé auprès du serveur')
        await pg.evaluate("{const e=__B.etats[LG.L.id].etat.teams[0];if(e.or<120){e.or=120;S.teams[0].or=120}sous.club='stade';rendre()}"); or0 = await pg.evaluate("S.teams[0].or"); await trouver_et_cliquer('[data-act="stade"]:not([disabled])')
        if await pg.locator('[data-act="oui"]').count(): await clic('[data-act="oui"]'); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("S.teams[0].or") < or0 and await pg.evaluate("__B.etats[LG.L.id].etat.teams[0].or") == await pg.evaluate("S.teams[0].or"), 'amélioration du stade payée côté serveur')
        # --- mercato : l'onglet Marché du solo montre les enchères
        await clic('[data-act="vue"][data-v="marche"]'); verifier('il rouvre après la journée' in (await txt()).lower(), 'marché commun fermé en début de saison : le grand mercato est annoncé')
        await clic('[data-l="mercOng"][data-v="ech"]'); verifier('nouvelle proposition' in (await txt()).lower(), 'onglet des échanges entre amis'); await pg.screenshot(path=SORTIE + '/ecran8b_echanges.png', full_page=True); await clic('[data-l="mercOng"][data-v="ench"]')
        # 18/12 : pour la suite (enchères), le commissaire ouvre le marché à chaque journée
        await pg.evaluate("(async()=>{const E=__B.etats[LG.L.id].etat;E.reglages.marcheQuotidien=true;E.marche=__Jeu.marcheCommun(E);await __Jeu.publier(__db,LG.L.id,E);await ligueRecharger()})()"); await pg.wait_for_timeout(800)
        await clic('[data-act="vue"][data-v="marche"]'); verifier('ouvert jusqu' in (await txt()).lower(), 'mercato ouvert dans l\'onglet Marché')
        await clic('[data-l="mercOng"][data-v="prive"]'); await pg.wait_for_timeout(300)
        if await pg.locator('.ligne-marche[data-l="lgOuvrir"]').count(): await pg.locator('.ligne-marche[data-l="lgOuvrir"]').first.click(); await pg.wait_for_timeout(300)  # Labo : liste courte, on ouvre la première offre
        verifier('achat immédiat' in (await txt()).lower() and await pg.locator('[data-l="prive"]').count() >= 1 and 'petite annonce' in (await txt()).lower(), 'onglet des offres privées, avec les petites annonces')
        await pg.evaluate("{const e=__B.etats[LG.L.id].etat.teams[0];e.or=Math.max(e.or,400)}")
        await clic('.lg-annonce summary'); await clic('[data-l="annonce"][data-v="2"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(600); await pg.keyboard.press('Escape')
        verifier(await pg.evaluate("!!(__B.etats[LG.L.id].etat.teams[0].gest.annonce)"), 'petite annonce passée et payée')
        await pg.evaluate("{const e=__B.etats[LG.L.id].etat.teams[0];e.or=Math.max(e.or,400);S.teams[0].or=e.or}"); n0 = await pg.evaluate("__B.etats[LG.L.id].etat.teams[0].joueurs.length")
        if await pg.locator('[data-l="prive"]:not([disabled])').count():
            await pg.locator('[data-l="prive"]:not([disabled])').first.click(); await pg.wait_for_timeout(300); await clic('[data-act="oui"]'); await pg.wait_for_timeout(700); await pg.keyboard.press('Escape')
            verifier(await pg.evaluate("__B.etats[LG.L.id].etat.teams[0].joueurs.length") == n0 + 1 or await pg.evaluate("!!(__B.etats[LG.L.id].etat.teams[0].gest||{}).attente"), 'offre privée achetée tout de suite (dans l\'équipe ou en attente)')
        else: print('  (offre privée non achetable dans ce tirage : effectif plein)')
        await pg.screenshot(path=SORTIE + '/ecran_offres.png', full_page=True); await clic('[data-l="mercOng"][data-v="ench"]')
        mid = await pg.evaluate("LG.vue.marche[0].id"); mpl = await pg.evaluate("LG.vue.marche[0].plancher")
        verifier(await pg.evaluate("LG.vue.marche.every(p=>p.f===undefined&&p.vu)"), 'au marché : seulement les notes vues par mon chineur')
        if await pg.locator('.ligne-marche[data-l="lgOuvrir"][data-id="%d"]' % mid).count(): await clic('.ligne-marche[data-l="lgOuvrir"][data-id="%d"]' % mid); await pg.wait_for_timeout(300)  # Labo : liste courte
        await pg.fill('[data-mise="%d"]' % mid, str(mpl + 3)); await clic('[data-l="miser"][data-id="%d"]' % mid)
        refus = await pg.evaluate("message&&message.titre")
        verifier(refus in ('Effectif complet', 'Mise trop haute') or await pg.evaluate("__B.encheres.some(e=>e.tour==='mercato-1'&&e.club_index===0)"), 'mise de mercato déposée, ou refusée pour une bonne raison (%s)' % refus)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SORTIE + '/ecran8_mercato.png')
        verifier('ligues' in (await pg.locator('[data-l="sortirClub"]').first.inner_text()).lower(), '« ‹ Mes ligues » pour quitter son club (une seule navigation)')
        await clic('[data-l="sortirClub"]'); verifier('prochain match' in (await txt()).lower(), 'Les matchs de la ligue (onglet Ligue du club)')
        # --- le créateur envoie un cadeau à son propre club, puis un joueur sur mesure
        await clic('[data-l="onglet"][data-v="commissaire"]'); verifier('Créateur' in await txt() and 'Rythme de la ligue' in await txt(), 'rythme et créateur affichés')
        # LABO : notifications dans l'appli
        await pg.evaluate("localStorage.removeItem('woodbowl-vu-'+LG.id);LG.ordres=null;LG.mises={};window.__maintenant=()=>Date.parse(LG.L.etat.horaires.mercato)-3600000"); await clic('[data-l="onglet"][data-v="matchs"]'); n_avis = await pg.locator('.lg-avis .avis').count()
        if not n_avis: print(await pg.evaluate("JSON.stringify([LG.L.phase,LG.L.etape,(LG.gazettes||[]).length,!!LG.ordres,LG.L.etat.horaires])"))
        verifier(n_avis >= 1 and 'mercato ferme dans 1 h' in await txt(), 'notifications affichées : ' + str(n_avis)); await pg.screenshot(path=SORTIE + '/ecran_avis.png')
        await pg.evaluate("window.__maintenant=()=>Date.parse(LG.L.etat.horaires.match)-3*3600000;rendre()"); verifier('pas passé régler votre équipe pour le match de ce soir' in await txt(), 'rappel : équipe pas réglée')
        await pg.evaluate("delete window.__maintenant;rendre()")
        await clic('[data-l="onglet"][data-v="commissaire"]')
        # LABO : outils du commissaire
        await clic('[data-l="suivi"]'); await pg.wait_for_timeout(400)
        verifier('réglée' in await txt() or 'pas encore' in await txt(), 'tableau « Qui est prêt ? »')
        await pg.fill('[data-cs="po"]', '-7'); await pg.fill('#lg-cs-motif', 'Amende pour retard'); await clic('[data-l="caisse"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(500); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        verifier('Amende pour retard' in json.dumps(await pg.evaluate("LG.L.etat.ligueNews||[]"), ensure_ascii=False), 'caisse corrigée et annoncée')
        await pg.screenshot(path=SORTIE + '/ecran_commissaire_outils.png', full_page=True)
        await clic('[data-l="onglet"][data-v="club"]'); await pg.wait_for_timeout(500); av = await pg.evaluate("S.teams[0].or")
        await clic('[data-l="sortirClub"]'); await clic('[data-l="onglet"][data-v="commissaire"]'); await pg.wait_for_timeout(300)
        await pg.fill('[data-hap="po"]', '40'); await pg.fill('#lg-hap-texte', 'Merci pour tes retours.'); await clic('[data-l="happening"]'); await pg.wait_for_timeout(400); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await clic('[data-l="onglet"][data-v="club"]'); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate("S.teams[0].or") == av + 40, 'virement encaissé tout de suite (21/12), rien à accepter')
        await pg.wait_for_timeout(300)
        if not await pg.locator('.courrier-voile').count(): await pg.locator('[data-act="boite"]').first.click(); await pg.wait_for_timeout(400)  # le virement se lit dans la boîte aux lettres ✉
        _ok = await pg.evaluate("(()=>{const c=document.querySelector('.courrier-voile .courrier');return !!c&&c.textContent.includes('+40 po')&&c.textContent.includes('Merci pour tes retours.')})()")
        verifier(_ok, 'le virement est au courrier « Virement de la ligue »'); await fermer_boite()
        await clic('[data-l="sortirClub"]'); await clic('[data-l="onglet"][data-v="commissaire"]'); await pg.select_option('[data-sel="hap:k"]', 'joueur'); await pg.wait_for_timeout(200)
        await pg.fill('#lg-hap-nom', 'Hugo le Terrible'); await pg.fill('[data-hap="f"]', '90'); await clic('[data-l="happening"]'); await pg.wait_for_timeout(400); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await clic('[data-l="onglet"][data-v="club"]'); await pg.wait_for_timeout(500)
        await ouvrir_boite()  # 18/12 (ergonomie, étape 3) : la lettre est dans la boîte aux lettres ✉
        verifier('Hugo le Terrible' in await txt(), 'le joueur sur mesure frappe à la porte')
        await pg.screenshot(path=SORTIE + '/ecran9_happening.png')
        if await pg.locator('.lettre [data-act="evtPlusTard"]').count(): verifier(True, 'Labo : le rebondissement arrive comme une lettre'); await clic('.lettre [data-act="evtPlusTard"]')
        await fermer_boite(); await clic('[data-l="sortirClub"]')
        await clic('[data-l="onglet"][data-v="commissaire"]'); await pg.evaluate("document.querySelector('details.lg-reg').open=true"); await pg.wait_for_timeout(200); await pg.select_option('[data-sel="reg:heure"]', '20'); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("__B.etats[LG.L.id].etat.reglages.heure") == 20, 'heure du coup d\'envoi réglée à 20 h')
        await pg.select_option('[data-sel="reg:mode"]', 'valid'); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate("__B.etats[LG.L.id].etat.reglages.mode") == 'valid' and 'Délai maximal' in await txt(), 'rythme « dès que tout le monde a validé »')
        verifier(await pg.locator('[data-l="onglet"][data-v="mercato"]').count() == 0 and await pg.locator('[data-l="onglet"][data-v="ligue"]').count() == 0, 'plus d\'onglets Ligue et Mercato en double'); await clic('[data-l="onglet"][data-v="club"]'); await pg.wait_for_timeout(400); await clic('[data-act="vue"][data-v="marche"]'); await pg.wait_for_timeout(300)
        verifier(await pg.locator('[data-l="valider"]').count() == 0, 'au marché, pas de bouton de validation : il est dans l\'onglet Match')
        await clic('nav [data-act="vue"][data-v="vestiaire"]'); await pg.wait_for_timeout(300)
        if await pg.locator('[data-act="sous"][data-v="vestiaire:match"]').count(): await clic('[data-act="sous"][data-v="vestiaire:match"]'); await pg.wait_for_timeout(300)
        if await pg.locator('[data-l="valider"][data-v="mercato"]').count():
            await pg.wait_for_timeout(1600)  # un appui dans la 1re seconde et demie après l'apparition de l'étape est ignoré (double appui)
            await clic('[data-l="valider"][data-v="mercato"]'); await pg.wait_for_timeout(300)
            if await pg.locator('[data-act="oui"]').count(): await clic('[data-act="oui"]')
            await pg.wait_for_timeout(600); await pg.keyboard.press('Escape')
            verifier(await pg.evaluate("(__B.etats[LG.L.id].etat.srv.valides||[]).length") >= 1 or await pg.evaluate("__B.etats[LG.L.id].etat.srv.etape") != 'mercato', 'mercato validé')
        else: verifier(False, 'bouton « Mercato et équipe prêts » dans l\'onglet Match')
        await clic('[data-l="sortirClub"]'); await clic('[data-l="onglet"][data-v="commissaire"]'); await pg.select_option('[data-sel="reg:mode"]', 'fixe'); await pg.wait_for_timeout(400)
        # pause / reprise, puis une journée complète en deux clics
        await clic('[data-l="onglet"][data-v="commissaire"]'); await clic('[data-l="pause"]'); await pg.wait_for_timeout(400)
        verifier('Ligue en pause' in await txt(), 'pause affichée'); await clic('[data-l="reprendre"]'); await pg.wait_for_timeout(400)
        for k in range(2):
            await clic('[data-l="lancer"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(600)
        await clic('[data-l="onglet"][data-v="matchs"]'); verifier('journée 1 sur 14' in await txt() and 'match amical' in (await txt()).lower(), 'le match amical joué, la saison n\'a pas avancé')
        for k in range(2):
            await clic('[data-l="onglet"][data-v="commissaire"]'); await clic('[data-l="lancer"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(600)
        await clic('[data-l="onglet"][data-v="matchs"]'); verifier('journée 2 sur 14' in await txt(), 'une journée jouée')
        await clic('[data-l="onglet"][data-v="matchs"]'); await pg.wait_for_timeout(500)
        verifier('journée 1' in await txt() and await pg.locator('.lg-match').count() == 4, 'onglet « Les matchs » : les 4 matchs de la journée')
        await clic('[data-l="edition"][data-v="1"]'); verifier('match amical' in await txt(), 'le match amical dans « Les matchs »')
        await clic('.lg-match-tete'); await pg.wait_for_timeout(200)
        verifier(await pg.locator('.lg-recit .minute').count() == 0 and await pg.locator('[data-l="edRecit"]').count() == 1, 'résultat en ligne : titre et chapeau, le récit entier sur demande (ergonomie 18/12)')
        await clic('[data-l="edRecit"]'); await pg.wait_for_timeout(200)
        verifier(await pg.locator('.lg-recit p').count() >= 3 and 'du match' in await txt(), 'récit complet d\'un autre match')
        await pg.screenshot(path=SORTIE + '/ecran_matchs.png', full_page=True)
        await clic('[data-l="onglet"][data-v="matchs"]')
        verifier('Prochain match' in await txt() and 'Aller à mon club' in await txt(), 'l\'étape en cours en tête de « Les matchs »')
        verifier(await pg.locator('[data-l="onglet"][data-v="gazette"]').count() == 0, 'plus d\'onglet Gazette en double')
        # 21/12 (une seule navigation) : on quitte son club (« ‹ Mes ligues ») et on rouvre la ligue : on entre directement dans son club, et le match pas encore vu se rejoue
        await pg.evaluate("localStorage.setItem('wb-direct','1');localStorage.setItem('wb-direct-vu-'+LG.id,'pas-encore-vu')")
        await pg.click('[data-l="sortirClub"]'); await pg.wait_for_timeout(500); verifier(await pg.locator('[data-l="ouvrir"]').count() >= 1, '« ‹ Mes ligues » ramène à la liste des ligues')
        await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(1200)
        # 29/12 (Juju) : ouvrir la ligue montre toujours la même page ; tant que le match n'est pas vu, elle n'en dit pas le résultat
        verifier(await pg.evaluate("!S&&ecran==='multi'") and await pg.locator('.ecran-menu.lg [data-l="onglet"][data-v="club"]').count() >= 1, 'ouvrir la ligue mène à la page de la ligue (Mon club, Les matchs, Membres…)')
        page_l = await txt(); verifier('Votre match est joué' in page_l and 'Voir mon match' in page_l and await pg.locator('.lg-match').count() == 0, 'le résultat du match pas encore vu ne se lit pas sur cette page')
        await pg.locator('.ecran-menu.lg [data-l="avis"][data-v="match"]').first.click(); await pg.wait_for_timeout(1200)
        verifier(await pg.evaluate("!!(S&&S.enLigue)"), '« Voir le match » mène dans son club')
        verifier(await pg.locator('.direct-voile').count() == 1, 'le dernier match pas encore vu se rejoue en direct à l\'ouverture du club')
        txt_d = await pg.locator('.direct-voile').inner_text(); print('   (direct :', 'manqué' in txt_d and 'journées manquées annoncées' or 'une seule journée', ')')
        # 21/12 (Juju) : rien du résultat derrière le direct (ni la une ni sa star, ni score, classement, caisse, médaille, deuil)
        RIEN = "!document.querySelector('.entete,nav.onglets,.gazette,.une-photo,.une-score,.toast-med,.deuil,.lg-bandeau')&&!!document.querySelector('.direct-fond')"
        verifier(await pg.evaluate(RIEN), 'début du direct : rien du résultat derrière')
        await pg.screenshot(path=SORTIE + '/direct_debut.png')
        await pg.wait_for_timeout(5000)
        verifier(await pg.evaluate(RIEN), 'milieu du direct : rien du résultat derrière')
        await pg.screenshot(path=SORTIE + '/direct_milieu.png')
        for _ in range(60):
            if await pg.evaluate("!direct||!!direct.fini"): break
            await pg.wait_for_timeout(500)
        verifier(await pg.evaluate(RIEN), 'fin du direct : toujours rien derrière avant « Lire la gazette »')
        await pg.screenshot(path=SORTIE + '/direct_fin.png')
        n_cl = 0
        while await pg.locator('[data-act="deuil-ok"]').count(): await pg.locator('[data-act="deuil-ok"]').first.click(); await pg.wait_for_timeout(300)
        while await pg.locator('[data-act="finDirect"]').count() and n_cl < 3:
            while await pg.locator('[data-act="deuil-ok"]').count(): await pg.locator('[data-act="deuil-ok"]').first.click(); await pg.wait_for_timeout(300)
            await pg.locator('[data-act="finDirect"]').first.click(); await pg.wait_for_timeout(400); n_cl += 1
        verifier(await pg.locator('.direct-voile').count() == 0 and await pg.evaluate("vue") == 'gazette' and await pg.evaluate("pageG") == 0, 'après le direct, on arrive sur la gazette du match, à la une')
        await pg.evaluate("localStorage.setItem('wb-eff-vue','liste');localStorage.setItem('wb-direct','0');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-install-vu','1');localStorage.setItem('wb-code-note','1');localStorage.setItem('wb-mode','expert')")
        await clic('nav [data-act="vue"][data-v="gazette"]'); await pg.wait_for_timeout(600)
        verifier(await solo() and await pg.locator('article.gazette').count() == 1 and await pg.evaluate("S.gazettes.length") == 2 and await pg.evaluate("!!S.gazettes.find(g=>g.amical)"), 'la gazette du solo (amical + journée 1)')
        n = await pg.locator('.gz-nav .pt[data-act="pageG"]').count()
        for k in range(n):
            await clic('.gz-nav .pt[data-act="pageG"][data-v="%d"]' % k)
        verifier(n >= 4, 'toutes les pages de la gazette se feuillettent (%d pages)' % n)
        await pg.screenshot(path=SORTIE + '/ecran10_gazette.png')
        await clic('[data-act="vue"][data-v="vestiaire"]'); verifier(await pg.locator('.vos-chances, .tr-ch').count() == 1, 'vestiaire de la journée suivante')
        await clic('nav [data-v="effectif"]'); await clic('.sous-eff [data-act="sous"][data-v="vestiaire:equipe"]'); await pg.wait_for_timeout(300); verifier(await pg.locator('.rj .rj-peuple').count() >= 6, 'peuple affiché sur chaque ligne de la composition (%d)' % await pg.locator('.rj .rj-peuple').count())
        # LABO 10/10 (t3) : écrans de mon club en ligue (équipe, match), plan d'un ami « tenu secret », réglage du président transmis au serveur
        await pg.screenshot(path=SORTIE + '/ecran_lg_equipe.png', full_page=True)
        await clic('nav [data-act="vue"][data-v="vestiaire"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=SORTIE + '/ecran_lg_match.png', full_page=True)
        dp = await pg.evaluate("(()=>{const A=S.teams.find(T=>T.enLigueHumain&&derniersPlans(T,3).length);return A?derniersPlansHTML(A):'aucun'})()")
        verifier(dp == 'aucun' or ('plan tenu secret' not in dp and 'formation inconnue' not in dp), 'roue « leurs derniers matchs » : plans des amis visibles après le match (décision de Juju, 17/12)')
        await pg.evaluate("vue='club';sous.club='options';rendre()"); await pg.wait_for_timeout(300)
        verifier(await pg.locator('[data-act="presMode"]').count() == 2, 'réglage du président en ligue (2 choix)')
        await clic('[data-act="presMode"][data-v="non"]'); await pg.wait_for_timeout(700)
        verifier(await pg.evaluate("!!(LG.vue&&LG.vue.club&&LG.vue.club.gest&&LG.vue.club.gest.presNon)"), 'le président se tait : réglage gardé au serveur')
        await pg.screenshot(path=SORTIE + '/ecran_lg_options.png', full_page=True)
        await clic('[data-act="presMode"][data-v="conseil"]'); await pg.wait_for_timeout(700); await pg.evaluate("vue='vestiaire';sous.vestiaire='match';rendre()")
        # le carnet de Barnabus (club géré pendant l'absence), rangé par « Merci Barnabus »
        await pg.evaluate("()=>{S.barnabus=['Journée 3 : j\\'ai composé l\\'équipe et réglé l\\'entraînement, consigne normale.'];sous.vestiaire='match';rendre()}"); await pg.wait_for_timeout(200)
        verifier(await pg.locator('.cr-ligne').count() == 1 and 'mot de l\'intendant' in (await pg.locator('.cr-ligne').inner_text()), 'la ligne du courrier annonce le mot de l\'intendant')
        await ouvrir_boite()
        verifier(await pg.locator('.courrier .carnet-barnabus').count() == 1 and 'Content de vous revoir' in await txt(), 'carnet de Barnabus affiché au retour, dans la boîte aux lettres')
        await pg.screenshot(path=SORTIE + '/ecran_barnabus.png')
        await clic('[data-act="carnetLu"]'); await pg.wait_for_timeout(200); verifier(await pg.locator('.carnet-barnabus').count() == 0, 'carnet rangé après « Merci Barnabus »'); await fermer_boite()
        # 18/12 (retouches) : les boutons des conseils de Barnabus, dans le courrier, en ligue : « Appliquer » règle et laisse « Fait : … », les autres ferment le courrier et mènent ailleurs
        await pg.evaluate("()=>{const l=leviersPronostic(S,S.choix,40);if(l&&l.leviers[0]){l.leviers[0].dv=Math.max(l.leviers[0].dv,.05);l.leviers[0].app=l.leviers[0].app||{tactique:'mur'}}leviersCache={cle:clePronostic(),r:l,calcul:false};sous.vestiaire='match';rendre()}"); await pg.wait_for_timeout(200)
        await ouvrir_boite()
        if await pg.locator('.courrier [data-act="levier"]').count():
            av = await pg.evaluate("JSON.stringify(S.choix)")
            await pg.locator('.courrier [data-act="levier"]').first.click(); await pg.wait_for_timeout(800)
            verifier(await pg.locator('.courrier .fait').count() >= 1 and await pg.evaluate("JSON.stringify(S.choix)") != av, 'courrier en ligue : « Appliquer » règle le match et laisse « Fait : … »')
            o = await pg.evaluate("__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu")
            ch = await pg.evaluate("[S.choix.tactique,S.choix.consigne]")
            verifier(o['tactique'] == ch[0] and o['consigne'] == ch[1], 'courrier en ligue : le réglage appliqué part au serveur ' + str([o.get('tactique'), o.get('consigne')]) + ' / ' + str(ch))
        else: verifier(False, 'courrier en ligue : un conseil « Appliquer » attendu')
        await pg.evaluate("document.querySelectorAll('.courrier details').forEach(d=>d.open=true)")  # 21/12 (lisibilité) : les rappels du club sont repliés sous « Et aussi »
        nav = await pg.evaluate("(()=>{const b=[...document.querySelectorAll('.courrier [data-act]')].find(b=>['sous','vue','vue-club'].includes(b.dataset.act));return b?b.dataset.act+'|'+b.dataset.v:''})()")
        if nav:
            a0, v0 = nav.split('|'); await pg.locator('.courrier [data-act="%s"][data-v="%s"]' % (a0, v0)).first.click(); await pg.wait_for_timeout(300)
            verifier(await pg.locator('.courrier').count() == 0 and not await pg.evaluate("courrierVu"), 'courrier en ligue : « ' + v0 + ' » ferme le courrier et mène à l\'écran')
        await pg.evaluate("vue='vestiaire';sous.vestiaire='match';rendre()"); await fermer_boite()
        # 18/12 (Juju) : la composition de dernière minute (étape ② du match) en ligue : toucher un remplaçant puis un titulaire les échange, et les ordres partent au serveur
        await pg.evaluate("mUI.etape='compo';mUI.plan=false;rendre()"); await pg.wait_for_timeout(200)
        if await pg.locator('.mc-banc .mc-v').count() and await pg.locator('.mc-jeu .mc-v').count():
            ib = int(await pg.locator('.mc-banc .mc-v').first.get_attribute('data-id')); it = int(await pg.locator('.mc-jeu .mc-v').first.get_attribute('data-id'))
            await pg.locator('.mc-banc .mc-v').first.click(); await pg.wait_for_timeout(150); await pg.locator('.mc-jeu .mc-v[data-id="%d"]' % it).click(); await pg.wait_for_timeout(900)
            dedans = await pg.evaluate("id=>onzeDe(moiT()).tit.some(p=>p.id===id)", ib)
            o = await pg.evaluate("__B.ordres.filter(x=>x.club_index===0).sort((a,b)=>a.journee-b.journee).pop().contenu")
            reel = await pg.evaluate("id=>LigueSolo.reelJoueur?LigueSolo.reelJoueur(id):id", ib)
            verifier(dedans and reel in o['titulaires'], 'composition de dernière minute en ligue : le remplaçant entre et les ordres partent au serveur')
            await pg.screenshot(path=SORTIE + '/ecran_lg_compo_match.png')
        else: verifier(False, 'composition de dernière minute en ligue : vignettes de terrain et de banc attendues ' + str(await pg.evaluate("[vue,sous.vestiaire,mUI.etape,document.querySelectorAll('.m-etape').length,document.querySelectorAll('.mc').length,document.querySelectorAll('.mc-jeu .mc-v').length,document.querySelectorAll('.mc-banc .mc-v').length,moiT().joueurs.length,!!courrierVu]")))
        await pg.evaluate("mUI.etape=null;rendre()")
        await clic('[data-act="guide"]'); await pg.wait_for_timeout(200); await pg.locator('summary:has-text("Volume")').click(); await pg.fill('[data-vol="volM"]', '40'); await pg.wait_for_timeout(100); verifier(await pg.evaluate("Son.reg.volM") == 40, 'volume de la musique réglable'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await clic('[data-act="vue"][data-v="ligue"]'); await clic('[data-act="vue"][data-v="marche"]'); await clic('[data-l="sortirClub"]')
        await clic('[data-l="onglet"][data-v="matchs"]')
        # sauvegardes : liste, fichier téléchargé puis restauré
        await clic('[data-l="onglet"][data-v="commissaire"]'); await pg.locator('summary:has-text("Sauvegardes de la ligue")').click(); await clic('[data-l="voirSauv"]'); await pg.wait_for_timeout(400)
        verifier('Copie du jour' in await txt() and 'Dernières étapes' in await txt(), 'sauvegardes : étapes et copie du jour listées')
        await pg.evaluate('LG.sauv=null')  # volet fermé au prochain dessin, comme pour Juju : le bouton doré doit quand même se voir
        await clic('[data-l="exporter"]'); await pg.wait_for_timeout(400)
        async with pg.expect_download() as tele:
            await pg.locator('[data-l="enregistrerFichier"]').click(timeout=3000)
        dl = await tele.value; chemin = SORTIE + '/ligue.json'; await dl.save_as(chemin)
        verifier(dl.suggested_filename.startswith('wood-bowl-') and dl.suggested_filename.endswith('.json'), 'fichier de la ligue téléchargé (' + dl.suggested_filename + ')')
        await pg.set_input_files('[data-fichier="ligue"]', chemin); await pg.wait_for_timeout(400)
        verifier('Restaurer ce fichier' in await txt(), 'confirmation avant de restaurer le fichier'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(700)
        verifier('restaurée depuis le fichier' in await txt(), 'ligue restaurée depuis le fichier')
        await pg.screenshot(path=SORTIE + '/ecran_sauvegardes.png', full_page=True)
        ok = await pg.query_selector('[data-act="ok"]')
        if ok: await ok.click()
        # exclusion puis code de reprise
        await clic('[data-l="onglet"][data-v="membres"]'); await clic('[data-l="exclure"][data-id="2"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(500)
        verifier('Club sans propriétaire' in await txt(), 'Léa exclue : club sans propriétaire'); await clic('[data-l="confier"][data-id="2"]'); await pg.wait_for_timeout(400)
        verifier('Code de reprise' in await txt(), 'code de reprise affiché')
        # LABO : le vestiaire. Ranger son club, le retrouver dans « Mes ligues », venir avec dans une nouvelle ligue
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await clic('[data-l="ranger"]'); verifier('Ranger une copie de votre club' in await txt(), 'confirmation avant de ranger le club'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(500)
        verifier('Rangé dans votre vestiaire' in await txt(), 'club rangé dans le vestiaire')
        ok = await pg.query_selector('[data-act="ok"]')
        if ok: await ok.click()
        await clic('[data-l="aller"][data-v="accueil"]'); await pg.wait_for_timeout(500)
        t0 = (await txt()).lower(); verifier('mon vestiaire' in t0 and 'les gros bras' in t0 and 'ligue de test' in t0, 'le club est dans « Mon vestiaire »')
        await pg.screenshot(path=SORTIE + '/ecran_vestiaire.png', full_page=True)
        await clic('[data-l="aller"][data-v="creer"]'); await pg.fill('#lg-nomLigue', 'Ligue du vestiaire'); await pg.fill('#lg-pseudo', 'Juju'); await pg.fill('#lg-club', 'Provisoire')
        await clic('[data-l="creer"]'); await pg.wait_for_timeout(400)
        await clic('[data-l="onglet"][data-v="commissaire"]'); await pg.select_option('[data-sel="reg:depart"]', 'vestiaire'); await pg.wait_for_timeout(500)
        verifier(await pg.locator('[data-sel="reg:caisseVestiaire"]').count() == 1 and 'Lancer la draft' in await txt(), 'réglage « chacun vient avec son club » : caisse et légendes réglables')
        await clic('[data-l="onglet"][data-v="ligue"]'); verifier('votre club pour cette ligue' in (await txt()).lower(), 'choix du club dans la salle d\'attente')
        await clic('[data-l="choisirVest"]'); await pg.wait_for_timeout(400); verifier('Vous venez avec ce club' in await txt(), 'Juju vient avec son club du vestiaire')
        await pg.screenshot(path=SORTIE + '/ecran_choix_vestiaire.png', full_page=True)
        await clic('[data-l="onglet"][data-v="commissaire"]'); verifier('Lancer la saison' in await txt(), 'sans nouveau club : « Lancer la saison » (pas de draft)')
        await clic('[data-l="demarrer"]'); await clic('[data-act="oui"]'); await pg.wait_for_timeout(700); await pg.screenshot(path=SORTIE + '/ecran_vest_depart.png', full_page=True)
        await pg.wait_for_timeout(500); verifier(await pg.evaluate("LG.L.phase") == 'saison' and (await solo() or await pg.locator('[data-l="onglet"][data-v="club"]').count() >= 1), 'la saison commence directement, « Mon club » ouvert')
        await clic('[data-l="aller"][data-v="accueil"]'); await pg.wait_for_timeout(300)
        await clic('[data-l="ouvrir"]:has-text("Ligue de test")'); await pg.wait_for_timeout(400); await clic('[data-l="onglet"][data-v="membres"]')
        # retour à l'accueil : la ligue est listée ; le solo marche toujours
        await pg.screenshot(path=SORTIE + '/ecran6_fin.png'); await clic('[data-l="aller"][data-v="accueil"]'); await pg.wait_for_timeout(300); verifier('ligue de test' in (await txt()).lower(), 'la ligue est dans « Vos ligues »')
        await clic('[data-act="ecran"][data-v="titre"]'); verifier('partie solo' in (await txt()).lower(), 'retour à l\'écran titre')
        await b.close()
        verifier(not errs, 'aucune erreur de page : ' + ' | '.join(errs))
    print('ÉCHEC : %d problème(s)' % len(echecs) if echecs else 'Tout est bon : création, inscriptions, membres, adjoint, draft, saison, pause, exclusion, reprise.')
    sys.exit(1 if echecs else 0)
asyncio.run(main())
