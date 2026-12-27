# Simplification (25/12) : mesure avant/après, en 390 × 844, des écrans que Juju trouve trop chargés.
# python3 labo10/simplification/mesure.py <racine du jeu> <dossier de sortie> [solo|ligue|reel|tout] [fichier de vraie ligue]
#   solo  : la partie de l'audit (journée 7), toutes les nouveautés ouvertes
#   ligue : une ligue de 3 amis (faux serveur dans la page), en saison puis à l'intersaison
#   reel  : la vraie ligue (fichier du commissaire) rechargée dans le faux serveur : mercato et offres privées de l'intersaison
# Mots visibles (volets fermés non comptés), éléments touchables, hauteur en écrans. UNE seule mesure à la fois (2 cœurs).
import asyncio, sys, os, json
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.abspath(sys.argv[1]); OUT = os.path.abspath(sys.argv[2]); QUOI = sys.argv[3] if len(sys.argv) > 3 else 'tout'
FICHIER = sys.argv[4] if len(sys.argv) > 4 else '/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json'
os.environ['WB_RACINE'] = RAC; os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(RAC, 'multijoueur'))
from stab_commun import *
from playwright.async_api import async_playwright
MES = open(os.path.join(ICI, '..', 'lisibilite_2112', 'mesure.js')).read()
ETAT = open(os.path.join(ICI, '..', 'lisibilite_2112', 'solo_etat.json')).read()
M = {}; TX = {}; ERR = []
FENETRE = "(()=>{const a=document.getElementById('app');const v=[...a.querySelectorAll('.voile')].filter(e=>e.getBoundingClientRect().height>0).pop();if(!v)return null;const f=v.firstElementChild;f.id=f.id||'mes-fen';return'#'+f.id})()"

async def cap(pg, nom, sel='body', entier=True):
    await pg.wait_for_timeout(250)
    try: await pg.evaluate("document.querySelectorAll('.toast-med').forEach(e=>e.remove())")
    except Exception: pass
    try: await pg.screenshot(path=f'{OUT}/{nom}.png')
    except Exception as e: print('capture', nom, e)
    if sel == 'fenetre':
        sel = await pg.evaluate(FENETRE) or 'body'
    try:
        m = await pg.evaluate(MES, sel)
        if sel != 'body':
            hh = await pg.evaluate("(s)=>{const e=document.querySelector(s);return e?e.scrollHeight:0}", sel); m['hauteur'] = hh; m['ecrans'] = round(hh / 844, 1)
        M[nom] = {k: m.get(k) for k in ['mots', 'touchables', 'petites_cibles', 'encadres', 'hauteur', 'ecrans']}
        TX[nom] = await pg.evaluate("(s)=>{const e=document.querySelector(s)||document.body;return e.innerText}", sel)
    except Exception as e: print('mesure', nom, e)
    if entier and sel == 'body':
        try: await pg.screenshot(path=f'{OUT}/{nom}_entier.png', full_page=True)
        except Exception as e: print('entier', nom, e)
    json.dump({'mesures': M, 'erreurs': ERR}, open(f'{OUT}/mesures.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(TX, open(f'{OUT}/textes.json', 'w'), ensure_ascii=False, indent=1)

async def js(pg, x, a=None):
    try: r = await pg.evaluate(x, a) if a is not None else await pg.evaluate(x)
    except Exception as e: print('js', str(e)[:200]); r = None
    await pg.wait_for_timeout(350); return r

FERMER = "(()=>{try{if(window.__st)__st.toutFermer();else{fiche=null;courrierVu=false;prono=false;message=null;confirmation=null}}catch(e){}})()"

async def tour(pg, pre):
    """les écrans communs au solo et à la ligue, une fois dans son club"""
    await js(pg, FERMER + ";vue='vestiaire';sous.vestiaire=S.phase==='inter'?'inter':'match';mUI.etape=null;rendre();window.scrollTo(0,0)")
    await cap(pg, pre + '01_match_replie')
    if await js(pg, "S.phase") == 'saison':
        await js(pg, "mUI.etape='plan';mUI.plan=true;rendre();window.scrollTo(0,0)")
        await cap(pg, pre + '02_match_plan_ouvert')
        # le plan : ancien plateau (un disque touché) ou orbites (le volet de la famille ouvert)
        try:
            if await pg.locator('.orbites').count():
                await pg.locator('.orbites .orb-n.k-centre').click(); await pg.wait_for_timeout(400)
                await pg.evaluate("(()=>{const e=document.querySelector('.m-etape[data-e=plan]');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-64);const p=document.querySelector('.plan-orb');p.id='mes-plateau'})()")
                await cap(pg, pre + '03_plateau_disque_touche')
                await pg.locator('.plan-orb').screenshot(path=f'{OUT}/{pre}03_plateau_seul.png')
                await cap(pg, pre + '03b_plateau_seul_mesure', '#mes-plateau', entier=False)
                await js(pg, "mUI.orbV=false;rendre()")
            else:
                d = pg.locator('.dq-strip .disque:not(.verrou):not(.paquet):not(.on), .main-dq .disque:not(.verrou):not(.paquet):not(.on)').first
                if await d.count():
                    await d.scroll_into_view_if_needed(); await d.click(); await pg.wait_for_timeout(400)
                    e = pg.locator('.m-roue, .plateau').first
                    if await e.count(): await e.scroll_into_view_if_needed()
                    await cap(pg, pre + '03_plateau_disque_touche')
                    pl = pg.locator('.plateau').first
                    if await pl.count():
                        await pl.screenshot(path=f'{OUT}/{pre}03_plateau_seul.png')
                        await pg.evaluate("(()=>{const e=document.querySelector('.plateau');if(e)e.id='mes-plateau'})()")
                        await cap(pg, pre + '03b_plateau_seul_mesure', '#mes-plateau', entier=False)
        except Exception as e: print('plateau', str(e)[:200])
    await js(pg, FERMER + ";try{dqMain=null}catch(e){};mUI.etape=null;vue='vestiaire';sous.vestiaire='equipe';rendre();window.scrollTo(0,0)")
    await cap(pg, pre + '04_effectif')
    await js(pg, "(()=>{const T=moiT();const p=onzeDe(T).tit[1]||T.joueurs[0];fiche=p.id;rendre()})()")
    await cap(pg, pre + '05_fiche_joueur', 'fenetre')
    await js(pg, FERMER + ";courrierVu=true;rendre()")
    await cap(pg, pre + '06_courrier', 'fenetre')
    await js(pg, FERMER + ";vue='club';sous.club='caisse';rendre();window.scrollTo(0,0)")
    tabs = await js(pg, "[...document.querySelectorAll('.sous [role=tab][data-act=sous]')].map(b=>b.dataset.v)") or []
    for t in tabs:
        await js(pg, "(v)=>{const[a,b]=v.split(':');sous[a]=b;rendre();window.scrollTo(0,0)}", t)
        await cap(pg, pre + '07_club_' + t.split(':')[1])
    await js(pg, FERMER + ";vue='ligue';rendre();window.scrollTo(0,0)")
    tabs = await js(pg, "[...document.querySelectorAll('.sous [role=tab][data-act=sous]')].map(b=>b.dataset.v)") or []
    for t in tabs:
        await js(pg, "(v)=>{const[a,b]=v.split(':');sous[a]=b;rendre();window.scrollTo(0,0)}", t)
        await cap(pg, pre + '08_ligue_' + t.split(':')[1])
    await js(pg, FERMER + ";try{LG.mercOng=null}catch(e){};try{marcheOng='merc'}catch(e){};vue='marche';rendre();window.scrollTo(0,0)")
    await cap(pg, pre + '09_marche')
    onglets = await js(pg, "[...document.querySelectorAll('[data-l=mercOng]')].map(b=>b.dataset.v)") or []
    for o in onglets:
        await js(pg, "(v)=>{LG.mercOng=v;rendre();window.scrollTo(0,0)}", o)
        await cap(pg, pre + '09_marche_' + o)

async def solo(b, port):
    pg, err = await ouvrir_page(b, port); ERR.append(err)
    await pg.evaluate("""(t)=>{S=migrer(JSON.parse(t));const T=S.teams[0];T.strat=T.strat||{};const X={aerien:17,mur:10.5,sol:6.5};T.strat.xp=Object.assign(T.strat.xp||{},X);T.strat.max=Object.assign(T.strat.max||{},X);
      T.strat.xpPlan=Object.assign(T.strat.xpPlan||{},X);T.strat.xpPlanMax=Object.assign(T.strat.xpPlanMax||{},X);
      courant(S);partieId=nouvelId();if(typeof nvxToutOuvrir==='function')nvxToutOuvrir();if(typeof sauver==='function')sauver();vue='vestiaire';sous.vestiaire='match';rendre()}""", ETAT)
    await pg.wait_for_timeout(600); await pg.evaluate(OUTILS)
    await tour(pg, 'solo_'); await pg.close()

async def ligue(b, port):
    pg, err = await ouvrir_page(b, port, ligue=True); ERR.append(err)
    await entrer_ligue(pg, 4); await pg.evaluate(OUTILS)
    await js(pg, "(()=>{if(typeof nvxToutOuvrir==='function')nvxToutOuvrir();rendre()})()")
    await tour(pg, 'ligue_')
    # la même ligue à l'intersaison
    await js(pg, """async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
          await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
    await pg.wait_for_timeout(800)
    await tour(pg, 'ligue_inter_'); await pg.close()

async def reel(b, port):
    if not os.path.exists(FICHIER): print('pas de fichier de vraie ligue'); return
    pg, err = await ouvrir_page(b, port, ligue=True); ERR.append(err)
    lid = await pg.evaluate("__preparerLigue(0)")
    r = await pg.evaluate("""async([id,txt])=>{const f=JSON.parse(txt),S=f.etat,B=__B;const x=await __db.etat(id);
      S.srv.echeance=Date.now()+9e8;S.srv.pause=false;
      B.clubs=B.clubs.filter(c=>c.ligue_id!==id);const H=S.teams.filter(T=>T.humain);
      const moi=H.find(T=>/rudit/i.test(T.nom))||H[H.length-1];let k=1;
      H.forEach(T=>B.clubs.push({ligue_id:id,club_index:T.id,user_id:T===moi?'u0':'u'+(k++),pseudo:T===moi?'Juju':'Ami '+T.id,nom_club:T.nom,couleur:T.couleur,peuple:T.peuple||'humain',adjoint:false,dernier_passage:null}));
      const L=B.ligues.find(l=>l.id===id);L.createur=L.createur||'u0';
      await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);
      window.__uid='u0';const g=await __API_LIGUE.demande({action:'reglages',ligue:id,reglages:{}}); /* passe par « modifier » : la ligue est migrée et l'intersaison complétée, comme sur le vrai serveur */
      return{moi:moi.nom,phase:S.phase,g:g&&g.erreur}}""", [lid, open(FICHIER, encoding='utf-8').read()])
    print('vraie ligue :', r)
    await pg.evaluate("(id)=>{localStorage.setItem('wb-accueil:'+id,'1');for(let s=1;s<4;s++)for(let c=0;c<10;c++)localStorage.setItem('wb-foire-vu-'+id+'-'+c+'-'+s,'1');window.__uid='u0';Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,onglet:'ligue'});S=null;ecran='multi';rendre()}", lid)
    await pg.wait_for_timeout(500)
    await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(900)
    if not await pg.evaluate("!!(S&&S.enLigue)") and await pg.locator('[data-l="onglet"][data-v="club"]').count():
        await pg.locator('[data-l="onglet"][data-v="club"]').first.click(); await pg.wait_for_timeout(600)
    for _ in range(4):
        x = await pg.query_selector('[data-l="accPasser"]')
        if x: await x.click(); await pg.wait_for_timeout(200)
    await js(pg, "(()=>{message=null;confirmation=null;if(typeof nvxToutOuvrir==='function')nvxToutOuvrir();rendre()})()")
    await pg.evaluate(OUTILS)
    if not await pg.evaluate("!!(S&&S.enLigue)"):
        await pg.screenshot(path=f'{OUT}/reel_echec.png'); print('vraie ligue : pas entré dans le club'); await pg.close(); return
    await tour(pg, 'reel_inter_'); await pg.close()

async def main():
    h, port = serveur(RAC)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        if QUOI in ('solo', 'tout'): await solo(b, port)
        if QUOI in ('ligue', 'tout'): await ligue(b, port)
        if QUOI in ('reel', 'tout'): await reel(b, port)
        await b.close()
    h.shutdown()
    for k, v in M.items(): print('%-38s mots %4s  touchables %3s  écrans %s' % (k, v.get('mots'), v.get('touchables'), v.get('ecrans')))
    print('ERREURS', [e for e in ERR if e])
asyncio.run(main())
