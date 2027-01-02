# 01/01/2027 (Juju, maquettes 1 à 9) : TOUT DANS UN ÉCRAN. Gazette en feuilles (rien ne dépasse, rien n'est coupé, la page se tourne au doigt), ligue, club, effectif en jetons. python3 multijoueur/test_un_ecran.py [captures]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, PREFS
from playwright.async_api import async_playwright
O = sys.argv[1] if len(sys.argv) > 1 else None; KO = []; N = [0]
if O: os.makedirs(O, exist_ok=True)
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
INI = """g=>{R=graine(g);S=nouvellePartie('Les Novices',g%2?'nain':'humain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;ecran='jeu'}"""
JOUR = """()=>{if(S.phase==='inter')nouvelleSaison(S);if(S.fini)return;jouerJournee(S);S.evt=null;S.vest=null;message=null;medNouv.length=0;suite=[];decouvertes=[];ceremonie=null;deuil=null;numero=-1;pageG=0;vue='gazette';rendre();scrollTo(0,0)}"""
FEUILLES = """()=>{const P=pagesGazette(gzNumero()),R=[];for(let i=0;i<P.length;i++){pageG=i;rendre();document.querySelectorAll('.gz-liv>.gz-f').forEach(e=>{const d=e.scrollHeight-e.clientHeight;if(d>1)R.push(P[i].id+' dépasse de '+d)});if(/undefined|NaN|\\[object/.test(document.querySelector('.gz-liv').innerText))R.push(P[i].id+' texte cassé')}
  pageG=pagesGazette(gzNumero()).length-1;rendre();
  const dern=document.querySelectorAll('.gz-liv [data-act="preparer"]').length;return{n:P.length,R,dern,h:document.documentElement.scrollHeight-innerHeight,sais:S.phase==='saison'&&!S.fini,ids:P.map(p=>p.id)}}"""
async def m():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for nom, w, hh, n in (('telephone', 390, 844, 24), ('petit', 390, 700, 12), ('ordi', 1366, 660, 12)):
            tac = nom != 'ordi'; c = await b.new_context(viewport={'width': w, 'height': hh}, has_touch=tac, is_mobile=tac); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS + ";localStorage.setItem('wb-eff-vue','jetons')"); await pg.wait_for_timeout(1500)
            for g in (4, 9):
                await pg.evaluate(INI, g)
                for j in range(n):
                    await pg.evaluate(JOUR)
                    if j == 0: await pg.wait_for_timeout(500)
                    r = await pg.evaluate(FEUILLES)
                    v(not r['R'], '%s g%d match %d : %s' % (nom, g, j + 1, r['R'])); v(r['h'] <= 1, '%s g%d match %d : la page défile de %d' % (nom, g, j + 1, r['h'])); v(r['dern'] == (1 if r['sais'] else 0), '%s match %d : %d bouton(s) « Préparer » à la fin %s' % (nom, j + 1, r['dern'], r['ids'])); v(r['n'] <= 16, '%s match %d : %d feuilles %s' % (nom, j + 1, r['n'], r['ids']))
            # tourner la page : au doigt (ou à la souris), au coin, aux flèches ; puis « tout lire » et les anciens numéros
            for _ in range(6):
                if await pg.evaluate("pagesGazette(gzNumero()).length>5"): break
                await pg.evaluate(JOUR) # un jour de coupe sans nous, le journal n'a qu'une ou deux feuilles
            await pg.evaluate("()=>{pageG=0;rendre()}"); await pg.wait_for_timeout(200)
            v(await pg.locator('.gz-liv>.gz-f:not(.gz-rien)').count() == 1, nom + ' : le journal commence fermé, la une seule')
            if nom == 'ordi': await pg.evaluate('()=>{pageG=3;rendre()}'); v(await pg.locator('.gz-liv>.gz-f:not(.gz-rien)').count() == 2, 'ordi : ouvert, deux pages'); await pg.evaluate('()=>{pageG=0;rendre()}')
            bx = await pg.locator('.gz-liv').bounding_box(); y = bx['y'] + bx['height'] * .55
            async def glisse(a, z):
                bx = await pg.locator('.gz-liv').bounding_box()
                await pg.mouse.move(bx['x'] + bx['width'] * a, y); await pg.mouse.down(); await pg.mouse.move(bx['x'] + bx['width'] * z, y, steps=8); v(await pg.locator('.gz-couche').count() == 1, nom + ' : la feuille suit le doigt')
                if O: await pg.screenshot(path=O + '/tourne_%s.png' % nom)
                await pg.mouse.up(); await pg.wait_for_timeout(650)
            await glisse(.9, .3); v(await pg.evaluate("pageG") == 1, nom + ' : glisser vers la gauche avance'); v(await pg.locator('.gz-couche').count() == 0, nom + ' : plus de feuille en l\'air')
            await glisse(.1, .8); v(await pg.evaluate("pageG") == 0, nom + ' : glisser vers la droite recule')
            await glisse(.9, .8); await pg.wait_for_timeout(200); v(await pg.evaluate("pageG") in (0, 1), nom + ' : un petit geste ne casse rien'); await pg.evaluate("()=>{pageG=0;rendre()}")
            await pg.locator('.gz-liv>.gz-f .gz-coin').first.click(); await pg.wait_for_timeout(700); v(await pg.evaluate("pageG") == 1, nom + ' : le coin tourne la page')
            await pg.keyboard.press('ArrowLeft'); await pg.wait_for_timeout(700); v(await pg.evaluate("pageG") == 0, nom + ' : la flèche du clavier revient')
            await pg.locator('.gz-liv>.gz-f .gz-da button').click(); await pg.wait_for_timeout(200); v(await pg.locator('.ue-fen select.archives').count() == 1, nom + ' : les anciens numéros'); await pg.select_option('.ue-fen select.archives', '0'); await pg.wait_for_timeout(300); v(await pg.evaluate("numero===0&&!ueFen"), nom + ' : un ancien numéro s\'ouvre')
            await pg.evaluate("()=>{numero=-1;pageG=1;rendre()}"); await pg.wait_for_timeout(200); await pg.locator('.gz-liv>.gz-f .gz-plus').last.click(); await pg.wait_for_timeout(200); v(await pg.locator('.gz-fen .gz-tout').count() == 1, nom + ' : tout lire'); await pg.locator('.ue-fen .fermer-x').click(); await pg.wait_for_timeout(150); v(await pg.locator('.ue-fen').count() == 0, nom + ' : la fenêtre se ferme')
            # les autres écrans
            for e in ('ligue:classement', 'ligue:adversaires', 'club:accueil', 'club:caisse', 'club:sponsor', 'club:stade', 'club:plans', 'club:souvenirs', 'club:staff', 'ligue:coupe', 'ligue:legendes', 'vestiaire:match', 'vestiaire:entr', 'marche:marche', 'vestiaire:equipe'):
                await pg.evaluate("e=>{S.evt=null;if(S.phase==='inter')nouvelleSaison(S);message=null;const[a,c]=e.split(':');vue=a;sous[a]=c;rendre();scrollTo(0,0)}", e); await pg.wait_for_timeout(450)
                d = await pg.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth,/undefined|NaN|\\[object/.test(document.getElementById('app').innerText)]")
                v(d[0] <= 2, '%s %s : défile de %d' % (nom, e, d[0])); v(await pg.evaluate("()=>{scrollTo(0,300);const y=scrollY;scrollTo(0,0);return y<=6&&document.documentElement.classList.contains('fixe')}"), '%s %s : on peut encore défiler' % (nom, e)); v(d[1] <= 0 and not d[2], '%s %s : déborde ou texte cassé %s' % (nom, e, d))
                if O: await pg.screenshot(path=O + '/%s_%s.png' % (nom, e.replace(':', '_')))
            for k in ('calendrier', 'vedettes', 'etats'):
                await pg.evaluate("k=>{ueFen={k};rendre()}", k); v(await pg.evaluate("document.querySelector('.ue-fen').innerText.length>40"), '%s fenêtre %s vide' % (nom, k)); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(80); v(await pg.locator('.ue-fen').count() == 0, nom + ' : Échap ferme ' + k)
            # mercato : plus de phrases, une rangée de boutons ; courrier : la pastille part une fois lu
            await pg.evaluate("()=>{vue='marche';marcheOng='merc';rendre()}"); t = await pg.evaluate("document.getElementById('app').innerText"); v('trouvailles' not in t and 'de mes joueurs' not in t, nom + ' : mercato bavard')
            n0 = await pg.evaluate("courrierNeuf()"); await pg.evaluate("()=>{courrierVu=true;rendre();fermerCourrier();rendre()}"); v(await pg.evaluate("courrierNeuf()") == 0 and await pg.locator('.cr-n').count() == 0, nom + ' : la pastille du courrier reste (%d avant)' % n0)
            # club : une tuile, retour
            await pg.evaluate("()=>{vue='vestiaire';rendre()}"); await pg.locator('.nav5 [data-o="club"]').click(); await pg.wait_for_timeout(200); n6 = await pg.locator('.ue-tuile').count(); v(n6 == 6, nom + ' : six tuiles (%d)' % n6)
            for i in range(n6):
                await pg.locator('.ue-tuile').nth(i).click(); await pg.wait_for_timeout(150); v(await pg.locator('.ue-retour').count() == 1, nom + ' : tuile %d ouvre son écran' % i); await pg.locator('.ue-retour button').click(); await pg.wait_for_timeout(150)
            v(await pg.locator('.ue-tuile').count() == 6, nom + ' : retour aux tuiles')
            # jetons : toucher-toucher, glisser, retoucher = fiche
            await pg.evaluate("()=>{moiT().or=500;vue='vestiaire';sous.vestiaire='equipe';choisirTitulaires(moiT());rendre()}"); await pg.wait_for_timeout(250)
            ids = "[...document.querySelectorAll('.jt-jeu .jt')].map(e=>+e.dataset.id)"
            a = await pg.evaluate(ids); B = await pg.evaluate("[...document.querySelectorAll('.jt-banc .jt:not(.out)')].map(e=>+e.dataset.id)")
            if B:
                await pg.locator('.jt-jeu .jt').nth(1).click(); await pg.wait_for_timeout(120); v(await pg.locator('.jt.sel').count() == 1, nom + ' : un joueur pris'); await pg.locator('.jt-banc .jt[data-id="%d"]' % B[0]).click(); await pg.wait_for_timeout(200)
                a2 = await pg.evaluate(ids); v(B[0] in a2 and len(a2) == len(a), nom + ' : toucher-toucher échange')
                B2 = await pg.evaluate("[...document.querySelectorAll('.jt-banc .jt:not(.out)')].map(e=>+e.dataset.id)"); s = await pg.locator('.jt-banc .jt[data-id="%d"]' % B2[-1]).bounding_box(); z = await pg.locator('.jt-jeu .jt').nth(2).bounding_box()
                await pg.mouse.move(s['x'] + s['width'] / 2, s['y'] + 20); await pg.mouse.down(); await pg.mouse.move(z['x'] + z['width'] / 2, z['y'] + 25, steps=8)
                if O: await pg.screenshot(path=O + '/%s_jeton_glisse.png' % nom)
                await pg.mouse.up(); await pg.wait_for_timeout(500); a3 = await pg.evaluate(ids); v(B2[-1] in a3, nom + ' : glisser du banc au terrain échange')
            else: v(False, nom + ' : banc vide, test impossible')
            await pg.wait_for_timeout(200); j = pg.locator('.jt-jeu .jt').first; await j.click(); await pg.wait_for_timeout(120); await pg.locator('.jt-jeu .jt').first.click(); await pg.wait_for_timeout(200); v(await pg.evaluate("fiche!==null"), nom + ' : retoucher ouvre la fiche'); await pg.evaluate("()=>{fiche=null;rendre()}")
            await pg.locator('[data-act="effVue"]').click(); await pg.wait_for_timeout(150); v(await pg.locator('.compo-liste').count() == 1, nom + ' : la liste avec les notes'); await pg.locator('[data-act="effVue"]').click(); await pg.wait_for_timeout(150); v(await pg.locator('.ue-eff').count() == 1, nom + ' : retour aux jetons')
            v(not er, '%s : erreurs %s' % (nom, er[:2])); await c.close(); print(nom, 'fini,', N[0], 'vérifications,', len(KO), 'en échec')
        await b.close()
    print('Tout est bon : %d vérifications.' % N[0] if not KO else 'ÉCHEC : %d' % len(KO)); sys.exit(1 if KO else 0)
asyncio.run(m())
