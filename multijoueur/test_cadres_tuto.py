# 23/12 (Juju) : pendant le didacticiel, le cadre doré SUIT sa cible quand l'écran défile (visite guidée et premier match guidé) ; après, tout se manie normalement.
# python3 multijoueur/test_cadres_tuto.py [dossier du jeu]
import asyncio, http.server, functools, threading, socket, os, sys
from playwright.async_api import async_playwright
RACINE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
h=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=RACINE));threading.Thread(target=h.serve_forever,daemon=True).start()
ECART="""(sel,halo,m)=>{const e=document.querySelector(sel),c=document.querySelector(halo);if(!e||!c||c.style.display==='none')return null;const a=e.getBoundingClientRect(),b=c.getBoundingClientRect();return [Math.round(b.top+m-a.top),Math.round(b.left+m-a.left),Math.round(a.top)]}"""
async def main():
    errs=[];ko=[]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},has_touch=True)
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{R=graine(7);S=nouvellePartie('Test','humain');courant(S);choisirTitulaires(S.teams[0]);vue='vestiaire';sous.vestiaire='match';rendre()}")
        # 1) la visite guidée : chaque étape qui a une cible, on défile, le cadre suit
        n=await pg.evaluate("()=>{tutoAller(0);return tutoListe().length}");vus=0
        for i in range(n):
            await pg.evaluate("i=>tutoAller(i)",i);await pg.wait_for_timeout(350)
            cible=await pg.evaluate("()=>(tutoListe()[tuto]||{}).cible||null")
            if not cible: continue
            av=await pg.evaluate(ECART,[cible,'.tuto-halo',6]) if False else await pg.evaluate("([s,h,m])=>("+ECART+")(s,h,m)",[cible,'.tuto-halo',6])
            if av is None: continue
            for d in (140,-90):
                await pg.mouse.wheel(0,d);await pg.wait_for_timeout(220)
                ap=await pg.evaluate("([s,h,m])=>("+ECART+")(s,h,m)",[cible,'.tuto-halo',6])
                if ap is None or abs(ap[0])>3 or abs(ap[1])>3: ko.append('visite étape %d (%s) : cadre décalé de %s après défilement'%(i+1,cible,ap))
                elif d==140 and ap[2]==av[2] : pass  # la page n'avait pas de quoi défiler
            vus+=1
        print('visite guidée : %d étapes à cadre vérifiées sur %d'%(vus,n))
        if vus<8: ko.append('trop peu d\'étapes vérifiées (%d)'%vus)
        await pg.evaluate("()=>tutoAller(-1)");await pg.wait_for_timeout(200)
        if await pg.locator('.tuto-halo, .tuto-bulle, .tuto-voile').count(): ko.append('visite pas refermée')
        # 2) le premier match guidé (sur le terrain) : le cadre de chaque geste suit sa cible (défilement dans une fenêtre trop basse, puis changement de taille)
        UNION="""([sel,m])=>{let R=null;document.querySelectorAll(sel).forEach(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;R=R?[Math.min(R[0],r.left),Math.min(R[1],r.top)]:[r.left,r.top]});const c=document.querySelector('.guide1-halo');if(!R||!c||c.style.display==='none')return null;const b=c.getBoundingClientRect();return[Math.round(b.top+m-R[1]),Math.round(b.left+m-R[0]),Math.round(R[1])]}"""
        await pg.evaluate("()=>{S.guide={e:0,v:2};delete S.intro;vue='vestiaire';sous.vestiaire='match';rendre()}");await pg.wait_for_timeout(500)
        await pg.set_viewport_size({'width':390,'height':640});await pg.wait_for_timeout(400)   # écran bas : la page défile
        for e in range(4):
            await pg.evaluate("e=>{S.guide={e:e,v:2};mUI.etape=null;rendre()}",e);await pg.wait_for_timeout(500)
            cible=await pg.evaluate("()=>(guideActif()||{}).cible||null")
            if not cible: ko.append('guidé geste %d : pas de guide'%(e+1));continue
            for d in (120,-70):
                await pg.mouse.wheel(0,d);await pg.wait_for_timeout(220)
                ap=await pg.evaluate(UNION,[cible,5])
                if ap is None: ko.append('guidé geste %d : pas de cadre'%(e+1))
                elif abs(ap[0])>3 or abs(ap[1])>3: ko.append('guidé geste %d (%s) : cadre décalé de %s'%(e+1,cible,ap))
            for taille in ((360,740),(412,844),(390,844)):
                await pg.set_viewport_size({'width':taille[0],'height':taille[1]});await pg.wait_for_timeout(450)
                ap=await pg.evaluate(UNION,[cible,5])
                if ap is None or abs(ap[0])>3 or abs(ap[1])>3: ko.append('guidé geste %d : cadre décalé de %s après changement de taille %s'%(e+1,ap,taille))
            await pg.set_viewport_size({'width':390,'height':640});await pg.wait_for_timeout(300)
        await pg.set_viewport_size({'width':390,'height':844});await pg.wait_for_timeout(300)
        # 3) après le didacticiel : plus aucun cadre, la page défile et les boutons répondent
        r=await pg.evaluate("""async()=>{delete S.guide;rendre();await new Promise(r=>setTimeout(r,200));window.scrollTo(0,0);const y0=scrollY;window.scrollBy(0,300);await new Promise(r=>setTimeout(r,150));
          const defile=scrollY>y0||document.documentElement.scrollHeight<=innerHeight+1; /* 25/12 : le terrain tient dans l'écran, il n'y a alors rien à faire défiler */const b=document.querySelector('.onglets [data-v="club"], nav [data-v="club"]');if(b)b.click();await new Promise(r=>setTimeout(r,200));
          return [document.querySelectorAll('.tuto-halo,.guide1-halo,.tuto-voile,.intro-voile').length,defile,vue]}""")
        print('après :',r)
        if r[0]!=0 or not r[1] or r[2]!='club': ko.append('après le didacticiel %s'%r)
        await b.close()
    h.shutdown()
    if errs: ko.append('erreurs : '+' | '.join(errs[:3]))
    print('ÉCHECS :',ko) if ko else print('OK : les cadres du didacticiel suivent leur cible au défilement ; après, tout se manie normalement')
    sys.exit(1 if ko else 0)
asyncio.run(main())
