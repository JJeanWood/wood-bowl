# 02/01/2027, 10h19 (Juju) : l'entraînement au DOIGT. Les pages se tournent vraiment (le bouton n'était relié à rien), un onglet montre qui s'y entraîne, une note touchée se travaille. python3 multijoueur/test_entr_doigt.py [captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, PREFS, ouvrir_page, entrer_ligue
from playwright.async_api import async_playwright
O = sys.argv[1] if len(sys.argv) > 1 else None; KO = []; N = [0]
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
INI = """()=>{R=graine(4);S=nouvellePartie('Novices','humain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;ecran='jeu';const T=S.teams[0];let n=0;while(T.joueurs.length<14&&n++<20){const p=S.teams[1+n%4].joueurs[n%6];T.joueurs.push(Object.assign(JSON.parse(JSON.stringify(p)),{id:90000+n,titulaire:false,reserve:n>1}))}message=null;vue='vestiaire';sous.vestiaire='entr';rendre()}"""
VUS = "[...document.querySelectorAll('.ue-entr .at-j.el-p')].filter(e=>e.offsetParent).map(e=>+e.dataset.id)"
async def glisse(pg, c, a, b, lent=8):
    cdp = await c.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': a[0], 'y': a[1]}]})
    for i in range(1, lent + 1): await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': a[0] + (b[0] - a[0]) * i / lent, 'y': a[1] + (b[1] - a[1]) * i / lent}]}); await pg.wait_for_timeout(16)
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await pg.wait_for_timeout(450)
async def m():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, hh in ((390, 844), (390, 700), (360, 640), (1366, 650)):
            nom = '%dx%d' % (w, hh); tac = w < 500; c = await b.new_context(viewport={'width': w, 'height': hh}, has_touch=tac, is_mobile=tac); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS); await pg.wait_for_timeout(1500); await pg.evaluate(INI); await pg.wait_for_timeout(400)
            tape = lambda l: l.tap() if tac else l.click()
            tous = set(await pg.evaluate("moiT().joueurs.map(p=>p.id)")); vus = set(await pg.evaluate(VUS)); n = 1
            if O: await pg.screenshot(path='%s/entr_%s.png' % (O, nom))
            while await pg.locator('.ue-pgb button[aria-label="Page suivante"]:not([disabled])').count() and n < 9:
                av = await pg.evaluate(VUS); await tape(pg.locator('.ue-pgb button[aria-label="Page suivante"]')); await pg.wait_for_timeout(250); ap = await pg.evaluate(VUS); v(av != ap, nom + ' : la page tourne'); vus |= set(ap); n += 1
            v(vus == tous, '%s : tous les joueurs se voient en %d page(s) (%d sur %d)' % (nom, n, len(vus), len(tous)))
            if n > 1 and tac:
                av = await pg.evaluate(VUS); bx = await pg.locator('.ue-pl .el-n:visible').first.bounding_box(); await glisse(pg, c, (bx['x'] + 20, bx['y'] + 20), (bx['x'] + 200, bx['y'] + 24)); v(await pg.evaluate(VUS) != av and await pg.evaluate("fiche===null"), nom + ' : glisser la liste de côté tourne la page')
            await pg.evaluate("()=>{uePg.entr=0;rendre()}")
            # un onglet montre ceux qui s'y entraînent
            for k in ('f', 'v', 't', 'sp', 'repos'):
                att = await pg.evaluate("k=>{const g=G(S,moiT());return atListe(moiT()).filter(p=>atPlace(moiT(),g,modeEntr(),p)===k).length}", k); await tape(pg.locator('.ue-lx [data-k="%s"]' % k)); await pg.wait_for_timeout(200)
                v(await pg.locator('.ue-pl .el-j').count() == att and await pg.locator('.ue-pl .at-%s' % k).count() == att, '%s : onglet %s, %d joueurs' % (nom, k, att))
                if O and k == 'v': await pg.screenshot(path='%s/entr_%s_onglet.png' % (O, nom))
            await tape(pg.locator('[data-act="atTous"]')); await pg.wait_for_timeout(200); v(await pg.locator('.ue-pl .el-j').count() == len(tous), nom + ' : tout le monde revient')
            # toucher une note : elle se travaille, la ligne ne bouge pas
            ordre = await pg.evaluate(VUS); idj = ordre[1]; bt = pg.locator('[data-j="%d"] button.el-q' % idj).first; k = await bt.get_attribute('data-v'); await tape(bt); await pg.wait_for_timeout(150)
            v(await pg.evaluate("i=>moiT().joueurs.find(p=>p.id===i).entr", idj) == k and await pg.evaluate(VUS) == ordre and await pg.evaluate("fiche===null"), nom + ' : la note touchée se travaille, l\'ordre reste')
            await tape(pg.locator('[data-j="%d"] button.el-f' % idj)); await pg.wait_for_timeout(150); v(await pg.evaluate("i=>moiT().joueurs.find(p=>p.id===i).entr", idj) == 'repos', nom + ' : toucher la forme met au repos')
            # prendre puis toucher un lieu ; glisser vers un lieu
            await tape(pg.locator('.at-j[data-id="%d"]' % idj)); await pg.wait_for_timeout(200)
            if O: await pg.screenshot(path='%s/entr_%s_pris.png' % (O, nom))
            await tape(pg.locator('.ue-lx [data-k="t"]')); await pg.wait_for_timeout(450); v(await pg.evaluate("i=>[moiT().joueurs.find(p=>p.id===i).entr,elVu,atSel]", idj) == ['t', None, None], nom + ' : pris, puis envoyé aux cibles'); v(await pg.locator('.at-fantome').count() == 0, nom + ' : plus de disque en l\'air')
            if tac:
                a = await pg.locator('.at-j[data-id="%d"]' % idj).bounding_box(); z = await pg.locator('.ue-lx [data-k="v"]').bounding_box(); await glisse(pg, c, (a['x'] + 20, a['y'] + 20), (z['x'] + 30, z['y'] + 25)); v(await pg.evaluate("i=>moiT().joueurs.find(p=>p.id===i).entr", idj) == 'v', nom + ' : glissé vers la piste')
            v(await pg.evaluate("ueDep()") <= 6, nom + ' : rien ne défile')
            # les autres listes en pages : mercato, légendes
            for cle, js in (('merc', "()=>{elVu=null;S.marche=S.marche.concat(S.marche.map((p,i)=>Object.assign(JSON.parse(JSON.stringify(p)),{id:95000+i})));vue='marche';marcheOng='merc';rendre()}"), ('leg', "()=>{S.legVues=LEGENDES.filter(legendeActive).map(l=>l.id);vue='ligue';sous.ligue='legendes';rendre()}")):
                await pg.evaluate(js); await pg.wait_for_timeout(300); s = pg.locator('.ue-pgb button[aria-label="Page suivante"]')
                if await s.count(): await tape(s); await pg.wait_for_timeout(250); v((await pg.locator('.ue-pgb span').inner_text()).startswith('2'), '%s : %s, page 2' % (nom, cle))
            v(not er, nom + ' : erreurs %s' % er); await c.close()
        # en ligue, le choix part au serveur
        r = await ouvrir_page(b, port, True, 390, 844); pg = r[0] if isinstance(r, tuple) else r; await entrer_ligue(pg, 3, 'u2'); await pg.evaluate("()=>{message=null;vue='vestiaire';sous.vestiaire='entr';rendre()}"); await pg.wait_for_timeout(300)
        bt = pg.locator('.ue-pl button.el-q:visible').first; i = int(await bt.get_attribute('data-id')); k = await bt.get_attribute('data-v'); await bt.click(); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{LG.touche=0;LG.signature='';return ligueRecharger(true)}"); await pg.wait_for_timeout(900)
        v(await pg.evaluate("i=>moiT().joueurs.find(p=>p.id===i).entr", i) == k, 'ligue : la note choisie tient après le retour du serveur')
    print('Tout est bon : %d vérifications.' % N[0] if not KO else 'ÉCHEC : %d' % len(KO)); sys.exit(1 if KO else 0)
asyncio.run(m())
