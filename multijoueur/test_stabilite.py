# Chasse aux états d'interface qui se perdent : python3 multijoueur/test_stabilite.py [--solo|--ligue] [--verbeux]
# (21/12, Juju : « quand on clique sur un onglet / un volet, il se referme derrière »)
# En SOLO puis en LIGUE (faux serveur dans la page), à 390×844, parcourt chaque onglet du bas et chaque sous-onglet,
# puis les fenêtres (fiche d'un joueur, club adverse, boîte aux lettres, guide, chances, album). Pour chaque écran :
#   - ouvre un à un chaque volet repliable (<details>), puis fait défiler à mi-page ;
#   - « secoue » l'écran : rendre(), et en ligue rafraîchissement du serveur (geste d'un autre ami, caisse qui bouge),
#     rafraîchissement après un geste à soi, nouveau rendre() ;
#   - vérifie que chaque volet ouvert l'est toujours, que le défilement n'a pas sauté, puis referme tout et vérifie
#     qu'ils restent fermés (y compris ceux qui s'ouvrent seuls) ;
#   - tape dans chaque champ de saisie, quitte le champ, secoue : le texte doit rester ;
#   - appuie sur un bouton, l'écran se redessine pendant l'appui, relâche : le toucher ne doit pas être « mangé ».
# En ligue, ensuite : un match tombe pendant qu'on regarde son club, une lettre arrive.
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, ouvrir_page, entrer_ligue, SOLO, RACINE, OUTILS
from playwright.async_api import async_playwright

ARGS = sys.argv[1:]
VERBEUX = '--verbeux' in ARGS
MODES = [m for m in ('solo', 'ligue') if '--' + m in ARGS] or ['solo', 'ligue']



echecs = []
def casse(mode, ecran, quoi):
    m = '%s · %s : %s' % (mode, ecran, quoi)
    if m not in echecs: echecs.append(m); print('  ✗', m)

async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mode in MODES:
            print('== %s' % mode.upper())
            pg, erreurs = await ouvrir_page(b, port, ligue=(mode == 'ligue'))
            if mode == 'ligue': await entrer_ligue(pg, 3)
            else: await pg.evaluate(SOLO)
            await pg.evaluate(OUTILS)
            await pg.evaluate("try{S.evt=null}catch(e){}")
            ok = lambda: None

            async def assurer_club():
                if mode == 'ligue' and not await pg.evaluate("!!(S&&S.enLigue)"):
                    for sel in ('[data-l="aller"][data-v="accueil"]', '[data-l="ouvrir"]', '[data-l="onglet"][data-v="club"]'):
                        if await pg.evaluate("!!(S&&S.enLigue)"): break
                        if sel == '[data-l="aller"][data-v="accueil"]' and await pg.locator('[data-l="ouvrir"]').count(): continue
                        if await pg.locator(sel).count(): await pg.locator(sel).first.click(); await pg.wait_for_timeout(500)
                    await pg.evaluate(OUTILS)

            async def fermer_parasites():
                await assurer_club()
                # après-match, médaille, lettre par-dessus, message : on les ferme (ce n'est pas l'objet du test)
                await pg.evaluate("__st.toutFermer();rendre()")
                for sel in ('[data-act="suiteOk"]', '[data-act="medOk"]', '[data-act="ok"]', '[data-l="accPasser"]', '.lettre [data-act="evtPlusTard"]'):
                    for _ in range(3):
                        e = await pg.query_selector(sel)
                        if not e or not await e.is_visible(): break
                        await e.click(); await pg.wait_for_timeout(120)

            async def secouer(n=2):
                await pg.evaluate("__st.secouer(%d)" % n); await pg.wait_for_timeout(150)

            async def tester(nom, scope='vue'):
                if scope == 'vue': await fermer_parasites()
                avant_ecran = await pg.evaluate("__st.ecran()")
                # 1) ouvrir chaque volet fermé, l'un après l'autre (les volets imbriqués apparaissent au passage suivant)
                essayes, ouverts = set(), []
                for _ in range(3):
                    neufs = [x['k'] for x in await pg.evaluate("__st.etat(%r)" % scope) if x['v'] and not x['o'] and x['k'] not in essayes]
                    if not neufs: break
                    for k in neufs[:30]:
                        essayes.add(k)
                        pt = await pg.evaluate("__st.viser(%r,%s)" % (scope, json.dumps(k)))
                        if not pt: continue
                        await pg.mouse.click(pt[0], pt[1]); await pg.wait_for_timeout(60)
                        e = {x['k']: x for x in await pg.evaluate("__st.etat(%r)" % scope)}
                        if k in e and e[k]['o']: ouverts.append(k)
                        elif k in e: casse(mode, nom, 'le volet « %s » ne s\'ouvre pas au toucher' % k)
                        else: casse(mode, nom, 'le volet « %s » disparaît quand on le touche' % k)
                        if await pg.evaluate("__st.ecran()") != avant_ecran:
                            casse(mode, nom, 'toucher le volet « %s » change d\'écran' % k); return
                pos = await pg.evaluate("__st.milieu(%r)" % scope)
                await secouer()
                e = {x['k']: x for x in await pg.evaluate("__st.etat(%r)" % scope)}
                for k in ouverts:
                    if k not in e: casse(mode, nom, 'le volet ouvert « %s » a disparu après le rafraîchissement' % k)
                    elif not e[k]['o']: casse(mode, nom, 'le volet « %s » se referme au rafraîchissement' % k)
                if await pg.evaluate("__st.ecran()") != avant_ecran: casse(mode, nom, 'le rafraîchissement change d\'écran : %s → %s (%s)' % (avant_ecran, await pg.evaluate("__st.ecran()"), await pg.evaluate("__st.racines('ov').map(e=>e.className+' : '+e.innerText.slice(0,80).replace(/\\s+/g,' ')).join(' ¦ ')")))
                pos2 = await pg.evaluate("__st.defil(%r)" % scope)
                if pos[0] == pos2[0] and abs(pos[1] - pos2[1]) > 30: casse(mode, nom, 'le défilement saute au rafraîchissement (%d → %d px)' % (pos[1], pos2[1]))
                # 1b) un geste DANS un volet ouvert (bouton du volet) ne doit pas le refermer
                for k in ouverts[:12]:
                    b = await pg.evaluate("""([scope,k])=>{const x=__st.volets(scope).find(v=>v.k===k);if(!x||!x.d.open)return null;
                      const L=[...x.d.querySelectorAll(':scope>*:not(summary) [data-act],:scope>*:not(summary)[data-act],:scope>*:not(summary) [data-l]')].filter(b=>__st.vis(b)&&!b.disabled&&b.tagName!=='SELECT'&&b.tagName!=='INPUT'&&!/^(vue|sous|sous-vue|ecran|titre|ouvrir|vue-club|reglages|preparer|voile|fermer-x|fermerCourrier|onglet|aller|quitter|supprimer|jouer|lancer|raz|importer|exporter)$/.test(b.dataset.act||b.dataset.l||''));
                      const b=L[0];if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!e||!b.contains(e))return null;return[r.left+r.width/2,r.top+r.height/2,(b.dataset.act||b.dataset.l)+(b.dataset.v?':'+b.dataset.v:'')]}""", [scope, k])
                    if not b: continue
                    e0 = await pg.evaluate("__st.ecran()")
                    await pg.mouse.click(b[0], b[1]); await pg.wait_for_timeout(250)
                    for sel in ('[data-act="non"]', '[data-act="ok"]'):
                        if await pg.locator(sel).count(): await pg.locator(sel).first.click(); await pg.wait_for_timeout(150)
                    if await pg.evaluate("__st.ecran()") != e0: await pg.evaluate("(e)=>__st.restaurer(e)", e0); continue
                    await secouer(1)
                    e = {x['k']: x for x in await pg.evaluate("__st.etat(%r)" % scope)}
                    if k in e and e[k]['v'] and not e[k]['o']: casse(mode, nom, 'le volet « %s » se referme quand on touche son bouton « %s »' % (k, b[2]))
                # 1c) les boutons qui déplient quelque chose (aria-expanded) restent dépliés
                for _ in range(1):
                    lst = await pg.evaluate("""(scope)=>__st.racines(scope).flatMap(r=>[...r.querySelectorAll('[aria-expanded="false"][data-act],[aria-expanded="false"][data-l]')]).filter(b=>__st.vis(b)).slice(0,6).map(b=>{const t=(b.dataset.act||b.dataset.l)+'|'+(b.dataset.v||'');return t})""", scope)
                    for t in lst:
                        a, v = t.split('|')
                        sel = '[data-%s="%s"]%s[aria-expanded]' % ('act' if await pg.locator('[data-act="%s"]' % a).count() else 'l', a, '[data-v="%s"]' % v if v else '')
                        loc = pg.locator(sel).first
                        if not await loc.count() or not await loc.is_visible(): continue
                        e0 = await pg.evaluate("__st.ecran()")
                        await loc.click(); await pg.wait_for_timeout(200)
                        if await loc.count() and await loc.get_attribute('aria-expanded') == 'true':
                            await secouer(1)
                            if await loc.count() and await loc.get_attribute('aria-expanded') != 'true': casse(mode, nom, 'le bouton dépliant %s se replie au rafraîchissement' % sel)
                            if await loc.count() and await loc.is_visible(): await loc.click(); await pg.wait_for_timeout(150)
                        if await pg.evaluate("__st.ecran()") != e0: await pg.evaluate("(e)=>__st.restaurer(e)", e0)
                # 1d) après chaque geste qui reste sur l'écran (bouton qui déplie, choix, composition…), un rafraîchissement ne défait rien
                for x in (await pg.evaluate("__st.boutons(%r)" % scope))[:int(os.environ.get('GESTES', '18'))]:
                    sel = '[data-%s="%s"]' % ('act' if await pg.locator('[data-act="%s"]' % x['a']).count() else 'l', x['a']) + ('[data-v="%s"]' % x['v'] if x['v'] else '') + ('[data-id="%s"]' % x['id'] if x['id'] else '')
                    loc = pg.locator(sel).first
                    if not await loc.count() or not await loc.is_visible(): continue
                    e0 = await pg.evaluate("__st.ecran()")
                    try: await loc.click(timeout=2000)
                    except Exception: continue
                    await pg.wait_for_timeout(30)
                    dialogue = False
                    for sd in ('[data-act="non"]', '[data-act="ok"]', '[data-act="medOk"]', '[data-act="suiteOk"]'):
                        if await pg.locator(sd).count(): dialogue = True; await pg.locator(sd).first.click(); await pg.wait_for_timeout(100)
                    if mode == 'ligue' and not await pg.evaluate("!!(S&&S.enLigue)"):
                        print('   (%s : « %s » %s ramène aux écrans de la ligue)' % (nom, x['t'] or x['a'], sel)); await assurer_club(); await pg.evaluate("(e)=>__st.restaurer(e)", e0); continue
                    if dialogue or await pg.evaluate("__st.ecran()") != e0:
                        await pg.evaluate("(e)=>__st.restaurer(e)", e0); continue
                    etat_ordres = "(()=>{const J=S.teams[0].joueurs,f=c=>J.filter(c).map(p=>p.id);return JSON.stringify([S.choix,S.entrMode,S.teams[0].brassard,f(p=>p.titulaire).sort(),f(p=>!p.titulaire&&!p.auBanc&&!p.reserve),f(p=>p.reserve&&!p.titulaire),f(p=>p.auBanc&&!p.titulaire&&!p.reserve).sort(),J.map(p=>p.id+'_'+p.entr).sort()])})()"
                    o0 = await pg.evaluate(etat_ordres)
                    if mode == 'ligue':
                        # un rafraîchissement tombe tout de suite (moins de 350 ms : les ordres ne sont pas encore partis au serveur)
                        await secouer(1); o1 = await pg.evaluate(etat_ordres)
                        if o1 != o0: casse(mode, nom, 'après « %s » (%s), un rafraîchissement immédiat défait le réglage (compo, plan, consigne ou entraînement)' % (x['t'] or x['a'], sel))
                    await pg.wait_for_timeout(400)  # les calculs en arrière-plan (conseils du stratège) finissent
                    t1 = await pg.evaluate("rendre();__st.photo(%r)" % scope); await pg.wait_for_timeout(100); t2 = await pg.evaluate("rendre();__st.photo(%r)" % scope)
                    if t1 != t2: continue  # écran qui bouge tout seul (minuterie, hasard d'affichage) : pas comparable
                    await secouer(1); t3 = await pg.evaluate("__st.photo(%r)" % scope)
                    if t3 != t1:
                        a, c = t1.split('\n'), t3.split('\n'); d = next((i for i in range(min(len(a), len(c))) if a[i] != c[i]), min(len(a), len(c)))
                        casse(mode, nom, 'après « %s » (%s), le rafraîchissement défait l\'écran : « %s » → « %s »' % (x['t'] or x['a'], sel, (a[d] if d < len(a) else '∅')[:70], (c[d] if d < len(c) else '∅')[:70]))
                # 2) tout refermer (y compris les volets ouverts d'office) : ils doivent rester fermés
                fermes = []
                for x in reversed(await pg.evaluate("__st.etat(%r)" % scope)):
                    if not (x['v'] and x['o']): continue
                    pt = await pg.evaluate("__st.viser(%r,%s)" % (scope, json.dumps(x['k'])))
                    if not pt: continue
                    await pg.mouse.click(pt[0], pt[1]); await pg.wait_for_timeout(40); fermes.append(x['k'])
                await secouer()
                e = {x['k']: x for x in await pg.evaluate("__st.etat(%r)" % scope)}
                for k in fermes:
                    if k in e and e[k]['o'] and e[k]['v']: casse(mode, nom, 'le volet « %s », refermé à la main, se rouvre au rafraîchissement' % k)
                # 3) une saisie en cours (champ quitté sans valider) survit au rafraîchissement
                cles = await pg.evaluate("__st.champs(%r).map(e=>[__st.cle(e),e.type])" % scope)
                tapes = {}
                for c, t in cles[:8]:
                    loc = pg.locator(('#app>.vue ' if scope == 'vue' else '#app ') + c).first if c.startswith('[') or c.startswith('#') else None
                    if not loc or not await loc.count() or not await loc.is_visible(): continue
                    val = '37' if t == 'number' else 'Gourdin'
                    try: await loc.fill(val)
                    except Exception: continue
                    tapes[c] = val
                if tapes:
                    # avec le curseur dans le dernier champ (un minuteur redessine l'écran), puis champ quitté
                    await pg.evaluate("rendre()")
                    last = list(tapes)[-1]
                    if not await pg.evaluate("(c)=>!!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches('#app '+c))", last): casse(mode, nom, 'le champ %s perd le curseur quand l\'écran se redessine' % last)
                    await pg.evaluate("document.activeElement&&document.activeElement.blur()"); await secouer()
                    for c, val in tapes.items():
                        v = await pg.evaluate("(c)=>{const e=document.querySelector('#app '+c);return e?e.value:null}", c)
                        if v != val: casse(mode, nom, 'la saisie dans %s est effacée au rafraîchissement (« %s » → « %s »)' % (c, val, v))
                if VERBEUX: print('   %s : %d volets ouverts, %d refermés, %d champs' % (nom, len(ouverts), len(fermes), len(tapes)))
                return len(ouverts)

            async def toucher_mange(nom, sel, attendu):
                await fermer_parasites()
                loc = pg.locator(sel).first
                if not await loc.count(): return
                await loc.scroll_into_view_if_needed(); bb = await loc.bounding_box()
                if not bb: return
                await pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.mouse.down()
                await pg.evaluate("rendre()"); await pg.wait_for_timeout(50)
                await pg.mouse.up(); await pg.wait_for_timeout(250)
                if not await pg.evaluate(attendu): casse(mode, nom, 'le toucher sur %s est « mangé » quand l\'écran se redessine pendant l\'appui' % sel)

            # ---------- les onglets du bas et leurs sous-onglets ----------
            nav = await pg.evaluate("[...document.querySelectorAll('#app>nav button')].map(b=>({o:b.dataset.o||b.dataset.v,t:b.innerText.trim()}))")
            total = 0
            for i, o in enumerate(nav):
                sel_nav = '#app>nav button[data-o="%s"]' % o['o'] if await pg.locator('#app>nav button[data-o="%s"]' % o['o']).count() else '#app>nav button[data-v="%s"]' % o['o']
                await fermer_parasites(); await pg.locator(sel_nav).first.click(); await pg.wait_for_timeout(250)
                sous = await pg.evaluate("[...document.querySelectorAll('#app>.vue .sous button, #app>.vue>.sous button')].filter(b=>__st.vis(b)).map(b=>[b.dataset.act,b.dataset.v,b.innerText.replace(/\\s+/g,' ').trim()])")
                vus = set()
                for act, v, t in (sous or [[None, None, '']]):
                    if v in vus: continue
                    vus.add(v)
                    if act:
                        await fermer_parasites(); await pg.locator(sel_nav).first.click(); await pg.wait_for_timeout(120)
                        s2 = '#app>.vue .sous button[data-act="%s"][data-v="%s"]' % (act, v)
                        if not await pg.locator(s2).count(): continue
                        await pg.locator(s2).first.click(); await pg.wait_for_timeout(250)
                    await pg.evaluate("window.scrollTo(0,0)")
                    total += await tester(o['t'] + (' › ' + t if t else ''))
                # le toucher « mangé » : on appuie sur l'onglet suivant pendant que l'écran se redessine
                j = nav[(i + 1) % len(nav)]
                await toucher_mange('onglets', '#app>nav button[data-o="%s"], #app>nav button[data-v="%s"]' % (j['o'], j['o']), "!!document.querySelector('#app>nav [aria-current=\"page\"][data-o=\"%s\"], #app>nav [aria-current=\"page\"][data-v=\"%s\"]')" % (j['o'], j['o']))
            # ---------- l'écran du match : chaque étape, et la page de gazette ----------
            await pg.evaluate("vue='vestiaire';sous.vestiaire='match';fiche=null;rendre();window.scrollTo(0,0)")
            etapes = await pg.evaluate("[...document.querySelectorAll('[data-act=\"etape\"]')].map(b=>b.dataset.v)")
            for k in etapes:
                await pg.evaluate("vue='vestiaire';sous.vestiaire='match';mUI.etape=null;mUI.plan=false;rendre()")
                await pg.locator('[data-act="etape"][data-v="%s"]' % k).first.click(); await pg.wait_for_timeout(250)
                if await pg.evaluate("mUI.etape") != k: casse(mode, 'Match', 'l\'étape « %s » ne s\'ouvre pas' % k); continue
                total += await tester('Match › étape %s' % k)
                if await pg.evaluate("mUI.etape") != k: casse(mode, 'Match', 'l\'étape « %s » se referme au rafraîchissement' % k)
            await pg.evaluate("mUI.etape=null;mUI.plan=false;mUI.aff=false;rendre()")  # 25/12 (le terrain) : les étapes s'ouvrent en fenêtre ; on part de l'écran nu, sinon l'appui tombe sur le voile de la fenêtre restée ouverte
            await toucher_mange('Match', '[data-act="etape"]', "mUI.etape!==null")
            await pg.evaluate("vue='gazette';numero=-1;pageG=0;rendre()")
            n = await pg.evaluate("(()=>{try{return pagesGazette(S.gazettes[S.gazettes.length-1]).length}catch(e){return 1}})()")
            if n > 2:
                await pg.evaluate("tournerPage(2,true)"); await secouer()
                if await pg.evaluate("pageG") != 2: casse(mode, 'Gazette', 'la page tournée revient à la une au rafraîchissement')
                await pg.evaluate("pageG=0;rendre()")
            # ---------- les fenêtres ----------
            fenetres = [
                ('Fiche d\'un joueur', "vue='vestiaire';sous.vestiaire='equipe';rendre()", '#app>.vue [data-act="fiche"]', "fiche!==null"),
                ('Fiche d\'un club adverse', "vue='ligue';sous.ligue='classement';rendre()", '#app>.vue [data-act="club"]', "clubVu!==null"),
                ('Boîte aux lettres', "vue='vestiaire';sous.vestiaire='match';rendre()", '[data-act="boite"]', "!!courrierVu"),
                ("Guide", "rendre()", '[data-act="guide"]', "!!guide"),
                ('Vos chances', "vue='vestiaire';sous.vestiaire='match';rendre()", '[data-act="prono"]', "!!prono"),
                ('Album des signatures', "vue='vestiaire';sous.vestiaire='match';mUI.etape='plan';mUI.plan=true;rendre()", '[data-act="carnet"]', "!!carnetVu"),
            ]
            for nom, prep, sel, ouvert in fenetres:
                await fermer_parasites()
                await pg.evaluate("__st.toutFermer();" + prep + ";window.scrollTo(0,0)"); await pg.wait_for_timeout(200)
                loc = pg.locator(sel).first
                if not await loc.count() or not await loc.is_visible(): print('   (%s : bouton %s introuvable, écran sauté)' % (nom, sel)); continue
                await loc.click(); await pg.wait_for_timeout(300)
                if not await pg.evaluate(ouvert): casse(mode, nom, 'ne s\'ouvre pas'); continue
                total += await tester(nom, 'ov')
                if not await pg.evaluate(ouvert): casse(mode, nom, 'la fenêtre se referme au rafraîchissement')
            await pg.evaluate("fiche=null;clubVu=null;courrierVu=false;guide=false;prono=false;carnetVu=false;albumVu=false;rendre()")
            # ---------- ligue : un match tombe, une lettre arrive ----------
            if mode == 'ligue':
                await pg.evaluate("vue='club';sous.club='staff';rendre()")
                await pg.evaluate("""async()=>{const id=LG.L.id;window.__uid='u0';const v0=__B.ligues.find(l=>l.id===id).version;for(let i=0;i<4&&__B.ligues.find(l=>l.id===id).version===v0;i++)await __API_LIGUE.demande({action:'lancer',ligue:id})}""")
                await pg.evaluate("LG.touche=0;ligueRecharger(true)"); await pg.wait_for_timeout(1500)
                if await pg.evaluate("!!direct"):
                    await pg.evaluate("try{finDirect&&finDirect()}catch(e){}")
                await pg.wait_for_timeout(400); await fermer_parasites()
                # la lettre : un rebondissement arrive dans la gestion de mon club pendant que la boîte est ouverte
                await pg.evaluate("vue='vestiaire';sous.vestiaire='match';courrierVu=true;rendre()")
                await pg.evaluate("""async()=>{const v=__B.vues[LG.L.id+':0'];if(v&&v.club&&v.club.gest)v.club.gest.barnabus=(v.club.gest.barnabus||[]).concat([{t:'Un mot de Barnabus',j:99}]);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
                await pg.wait_for_timeout(300)
                if not await pg.evaluate("!!courrierVu"): casse(mode, 'Boîte aux lettres', 'se referme quand une lettre arrive')
            if erreurs: casse(mode, 'page', 'erreurs : ' + ' | '.join(erreurs[:5]))
            print('   %d volets ouverts et vérifiés' % total)
            await pg.close()
        await b.close()
    httpd.shutdown()
    print('ÉCHEC : %d cas' % len(echecs) if echecs else 'Tout est bon : volets, défilement, saisies et touchers survivent aux rafraîchissements.')
    sys.exit(1 if echecs else 0)

asyncio.run(main())
