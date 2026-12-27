# 21/12 (décision de Juju) : les STYLES des plans (spécialisations) à l'écran, en largeur mobile (Playwright).
# python3 multijoueur/test_styles.py [dossier du jeu] — carte « Choisissez votre style » repliée sur le plateau, ouverte : 3 choix (avantage / coût),
# choix gratuit confirmé, style affiché au toucher du disque, courrier, Mon répertoire (styles + stage tactique payant). CAPTURES=labo10 pour les captures.
import asyncio, http.server, functools, threading, socket, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lever_pauses import lever, ancien_plateau, anciens_ecrans  # 25/12 : les évolutions sont en pause, ce test lève l'interrupteur
RACINE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
CAPT=os.environ.get('CAPTURES','/tmp')
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
h=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=RACINE));threading.Thread(target=h.serve_forever,daemon=True).start()
async def main():
    errs=[];ko=[]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},has_touch=True)
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await lever(pg,RACINE);await ancien_plateau(pg,RACINE);await anciens_ecrans(pg,RACINE,True,False)  # la carte d'évolution est testée sur l'ancien plateau
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{localStorage.setItem('wb-tuto','fini');R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}const st=S.teams[0].strat;st.xp.mur=pctVersXp(46);st.xp.sol=pctVersXp(87);st.xpPlan={mur:pctVersXp(46),sol:pctVersXp(87)};st.spe={sol:['rouleau']};S.teams[0].or=200;sauver();vue='vestiaire';sous.vestiaire='match';rendre()}")
        await pg.wait_for_timeout(300)
        await pg.click('[data-act="etape"][data-v="plan"]');await pg.wait_for_timeout(400)
        n=await pg.evaluate("document.querySelectorAll('.spe-carte').length");op=await pg.evaluate("document.querySelector('.spe-carte').classList.contains('open')")
        print('cartes sur le plateau :',n,'ouverte :',op)
        if n!=1 or op: ko.append('carte-repliee')
        await pg.click('.spe-carte>.spe-t');await pg.wait_for_timeout(250)
        o=await pg.evaluate("[...document.querySelectorAll('.spe-carte.open .spe-o')].map(b=>b.querySelector('b').textContent+' | '+b.querySelector('.spe-p').textContent+' | '+b.querySelector('.spe-m').textContent)")
        print('choix :',o)
        if len(o)!=3: ko.append('trois-choix')
        petit=await pg.evaluate("[...document.querySelectorAll('.spe-carte.open .spe-o')].filter(b=>b.getBoundingClientRect().height<44).length")
        if petit: ko.append('cibles-44px')
        c=await pg.evaluate("courrierItems().filter(i=>/^spe:/.test(i.k)).map(i=>i.court)");print('courrier :',c)
        if not c or 'Jeu au sol' not in c[0] or 'seconde évolution' not in c[0]: ko.append('courrier')
        # le second style du Sol (gratuit), confirmé
        await pg.click('.spe-o[data-v="sol|2|usure"]');await pg.wait_for_timeout(200)
        t=await pg.evaluate("(document.querySelector('[role=alertdialog]')||{}).textContent||''");print('confirmation :',t[:140])
        if 'gratuit' not in t: ko.append('confirmation')
        await pg.click('[data-act="oui"]');await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const b=document.querySelector('.voile [data-act]');if(b)b.click()})()");await pg.wait_for_timeout(200)
        # puis le Mur (46) : premier style
        await pg.click('.spe-carte>.spe-t');await pg.wait_for_timeout(250)
        await pg.evaluate("document.querySelector('.spe-carte').scrollIntoView({block:'start'});window.scrollBy(0,-70)");await pg.wait_for_timeout(200)
        await pg.screenshot(path=CAPT+'/specialisations_carte.png')
        await pg.click('.spe-o[data-v="mur|1|murFer"]');await pg.wait_for_timeout(200);await pg.click('[data-act="oui"]');await pg.wait_for_timeout(300)
        r=await pg.evaluate("[JSON.stringify(S.teams[0].strat.spe),S.teams[0].or,document.querySelectorAll('.spe-carte').length]");print('après choix :',r)
        if '"mur":["murFer"]' not in r[0] or '"sol":["rouleau","usure"]' not in r[0] or r[1]!=200 or r[2]!=0: ko.append('choix-gratuit')
        await pg.evaluate("(()=>{const b=document.querySelector('.voile [data-act]');if(b)b.click()})()");await pg.wait_for_timeout(200)
        # le style au toucher du disque
        await pg.evaluate("surligner('mur')");tx=await pg.evaluate("document.querySelector('.plateau .pl-liens').textContent");print('disque :',tx)
        if 'évolution : Mur de fer' not in tx: ko.append('style-au-toucher')
        await pg.evaluate("S.teams[0].strat.xpPlan.lecture=pctVersXp(41);S.teams[0].strat.xpPlan.orchestre=pctVersXp(45)")  # 21/12 (13h07) : les paliers se lisent sur la stratégie elle-même
        # Mon répertoire : la carte ouverte du Sol, les styles, le stage tactique
        await pg.evaluate("()=>{vue='club';sous.club='club';rendre()}");await pg.wait_for_timeout(300)
        rep=await pg.evaluate("[document.querySelectorAll('.rep .spe-carte').length*10+document.querySelectorAll('.rep [data-act=speVoir]').length,document.querySelectorAll('.spe-rep .spe-l').length,(document.querySelector('.spe-rep .note')||{}).textContent||'']")
        print('répertoire :',rep)
        if rep[0]<1 or rep[0]>=10 or rep[1]!=2 or '30 po' not in rep[2]: ko.append('repertoire')  # 21/12 (lisibilité) : plus de carte dépliée dans le répertoire, une ligne « évolution à choisir › »
        sous=await pg.evaluate("[...document.querySelectorAll('.rep .rep-sous')].map(d=>d.textContent)");print('variantes au répertoire :',sous)
        if not any('Orchestre' in x and 'Rodée' in x for x in sous): ko.append('repertoire-variante')
        await pg.evaluate("document.querySelector('.rep').scrollIntoView({block:'start'});window.scrollBy(0,-70)");await pg.wait_for_timeout(200)
        await pg.screenshot(path=CAPT+'/specialisations_repertoire.png')
        await pg.evaluate("document.querySelectorAll('.spe-rep .spe-l').forEach(d=>{d.open=true})");await pg.wait_for_timeout(100)
        await pg.click('.spe-rep .spe-o[data-v="mur|1|murRespire"]');await pg.wait_for_timeout(200)
        t=await pg.evaluate("(document.querySelector('[role=alertdialog]')||{}).textContent||''");print('stage :',t[:120])
        if 'Stage tactique' not in t: ko.append('stage-confirmation')
        await pg.click('[data-act="oui"]');await pg.wait_for_timeout(300)
        r=await pg.evaluate("[JSON.stringify(S.teams[0].strat.spe),S.teams[0].or]");print('après stage :',r)
        if '"mur":["murRespire"]' not in r[0] or r[1]!=170: ko.append('stage-paye')
        await b.close()
    if errs: print('ERREURS JS :',errs);ko.append('js')
    print('ÉCHECS :',ko) if ko else print('OK : styles à l\'écran (carte repliée, 3 choix, choix gratuit, toucher, courrier, répertoire, stage tactique)')
    sys.exit(1 if ko else 0)
asyncio.run(main())
