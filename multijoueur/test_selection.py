"""29/12 (Juju : « des icônes se désélectionnent quand on les sélectionne ») : avec un serveur LENT et un vrai toucher du doigt, ce qu'on choisit reste choisi.
1) les vœux des espoirs, touchés vite ; 2) un rafraîchissement déjà parti quand on touche ; 3) tour de tous les boutons à sélection, écran par écran, en solo et en ligue.
python3 multijoueur/test_selection.py [--solo|--ligue]   (WB_RACINE= pour une autre copie du jeu)"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
LENT = """(ms)=>{const A=window.__API_LIGUE;window.__LENT=ms;if(A.__lent)return;A.__lent=1;['demande','charger','envoyerOrdres','miser','retirer'].forEach(k=>{const f=A[k].bind(A);
  A[k]=async(...a)=>{const t=window.__LENT;const lire=k==='charger';const r=lire?await f(...a):null;await new Promise(o=>setTimeout(o,lire?t:Math.min(t*.6,window.__ECR||1e9)));return lire?r:f(...a)}})}"""  # la lecture photographie le serveur AU DÉPART : une copie périmée arrive vraiment
SEL = """()=>{const o={};document.querySelectorAll('#app [aria-pressed],#app [aria-checked],#app [aria-selected]').forEach(b=>{if(!b.getClientRects().length)return;const k=(b.dataset.act||b.dataset.l||'')+'|'+(b.dataset.v||'')+'|'+(b.dataset.id||'');o[k]=b.getAttribute('aria-pressed')||b.getAttribute('aria-checked')||b.getAttribute('aria-selected')});return o}"""
async def doigt(pg, sel):
    pt = await pg.evaluate("""s=>{const b=[...document.querySelectorAll('#app '+s)].find(e=>e.getClientRects().length&&!e.disabled);if(!b)return null;let r=b.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-130){b.scrollIntoView({block:'center'});r=b.getBoundingClientRect()}
      const x=r.left+r.width/2,y=r.top+Math.min(r.height/2,30),e=document.elementFromPoint(x,y);return e&&b.contains(e)?[x,y]:null}""", sel)
    if not pt: return False
    await pg.touchscreen.tap(*pt); return True
async def degager(pg):
    await pg.evaluate("__st.toutFermer();try{if(S&&S.evt)S.evt=null}catch(e){}rendre()")
    for sel in ('[data-act="suiteOk"]', '[data-act="medOk"]', '[data-act="ok"]', '[data-l="accPasser"]', '.lettre [data-act="evtPlusTard"]'):
        for _ in range(4):
            e = await pg.query_selector(sel)
            if not e or not await e.is_visible(): break
            await e.click(); await pg.wait_for_timeout(120)
async def voeux(pg):
    await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
      await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
    await pg.evaluate(LENT, 1200); await pg.evaluate("vue='vestiaire';rendre()"); await degager(pg); await pg.wait_for_timeout(300)
    if not await pg.evaluate("(()=>{const d=document.querySelector('details[data-et=\"esp\"]');return !!d&&d.open})()"): await doigt(pg, '.ie-fil [data-v="esp"]'); await pg.wait_for_timeout(300)
    ids = await pg.evaluate("[...document.querySelectorAll('[data-act=\"espVoeu\"]')].map(b=>b.dataset.id)")
    lu = "(()=>{const o={};document.querySelectorAll('[data-act=\"espVoeu\"]').forEach(b=>{const t=b.querySelector('.esp-n').textContent.trim();if(t)o[b.dataset.id]=t});return o})()"
    srv = "(async()=>{const x=await __db.etat(LG.L.id);const k=monIndexTest();return x.etat.draftE.listes[k]||null})()".replace('monIndexTest()', 'S.monIndex')
    async def suite(ordre, attendu, quoi, pause):
        for k in ordre: await doigt(pg, '[data-act="espVoeu"][data-id="%s"]' % k); await pg.wait_for_timeout(pause)
        a = await pg.evaluate(lu); await pg.wait_for_timeout(1500); b = await pg.evaluate(lu); await pg.wait_for_timeout(4500); c = await pg.evaluate(lu)
        att = {k: str(i + 1) for i, k in enumerate(attendu)}
        verifier(a == att, quoi + ' : tout de suite à l\'écran'); verifier(b == att and c == att, quoi + ' : rien ne se défait ensuite ' + ('' if b == att and c == att else str((a, b, c))))
        s = await pg.evaluate(srv); verifier([str(x) for x in (s or [])] == attendu, quoi + ' : le serveur a la même liste')
    n = ids[:5]
    if len(n) < 3: await pg.screenshot(path='/tmp/sel.png'); verifier(False, 'pas assez d\'espoirs à l\'écran'); return
    await suite(n, n, 'vœux touchés à la suite, vite', 180)
    ch = [n[0], n[1], n[0], n[1]]; await suite(ch, n[2:] + n[:2], 'changer l\'ordre (retirer deux espoirs, les remettre)', 700)
    await pg.evaluate("window.__L0=__API_LIGUE.demande;window.__kk=0;__API_LIGUE.demande=async q=>{if(++__kk<2)throw new Error('réseau');return __L0(q)};0")
    await suite([n[2]], n[3:] + n[:2], 'un trou de réseau', 100); await pg.evaluate("__API_LIGUE.demande=__L0;0")
async def tremble(pg):
    # un doigt qui bouge de 10 pixels en touchant : c'est un toucher, pas un glissement
    await degager(pg); await pg.evaluate("()=>{vue='vestiaire';sous.vestiaire='entr';rendre();window.scrollTo(0,0)}"); await pg.wait_for_timeout(300)
    pt = await pg.evaluate("()=>{const e=[...document.querySelectorAll('.ateliers .at-j[data-id]')].find(e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.left+r.width/3,r.top+r.height/2);return q&&e.contains(q)});const r=e.getBoundingClientRect();return[r.left+r.width/3,r.top+r.height/2,e.dataset.id]}")
    c = await pg.context.new_cdp_session(pg)
    for t, d in (('touchStart', 0), ('touchMove', 5), ('touchMove', 10), ('touchEnd', None)):
        await c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if d is None else [{'x': pt[0] + d, 'y': pt[1]}]}); await pg.wait_for_timeout(30)
    await pg.wait_for_timeout(400)
    verifier(await pg.evaluate("i=>{const e=document.querySelector('.ateliers .at-j[data-id=\"'+i+'\"]');return !!e&&(e.getAttribute('aria-pressed')==='true'||e.classList.contains('sel'))}", pt[2]), 'un doigt qui tremble (10 px) choisit bien le joueur')
async def liste_transferts(pg):
    await pg.evaluate(LENT, 1200); await pg.evaluate("__st.toutFermer();vue='marche';rendre()")
    # la case « à vendre » de l'intersaison, là où l'écran la montre ; sinon le geste lui-même
    r = await pg.evaluate("""async()=>{const J=S.teams[0].joueurs.filter(p=>!tropRecent(p)).slice(0,3).map(p=>p.id);const ok=()=>J.every(i=>S.teams[0].liste.includes(i));J.forEach(i=>LigueSolo.action('lister',undefined,i,{dataset:{}}));const a=ok();await new Promise(o=>setTimeout(o,900));const b=ok();await new Promise(o=>setTimeout(o,6000));return[a,b,ok(),J.length]}""")
    verifier(r[3] == 3 and all(r[:3]), 'trois joueurs mis d\'affilée sur la liste des transferts : tous restent cochés %s' % r)
ECRANS = [('vestiaire', 'match'), ('vestiaire', 'equipe'), ('vestiaire', 'entr'), ('marche', None), ('club', 'club'), ('club', 'encadrement'), ('club', 'stade'), ('club', 'caisse'), ('ligue', None)]
IGNORE = ('vue|', 'sous|', 'onglet|', 'mercOng|', 'marcheOng|', 'pageG|', 'son|', 'theme|', 'titulaire|', 'prestJ|')
async def tour(pg, mode):
    vus = 0; TOUT = set()
    for v, s in ECRANS:
        for fen in ([None, 'plan', 'compo', 'ordres'] if (v, s) == ('vestiaire', 'match') else [None]):
            await degager(pg); await pg.evaluate("([v,s])=>{__st.toutFermer();vue=v;if(s)sous[v]=s;try{tUI.mode=null}catch(e){}rendre();window.scrollTo(0,0)}", [v, s])
            if fen: await pg.evaluate("f=>{mUI.etape=f;rendre()}", fen)
            await pg.wait_for_timeout(120); L = [k for k in (await pg.evaluate(SEL)) if not k.startswith(IGNORE)]
            par = {}
            for k in L: par.setdefault(k.split('|')[0], []).append(k)
            for act, K in par.items():
                for k in (K if len(K) < 5 else K[:2] + K[-2:]):
                    a, val, i = k.split('|', 2); sel = '[data-act="%s"],[data-l="%s"]' % (a, a); f = ''.join('[data-%s="%s"]' % (n, x.replace('"', '\\"')) for n, x in (('v', val), ('id', i)) if x)
                    sel = '[data-act="%s"]%s' % (a, f) if await pg.evaluate("a=>!!document.querySelector('#app [data-act=\"'+a+'\"]')", a) else '[data-l="%s"]%s' % (a, f)
                    if mode == 'ligue': await pg.evaluate("()=>{LG.touche=0;LG.signature='x';ligueRecharger(true)}"); await pg.wait_for_timeout(60)  # une copie est déjà en route quand le doigt se pose
                    av = await pg.evaluate(SEL)
                    if not await doigt(pg, sel):
                        if '--detail' in sys.argv: print('    (couvert :', s or v, k, ')', await pg.evaluate('[...document.getElementById("app").children].map(e=>e.className).join()'))
                        continue
                    await pg.wait_for_timeout(160); ap = await pg.evaluate(SEL)
                    if ap == av and av.get(k) != 'true': await pg.wait_for_timeout(700); ap2 = await pg.evaluate(SEL); bouge = ap2 != av
                    else: bouge = True
                    await pg.wait_for_timeout(1700 if mode == 'ligue' else 60)
                    if mode == 'ligue': await pg.evaluate("()=>{LG.touche=0;LG.signature='y';return ligueRecharger(true)}")
                    else: await pg.evaluate("rendre()")
                    fin = await pg.evaluate(SEL); vus += 1; TOUT.add('%s/%s %s' % (s or v, fen or '', k.split('|')[0]))
                    if not bouge: print('    (sans effet visible : %s · %s)' % (s or v, k))
                    elif ap != av: d = {x: (ap[x], fin.get(x)) for x in ap if x in fin and fin[x] != ap[x]}; d and verifier(False, '%s · %s/%s %s : %s se défait %s' % (mode, v, s, fen or '', k, d))
                    await pg.evaluate("try{message=null;confirmation=null;rendre()}catch(e){}")
    if '--detail' in sys.argv: print('   ', sorted(TOUT))
    verifier(vus > 15, '%s : %d touchers de sélection suivis' % (mode, vus))
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b0 = await p.chromium.launch(); ctx = await b0.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        class B:  # ouvrir_page demande une page à un navigateur
            async def new_page(self, **k): return await ctx.new_page()
        for mode in [m for m in ('solo', 'ligue') if '--' + m in sys.argv] or ['solo', 'ligue']:
            print('== ' + mode); pg, er = await ouvrir_page(B(), port, ligue=mode == 'ligue')
            if mode == 'solo': await pg.evaluate(SOLO)
            else: await entrer_ligue(pg, 3)
            await pg.evaluate(OUTILS); await pg.evaluate("try{S.evt=null;nvxToutOuvrir()}catch(e){}")
            if mode == 'ligue': await pg.evaluate(LENT, 1100); await pg.evaluate('window.__ECR=120')
            await tremble(pg); await tour(pg, mode)
            if mode == 'ligue': await pg.evaluate(LENT, 0); await pg.evaluate('window.__ECR=0;delete window.__ECR;0'); await pg.evaluate("__st.toutFermer();rendre()"); await voeux(pg); await liste_transferts(pg)
            verifier(not er, 'aucune erreur dans la page %s' % er[:2]); await pg.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : ce qu\'on choisit reste choisi.'); sys.exit(1 if ko else 0)
asyncio.run(main())
