# 18/12 (MAJ inter saison 1-2, étape 9, refondu à l'étape 6) : le plateau des stratégies, au doigt, en largeur mobile (Playwright).
# Disques = emblèmes entiers ; glisser le disque ENTIER sur un réceptacle et sur un rond de la roue ; toucher-toucher ; retour si lâché ailleurs.
# python3 multijoueur/test_plateau.py [dossier du jeu] — glisser un disque sur un emplacement, toucher (accessibilité), vider, survol (victimes/bourreaux).
import asyncio, http.server, functools, threading, socket
from playwright.async_api import async_playwright
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lever_pauses import ancien_plateau, anciens_ecrans  # 25/12 : et l'ancien écran du match en étapes (MATCH_TERRAIN=false)
RACINE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
CAPT=os.environ.get('CAPTURES','/tmp')  # CAPTURES=labo10 pour refaire les captures du compte rendu
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
h=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=RACINE));threading.Thread(target=h.serve_forever,daemon=True).start()
async def main():
    errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},has_touch=True)
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:print('console:',m.text[:200]) if m.type=='error' else None)
        await ancien_plateau(pg,RACINE);await anciens_ecrans(pg,RACINE,True,False)  # 25/12 : ce test garde l'ANCIEN dessin (PLATEAU_ORBITES=false) en état de marche
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{localStorage.setItem('wb-tuto','fini');R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}S.teams[0].strat.xpPlan={};sauver();vue='vestiaire';sous.vestiaire='match';rendre()}")
        await pg.wait_for_timeout(300)
        # 0. (18/12, ergonomie, demande de Juju) on ouvre l'étape ① Plan : la roue, les réceptacles et la main de disques tiennent ENSEMBLE dans l'écran (390×844), sans défiler
        await pg.click('[data-act="etape"][data-v="plan"]');await pg.wait_for_timeout(400)
        vis=await pg.evaluate("""(()=>{const H=innerHeight,haut=(document.querySelector('.vue>.sous')||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom,bas=Math.min(...[...document.querySelectorAll('.barre-jouer,nav.onglets')].map(e=>e.getBoundingClientRect().top));
          const dans=sel=>{const L=[...document.querySelectorAll(sel)];return L.length>0&&L.every(e=>{const r=e.getBoundingClientRect();return r.top>=haut-1&&r.bottom<=bas+1})};
          return {roue:dans('.m-roue .mr-n[data-v] .mr-c'),slots:dans('.slot .slot-b'),main:dans('.main-dq .dq-strip'),haut:Math.round(haut),bas:Math.round(bas),scroll:scrollY,fleches:document.querySelectorAll('.m-roue .mr-f.n').length,flechesVues:[...document.querySelectorAll('.m-roue .mr-f')].filter(l=>getComputedStyle(l).display!=='none').length}})()""")
        print('un seul écran :',vis)
        ko0=[] if vis['roue'] and vis['slots'] and vis['main'] else ['un-seul-ecran']
        if vis['flechesVues']!=0: ko0.append('fleches-roue-vide')  # plan équilibré : roue « vide », aucune flèche
        await pg.screenshot(path=CAPT+'/plateau_un_ecran.png')
        # 1. glisser le disque « sol » sur l'emplacement « Si on est mené »
        ko_g=[]
        st=await pg.evaluate("(()=>{const d=document.querySelector('.disque[data-v=\"sol\"] .dq-r');const i=d&&d.querySelector('.dq-img');return [!!i&&/img\\/embl\\/sol\\.webp/.test(i.getAttribute('src')),d?d.textContent.trim():'?',document.querySelectorAll('.dq-fam').length,getComputedStyle(d).borderTopColor]})()")
        print('disque « sol » :',st)
        if not st[0] or st[1]!='' or st[2]<2: ko_g.append('disque-embleme')
        await pg.screenshot(path=CAPT+'/plateau2_ecran.png',full_page=True)
        y0=await pg.evaluate("scrollY")
        bd=await (await pg.query_selector('.disque[data-v="sol"] .dq-r')).bounding_box();bs=await (await pg.query_selector('.slot[data-slot="envoi"] .slot-b')).bounding_box()  # 25/12 : un seul réceptacle sur le plateau (le coup d'envoi) ; la pause est une ligne repliée de l'étape
        await pg.mouse.move(bd['x']+bd['width']/2,bd['y']+bd['height']/2);await pg.mouse.down()
        for i in range(1,16):
            await pg.mouse.move(bd['x']+bd['width']/2+(bs['x']+bs['width']/2-bd['x']-bd['width']/2)*i/15,bd['y']+bd['height']/2+(bs['y']+bs['height']/2-bd['y']-bd['height']/2)*i/15);await pg.wait_for_timeout(16)
            if i==8:
                await pg.screenshot(path='/tmp/plateau_milieu.png');await pg.screenshot(path=CAPT+'/plateau2_glisser.png')
                fa=await pg.evaluate("(()=>{const g=document.querySelector('.dq-fantome');return g?[!!g.querySelector('.dq-img'),/scale\\(1\\.15\\)/.test(g.style.transform),getComputedStyle(g).opacity,document.querySelectorAll('.slot.cible-ok').length]:null})()")
                print('fantôme :',fa)
                if not fa or not fa[0] or not fa[1] or fa[2]!='1' or fa[3]!=1: ko_g.append('fantome')
        await pg.mouse.up();await pg.wait_for_timeout(200)
        if await pg.evaluate("scrollY")!=y0: ko0.append('glisser-sans-defiler')
        r1=await pg.evaluate("JSON.stringify(S.choix.mt||{})+' envoi='+S.choix.tactique")
        print('après glisser sur le coup d\'envoi :',r1);ko=[]
        if not r1.endswith('envoi=sol'): ko.append('glisser')
        if await pg.locator('.slot[data-slot="mene"],.slots-mt').count(): ko.append('recepteurs-de-pause-encore-sur-le-plateau')
        await pg.screenshot(path='/tmp/plateau_fin.png')
        # 2. accessibilité : toucher l'emplacement « coup d'envoi » puis le disque « contre »
        await pg.click('.slot[data-slot="envoi"] .slot-b');await pg.wait_for_timeout(150)
        await pg.click('.disque[data-v="contre"]');await pg.wait_for_timeout(200)
        t=await pg.evaluate("S.choix.tactique");print('après toucher :',t)
        if t!='contre': ko.append('toucher')
        # 3. vider un emplacement
        # 3. (25/12) la ligne repliée « À la pause » : fermée tant qu'on n'y a rien mis, un choix s'enregistre, « Ne rien changer » le retire
        pz=await pg.evaluate("(()=>{const d=document.querySelector('details.m-pause');return d?[d.open,d.querySelector('summary').textContent]:null})()");print('à la pause, au départ :',pz)
        if not pz or pz[0] or 'rien de prévu' not in pz[1]: ko.append('pause-fermee-au-depart')
        await pg.click('details.m-pause>summary');await pg.wait_for_timeout(200)
        await pg.select_option('details.m-pause select[data-act="mt"][data-v="mene"]','sol');await pg.wait_for_timeout(300)
        v=await pg.evaluate("JSON.stringify(S.choix.mt||{})+' | '+document.querySelector('details.m-pause').open+' | '+document.querySelector('details.m-pause summary').textContent");print('après choix à la pause :',v)
        if '"mene":"sol"' not in v or ' true ' not in v or 'si on est mené' not in v: ko.append('pause-choix')
        await pg.select_option('details.m-pause select[data-act="mt"][data-v="mene"]','');await pg.wait_for_timeout(300)
        v=await pg.evaluate("JSON.stringify(S.choix.mt||{})");print('après « Ne rien changer » :',v)
        if 'mene' in v: ko.append('vider')
        # 4. survol : victimes et bourreaux
        await pg.hover('.disque[data-v="pressing"]');await pg.wait_for_timeout(100)
        print('survol pressing :',await pg.evaluate("[...document.querySelectorAll('.disque.victime')].map(d=>d.dataset.v).join(',')+' | bourreaux '+[...document.querySelectorAll('.disque.bourreau')].map(d=>d.dataset.v).join(',')+' | roue '+document.querySelectorAll('.m-roue .victime').length+'/'+document.querySelectorAll('.m-roue .bourreau').length+' | '+document.querySelector('.pl-liens').textContent"))
        fs=await pg.evaluate("[...document.querySelectorAll('.m-roue .mr-f')].filter(l=>getComputedStyle(l).display!=='none').map(l=>[...l.classList].filter(c=>c==='tv'||c==='tr').join('')).sort().join(',')")
        print('flèches au survol de « pressing » :',fs)
        if fs!='tr,tr,tv,tv': ko0.append('fleches-survol')
        sv=await pg.evaluate("document.querySelectorAll('.disque.victime').length+'/'+document.querySelectorAll('.disque.bourreau').length")
        if sv.startswith('0') or sv.endswith('/0'): ko.append('survol')
        # 5. glisser le disque « mur » sur le rond gris de la roue : choisi pour le coup d'envoi, rangé dans le rond
        async def glisse(sel_a,sel_b,n=14):
            for _ in range(10):  # le dessin peut être en cours (après une étincelle) : on attend que les deux éléments soient là
                await pg.evaluate("s=>{const e=document.querySelector(s);if(e){const d=e.closest('.disque')||e;const st=d.closest('.dq-strip');if(st){const r=d.getBoundingClientRect(),q=st.getBoundingClientRect();st.scrollLeft+=r.left-q.left-20}}}",sel_a)  # 21/12 : la main de disques est plus longue (variantes verrouillées) : on amène le disque à l'écran
                ea=await pg.query_selector(sel_a);eb=await pg.query_selector(sel_b);a=ea and await ea.bounding_box();z=eb and await eb.bounding_box()
                if a and z: break
                await pg.wait_for_timeout(200)
            await pg.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2);await pg.mouse.down()
            for i in range(1,n+1): await pg.mouse.move(a['x']+a['width']/2+(z['x']+z['width']/2-a['x']-a['width']/2)*i/n,a['y']+a['height']/2+(z['y']+z['height']/2-a['y']-a['height']/2)*i/n);await pg.wait_for_timeout(16)
            await pg.mouse.up();await pg.wait_for_timeout(350)
        y1=await pg.evaluate("scrollY")
        await glisse('.disque[data-v="sol"] .dq-r','.m-roue .mr-n[data-v="sol"] .mr-c')
        if await pg.evaluate("scrollY")!=y1: ko0.append('roue-sans-defiler')
        fl=await pg.evaluate("[...document.querySelectorAll('.m-roue .mr-f')].filter(l=>getComputedStyle(l).display!=='none').map(l=>l.dataset.a+'>'+l.dataset.b+':'+l.dataset.k)")
        print('flèches visibles, « sol » posé :',fl)
        if len(fl)!=4 or not all(('sol>' in f and f.endswith(':v')) or ('>sol' in f and f.endswith(':r')) for f in fl): ko0.append('fleches-disque-pose')
        await pg.screenshot(path=CAPT+'/plateau_pose.png')
        t=await pg.evaluate("S.choix.tactique+' | rond : '+(presets().sol||'')");print('glisser sur la roue :',t)
        if not t.startswith('sol'): ko.append('roue')
        await pg.screenshot(path=CAPT+'/plateau2_roue.png')
        # 6. toucher un disque, puis un réceptacle
        await pg.click('.disque[data-v="aerien"]');await pg.wait_for_timeout(150)
        em=await pg.evaluate("document.querySelectorAll('.disque.en-main').length+' '+document.querySelector('.pl-aide').textContent")
        print('en main :',em)
        await pg.click('.slot[data-slot="envoi"] .slot-b');await pg.wait_for_timeout(200)
        v=await pg.evaluate("S.choix.tactique");print('toucher disque puis réceptacle :',v)
        if v!='aerien' or not em.startswith('1'): ko.append('toucher-toucher')
        # 7. toucher un disque, puis le rond de sa couleur
        await pg.click('.disque[data-v="pressing"]');await pg.wait_for_timeout(150);await pg.click('.m-roue .mr-n[data-v="pressing"]');await pg.wait_for_timeout(200)
        t=await pg.evaluate("S.choix.tactique");print('toucher disque puis rond :',t)
        if t!='pressing': ko.append('toucher-roue')
        # 8. lâché ailleurs : rien ne change, le disque revient
        avant=await pg.evaluate("JSON.stringify([S.choix.tactique,S.choix.mt||{}])")
        await glisse('.disque[data-v="sol"] .dq-r','.pl-aide')
        await pg.wait_for_timeout(300)
        apres=await pg.evaluate("JSON.stringify([S.choix.tactique,S.choix.mt||{}])+' fantômes '+document.querySelectorAll('.dq-fantome').length")
        print('lâché ailleurs :',apres)
        if not apres.startswith(avant) or not apres.endswith(' 0'): ko.append('retour')
        # 9. (21/12, Juju) les variantes verrouillées : UN disque « +N » par famille, le détail au toucher
        await pg.evaluate("if(typeof nvxToutOuvrir==='function'){nvxToutOuvrir();rendre()}");await pg.wait_for_timeout(250)  # 21/12 : les variantes n'apparaissent qu'une fois leur nouveauté ouverte
        np=await pg.evaluate("document.querySelectorAll('.disque.paquet').length+'/'+document.querySelectorAll('.disque.verrou').length")
        print('paquets / verrouillées visibles :',np)
        if not np.endswith('/0') or np.startswith('0'): ko.append('paquet-variantes')
        else:
            await pg.evaluate("document.querySelector('.disque.paquet').scrollIntoView()");await pg.click('.disque.paquet');await pg.wait_for_timeout(250)
            nv=await pg.evaluate("document.querySelectorAll('.disque.verrou').length+' '+([...document.querySelectorAll('.disque.verrou .dq-why')].map(e=>e.textContent).join(' | '))")
            print('paquet ouvert :',nv)
            if nv.startswith('0'): ko.append('paquet-ouvrir')
        ko.extend(ko_g);ko.extend(ko0)
        print('erreurs :',errs)
        await b.close()
        if errs or ko: print('ÉCHEC',ko,errs); sys.exit(1)
        print('OK : plateau des stratégies')
asyncio.run(main())
