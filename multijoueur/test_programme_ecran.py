# 25/12 (Juju) : le programme de la semaine à l'écran (solo, puis ligue : les ordres partent au serveur).
# python3 multijoueur/test_programme_ecran.py [dossier des captures]
import asyncio, os, sys
os.environ.setdefault('WB_ANCIENS_ECRANS', 'entr')  # 25/12 : ce test est celui de l'écran « programme » en lignes ; il le rallume (ENTR_ATELIERS=false). Les ateliers ont leur test : test_ateliers_ecran.py
sys.path.insert(0, os.path.dirname(__file__))
import stab_commun as C
from playwright.async_api import async_playwright
CAP=sys.argv[1] if len(sys.argv)>1 else None
async def essai(pg, ko, nom):
    await pg.evaluate("()=>{vue='vestiaire';sous.vestiaire='entr';rendre()}");await pg.wait_for_timeout(400)
    b=pg.locator('[data-act="entrMode"][data-v="prog"]')
    if not await b.count(): ko.append(nom+' : pas de « Mon programme »');return
    await b.click();await pg.wait_for_timeout(400)
    n=await pg.locator('.ep-l').count()
    if n<3: ko.append(nom+' : %d lignes de poste'%n)
    await pg.locator('[data-act="entrProg"][data-v="Cogneur:v"]').click();await pg.wait_for_timeout(400)
    r=await pg.evaluate("()=>{const m=moiT(),g=G(S,m);return [g.entrMode,g.entrProg&&g.entrProg.Cogneur,m.joueurs.filter(p=>p.poste==='Cogneur'&&!p.temp&&p.blesse<=0&&p.forme>=55&&p.v<p.cap.v).every(p=>p.entr==='v')]}")
    if r!=['prog','v',True]: ko.append(nom+' : programme des cogneurs %s'%r)
    await pg.locator('[data-act="entrProtChoix"]').first.click();await pg.wait_for_timeout(300)
    if CAP: await pg.screenshot(path=os.path.join(CAP,nom+'_2_choix_du_protege.png'))
    await pg.locator('.ep-choix [data-act="entrProt"]').nth(1).click();await pg.wait_for_timeout(400)
    await pg.locator('.ep-prot ~ .ep-seg [data-act="entrProt"]:not([disabled])').last.click();await pg.wait_for_timeout(400)
    r=await pg.evaluate("()=>{const m=moiT(),g=G(S,m),p=m.joueurs.find(p=>p.protege);return [!!g.entrProt,m.joueurs.filter(p=>p.protege).length,p&&p.entr===g.entrProt.k]}")
    if r!=[True,1,True]: ko.append(nom+' : protégé %s'%r)
    await pg.evaluate("()=>window.scrollTo(0,0)")
    if CAP: await pg.screenshot(path=os.path.join(CAP,nom+'_1_programme.png'),full_page=True)
    h=await pg.evaluate("()=>document.documentElement.scrollHeight")
    print(nom,': hauteur de la page',h,'px')
async def main():
    ko=[];errs=[]
    httpd,port=C.serveur()
    if True:
        async with async_playwright() as p:
            b=await p.chromium.launch()
            pg,e1=await C.ouvrir_page(b,port,ligue=False)
            await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;ecran='jeu';vue='vestiaire';rendre()}");await pg.wait_for_timeout(500)
            await essai(pg,ko,'solo')
            # la journée se joue, le programme reste
            r=await pg.evaluate("()=>{const g=G(S,moiT());direct=null;try{localStorage.setItem('wb-direct','non')}catch(e){};lancerJournee();if(direct)finirDirect();return [g.entrMode,!!g.entrProt,moiT().joueurs.filter(p=>p.protege).length]}")
            if r!=['prog',True,1]: ko.append('solo après le match %s'%r)
            await pg.close()
            pg,e2=await C.ouvrir_page(b,port,ligue=True)
            await C.entrer_ligue(pg,2);await pg.wait_for_timeout(800)
            await essai(pg,ko,'ligue');await pg.wait_for_timeout(1500)
            r=await pg.evaluate("()=>{const o=(__B.ordres.filter(x=>x.ligue_id===LG.L.id&&x.club_index===0).pop()||{}).contenu||{};return [o.entrMode,o.entrProg&&o.entrProg.Cogneur,!!o.entrProt]}")
            print('ligue, ordres au serveur :',r)
            if r!=['prog','v',True]: ko.append('ligue : ordres %s'%r)
            errs=e1+e2
            await b.close()
    if errs: ko.append('erreurs : '+' | '.join(errs[:3]))
    print('ÉCHECS :',ko) if ko else print('OK : le programme de la semaine à l\'écran (solo et ligue)')
    sys.exit(1 if ko else 0)
asyncio.run(main())
