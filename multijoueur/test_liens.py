# Chasse aux liens morts et aux mauvaises destinations : python3 multijoueur/test_liens.py [--solo|--ligue] [--liste FICHIER]
# (21/12, Juju : « on peut cliquer sur toutes les médailles, ça ramène au stade, ça n'a aucun sens »)
# En SOLO puis en LIGUE, à 390×844, sur chaque onglet, sous-onglet et fenêtre : recense TOUT ce qui se touche (boutons, data-act, data-l,
# liens, résumés de volets, éléments au curseur « main »), le touche, et note où il mène. Échecs :
#   - « a l'air cliquable mais ne fait rien » : curseur main ou bouton, et ni l'écran, ni une fenêtre, ni une bulle d'aide ne bouge ;
#   - une médaille qui ne mène pas à sa description ; un nom de joueur qui ne mène pas à sa fiche ;
#   - une erreur de page.
# --liste FICHIER écrit le relevé complet (élément → destination), à relire à l'œil pour les « mauvais endroits » subtils.
import asyncio, sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, ouvrir_page, entrer_ligue, SOLO, OUTILS
from playwright.async_api import async_playwright

ARGS = sys.argv[1:]
MODES = [m for m in ('solo', 'ligue') if '--' + m in ARGS] or ['solo', 'ligue']
LISTE = ARGS[ARGS.index('--liste') + 1] if '--liste' in ARGS else None
MAXI = int(os.environ.get('LIENS_MAX', '60'))

LIENS = r"""
window.__li={
  cands(scope){const out=[],R=__st.racines(scope);
    const sel='button,a[href],summary,[data-act],[data-l],[role=button],[onclick],label[for],[data-aide]';
    R.forEach(r=>r.querySelectorAll('*').forEach(e=>{if(!__st.vis(e))return;if(e.disabled||e.closest('[disabled]'))return;if(/^(INPUT|SELECT|TEXTAREA|OPTION)$/.test(e.tagName))return;
      const st=getComputedStyle(e);if(st.visibility==='hidden'||st.pointerEvents==='none')return;
      const m=e.matches(sel),pt=st.cursor==='pointer'&&!(e.parentElement&&getComputedStyle(e.parentElement).cursor==='pointer');
      if(!m&&!pt)return;if(!m&&e.closest(sel))return; /* un enfant d'un bouton : c'est le bouton qu'on touche */
      if(m&&e.parentElement&&e.parentElement.closest('[data-act],[data-l],button,a[href],summary')&&!e.matches('[data-act],[data-l],button,a[href],summary'))return;
      out.push(e)}));return out},
  sig(e){return[e.tagName.toLowerCase(),e.dataset.act||'',e.dataset.l||'',e.dataset.v||'',e.dataset.id||'',String(e.className).split(' ')[0]||'',(e.innerText||e.getAttribute('aria-label')||e.getAttribute('title')||'').replace(/\s+/g,' ').trim().slice(0,40)].join('|')},
  liste(scope){const n={};return this.cands(scope).map(e=>{const s=this.sig(e);n[s]=(n[s]||0)+1;return s+'#'+n[s]})},
  trouver(scope,k){const n={};for(const e of this.cands(scope)){const s=this.sig(e);n[s]=(n[s]||0)+1;if(s+'#'+n[s]===k)return e}return null},
  viser(scope,k){const e=this.trouver(scope,k);if(!e)return null;{const d=e.closest('details:not([open])');if(d&&!e.closest('summary'))return{couvert:true}} /* 22/12 : dans un volet fermé, l'élément garde une place mais n'est ni peint ni touchable */e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();const x=r.left+Math.min(r.width/2,Math.max(4,r.width-4)),y=r.top+r.height/2;
    const h=document.elementFromPoint(x,y);if(!h||!(e.contains(h)||h.contains(e)))return{couvert:true};const st=getComputedStyle(e);
    return{x,y,main:st.cursor==='pointer',bouton:e.tagName==='BUTTON'||e.tagName==='A'||e.tagName==='SUMMARY'||e.hasAttribute('data-act')||e.hasAttribute('data-l')||e.getAttribute('role')==='button',
      med:/medaille|med-/.test(String(e.className))||/🏅|🥇|🥈|🥉/.test(e.textContent)||/médaille/i.test(e.textContent),aide:e.hasAttribute('data-aide'),
      actif:['aria-selected','aria-pressed','aria-current','aria-checked'].some(a=>{const v=e.getAttribute(a);return v==='true'||v==='page'})||/(^| )(on|actif|sel|choisi)( |$)/.test(String(e.className)),html:e.outerHTML.slice(0,160)}},
  etat(){const ov=__st.racines('ov').map(e=>String(e.className).split(' ')[0]+':'+((e.querySelector('h2,h3,b,.t')||e).textContent||'').replace(/\s+/g,' ').trim().slice(0,40));
    return{ecran:__st.ecran(),ov,photo:__st.photo('vue')+'¤'+[...document.querySelectorAll('.tr-lev')].map(e=>e.getAttribute('aria-checked')).join()+'¤'+__st.racines('ov').map(r=>r.innerText).join('¤'),bulle:!!document.querySelector('body>.bulle'),msg:(typeof message!=='undefined'&&message)?message.titre:(typeof confirmation!=='undefined'&&confirmation)?'? '+confirmation.titre:null,
      lg:window.LG?LG.ecran+':'+LG.onglet:'',S:!!S}},
  joueurs(){try{const N=new Set();S.teams.forEach(T=>T.joueurs.forEach(p=>N.add(p.nom)));return[...N]}catch(e){return[]}}
};
"""

echecs, releve = [], []
def casse(m):
    if m not in echecs: echecs.append(m); print('  ✗', m)

def decrire(a, b):
    if b['msg']: return 'fenêtre « %s »' % b['msg']
    if b['S'] != a['S'] or b['lg'] != a['lg'] and not b['S']: return 'écran de la ligue %s' % b['lg']
    if b['ecran'] != a['ecran']:
        ea, eb = json.loads(a['ecran']), json.loads(b['ecran'])
        if eb[11] != ea[11] or b['ov'] != a['ov']:
            nouv = [o for o in b['ov'] if o not in a['ov']]
            if nouv: return 'ouvre ' + ' + '.join(nouv)
        d = []
        if eb[0] != ea[0]: d.append('vue %s' % eb[0])
        if eb[1].get(eb[0]) != ea[1].get(eb[0]): d.append('sous-onglet %s' % eb[1].get(eb[0]))
        for i, n in ((2, 'fiche'), (3, 'club'), (4, 'courrier'), (5, 'guide'), (6, 'chances'), (7, 'album'), (8, 'carnet'), (9, 'page'), (10, 'étape')):
            if eb[i] != ea[i]: d.append('%s %s' % (n, eb[i]))
        if b['ov'] != a['ov']: d.append('fenêtres ' + ' + '.join(b['ov']) if b['ov'] else 'ferme la fenêtre')
        return ', '.join(d) or 'écran modifié'
    if b['bulle'] and not a['bulle']: return 'bulle d\'aide'
    if b['photo'] != a['photo']: return 'contenu modifié sur place'
    return None

async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mode in MODES:
            print('== %s' % mode.upper())
            pg, erreurs = await ouvrir_page(b, port, ligue=(mode == 'ligue'))
            if mode == 'ligue': await entrer_ligue(pg, 3)
            else: await pg.evaluate(SOLO)
            await pg.evaluate(OUTILS); await pg.evaluate(LIENS)
            noms = await pg.evaluate("__li.joueurs()")

            async def remettre(etat, prep):
                if mode == 'ligue' and not await pg.evaluate("!!(S&&S.enLigue)"):
                    for sel in ('[data-l="ouvrir"]', '[data-l="onglet"][data-v="club"]'):
                        if await pg.locator(sel).count(): await pg.locator(sel).first.click(); await pg.wait_for_timeout(500)
                    for _ in range(2):
                        x = await pg.query_selector('[data-l="accPasser"]')
                        if x: await x.click(); await pg.wait_for_timeout(150)
                    await pg.evaluate(OUTILS); await pg.evaluate(LIENS)
                await pg.evaluate("(e)=>{__st.restaurer(e)}", etat)
                if prep: await pg.evaluate(prep)
                await pg.evaluate("try{medNouv.length=0}catch(e){};document.querySelectorAll('body>.bulle').forEach(b=>b.remove());rendre();window.scrollTo(0,0)"); await pg.wait_for_timeout(120)

            async def explorer(nom, scope, prep=None):
                await pg.evaluate("try{medNouv.length=0}catch(e){};rendre()")
                etat = await pg.evaluate("__st.ecran()")
                cles = (await pg.evaluate("__li.liste(%r)" % scope))[:MAXI]
                for k in cles:
                    await remettre(etat, prep)
                    pt = await pg.evaluate("([s,k])=>__li.viser(s,k)", [scope, k])
                    if not pt: continue
                    if pt.get('couvert'): continue
                    a = await pg.evaluate("__li.etat()")
                    await pg.mouse.click(pt['x'], pt['y']); await pg.wait_for_timeout(260)
                    bb = await pg.evaluate("__li.etat()")
                    dest = decrire(a, bb)
                    if dest is None:  # une seconde chance (animation de page en cours, son qui démarre…)
                        await remettre(etat, prep); pt2 = await pg.evaluate("([s,k])=>__li.viser(s,k)", [scope, k])
                        if pt2 and not pt2.get('couvert'):
                            a = await pg.evaluate("__li.etat()"); await pg.mouse.click(pt2['x'], pt2['y']); await pg.wait_for_timeout(500)
                            bb = await pg.evaluate("__li.etat()"); dest = decrire(a, bb)
                    t = k.split('|')
                    lib = '%s%s « %s »' % (t[1] and 'data-act=' + t[1] or t[2] and 'data-l=' + t[2] or t[0], (' v=' + t[3]) if t[3] else '', t[6].split('#')[0])
                    releve.append('%s · %s : %s → %s' % (mode, nom, lib, dest or 'RIEN'))
                    if dest is None and (pt['main'] or pt['bouton']) and t[0] != 'summary' and not pt['actif'] and t[1] != 'coach' and t[2] != 'agenda':  # coach : déjà réglé, l'encadré « Réglé par le coach » reste ; agenda : un fichier téléchargé
                        casse('%s · %s : %s a l\'air cliquable mais ne fait rien  [%s]' % (mode, nom, lib, pt['html'] if not t[1] and not t[2] else ''))
                    if pt['med'] and dest and 'édaille' not in (bb['photo'] + (bb['msg'] or '')) and 'bulle' not in dest:
                        casse('%s · %s : la médaille %s mène à « %s », pas à sa description' % (mode, nom, lib, dest))
                    txt = t[6].split('#')[0]
                    if dest and t[1] not in ('danger', 'fiche', 'basculeJ', 'titulaire', 'selJ', 'mcJ', 'reserveJ', 'solEff', 'emprunter', 'acheter', 'miser', 'chine', 'offre', 'echJ') and any(n and len(n) > 3 and n == txt for n in noms) and json.loads(bb['ecran'])[2] is None and 'fiche' not in dest:
                        casse('%s · %s : le nom %s mène à « %s », pas à sa fiche' % (mode, nom, lib, dest))
                await remettre(etat, prep)

            nav = await pg.evaluate("[...document.querySelectorAll('#app>nav button')].map(b=>({o:b.dataset.o||b.dataset.v,t:b.innerText.trim()}))")
            for o in nav:
                sel_nav = '#app>nav button[data-o="%s"]' % o['o'] if await pg.locator('#app>nav button[data-o="%s"]' % o['o']).count() else '#app>nav button[data-v="%s"]' % o['o']
                await pg.evaluate("__st.toutFermer();rendre()"); await pg.locator(sel_nav).first.click(); await pg.wait_for_timeout(250)
                sous = await pg.evaluate("[...document.querySelectorAll('#app>.vue .sous button')].filter(b=>__st.vis(b)).map(b=>[b.dataset.act,b.dataset.v,b.innerText.replace(/\\s+/g,' ').trim()])")
                vus = set()
                for act, v, t in (sous or [[None, None, '']]):
                    if v in vus: continue
                    vus.add(v)
                    if act:
                        await pg.evaluate("__st.toutFermer();rendre()"); await pg.locator(sel_nav).first.click(); await pg.wait_for_timeout(120)
                        s2 = '#app>.vue .sous button[data-act="%s"][data-v="%s"]' % (act, v)
                        if not await pg.locator(s2).count(): continue
                        await pg.locator(s2).first.click(); await pg.wait_for_timeout(250)
                    await explorer(o['t'] + (' › ' + t if t else ''), 'vue')
            # l'écran du match, étape par étape
            for k in await pg.evaluate("vue='vestiaire';sous.vestiaire='match';rendre();[...document.querySelectorAll('[data-act=\"etape\"]')].map(b=>b.dataset.v)"):
                prep = "vue='vestiaire';sous.vestiaire='match';mUI.etape=%s;mUI.plan=%s" % (json.dumps(k), 'true' if k == 'plan' else 'false')
                await pg.evaluate(prep + ";rendre()"); await explorer('Match › étape %s' % k, 'vue', prep)
            # l'entête (boîte aux lettres, guide, réglages…)
            # les fenêtres
            fen = [('Fiche d\'un joueur', "vue='vestiaire';sous.vestiaire='equipe';fiche=S.teams[0].joueurs[0].id"),
                   ('Fiche d\'un club adverse', "vue='ligue';sous.ligue='classement';clubVu=1"),
                   ('Boîte aux lettres', "vue='vestiaire';sous.vestiaire='match';courrierVu=true"),
                   ('Guide', "guide=true"), ('Vos chances', "vue='vestiaire';sous.vestiaire='match';prono=true"),
                   ('Album des signatures', "vue='vestiaire';sous.vestiaire='match';carnetVu=true")]
            for nom, prep in fen:
                await pg.evaluate("__st.toutFermer();" + prep + ";rendre()"); await pg.wait_for_timeout(200)
                await explorer(nom, 'ov', "__st.toutFermer();" + prep)
            if erreurs: casse('%s · erreurs de page : %s' % (mode, ' | '.join(erreurs[:5])))
            await pg.close()
        await b.close()
    httpd.shutdown()
    if LISTE:
        open(LISTE, 'w', encoding='utf-8').write('\n'.join(releve) + '\n'); print('Relevé : %s (%d éléments)' % (LISTE, len(releve)))
    print('ÉCHEC : %d cas' % len(echecs) if echecs else 'Tout est bon : %d éléments touchés, chacun mène quelque part.' % len(releve))
    sys.exit(1 if echecs else 0)

asyncio.run(main())
