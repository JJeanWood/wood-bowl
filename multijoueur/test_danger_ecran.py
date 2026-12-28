# 25/12 (Juju : « il n'y a plus les têtes de mort à mettre sur les joueurs dangereux ») : depuis la gazette, un nom adverse ouvre sa fiche,
# et les trois têtes de mort sont EN HAUT de la fiche ; un toucher note, la gazette et l'écran du match le montrent, retoucher enlève.
# python3 multijoueur/test_danger_ecran.py [dossier des captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import stab_commun as C
from playwright.async_api import async_playwright
CAP=sys.argv[1] if len(sys.argv)>1 else None
async def main():
    ko=[]
    httpd,port=C.serveur()
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg,errs=await C.ouvrir_page(b,port,ligue=False)
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;ecran='jeu';vue='vestiaire';rendre()}");await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{direct=null;try{localStorage.setItem('wb-direct','non')}catch(e){};lancerJournee();while(direct)finirDirect();if(typeof fermerRetour==='function')fermerRetour();vue='gazette';rendre()}");await pg.wait_for_timeout(600)
        n=0
        for i in range(12):
            n=await pg.locator('button.nom-danger').count()
            if n: break
            await pg.evaluate("()=>{tournerPage(1)}");await pg.wait_for_timeout(300)
        if not n: ko.append('aucun nom adverse cliquable dans la gazette')
        else:
            await pg.locator('button.nom-danger').first.click();await pg.wait_for_timeout(400)
            d=pg.locator('.fiche .danger-fiche')
            if not await d.count(): ko.append('pas de têtes de mort sur la fiche ouverte depuis la gazette')
            else:
                bx=await d.bounding_box();fb=await pg.locator('.fiche').bounding_box();vh=pg.viewport_size['height']
                if bx['y']+bx['height']>vh: ko.append('têtes de mort hors de l’écran (y=%d)'%bx['y'])
                if CAP: await pg.screenshot(path=os.path.join(CAP,'1_fiche_depuis_la_gazette.png'))
                await d.locator('button').nth(1).click();await pg.wait_for_timeout(400)
                r=await pg.evaluate("()=>[fiche!==null,dangerDe(fiche),document.querySelectorAll('.danger-fiche button[aria-pressed=true]').length]")
                if r!=[True,2,1]: ko.append('après le toucher : %s'%r)
                if CAP: await pg.screenshot(path=os.path.join(CAP,'2_deux_tetes_de_mort.png'))
                idj=await pg.evaluate("()=>fiche")
                await pg.evaluate("()=>{fiche=null;rendre()}");await pg.wait_for_timeout(400)
                c=await pg.locator('button.nom-danger .cranes svg').count()
                if c<2: ko.append('la gazette ne montre pas les têtes de mort (%d)'%c)
                if CAP: await pg.screenshot(path=os.path.join(CAP,'3_gazette.png'))
                # retoucher la note en place l'enlève
                await pg.evaluate("(i)=>{fiche=i;rendre()}",idj);await pg.wait_for_timeout(300)
                await pg.locator('.danger-fiche button[aria-pressed=true]').click();await pg.wait_for_timeout(300)
                if await pg.evaluate("(i)=>dangerDe(i)",idj)!=0: ko.append('retoucher n’enlève pas la note')
        # la fiche d'un de MES joueurs n'a pas de têtes de mort
        await pg.evaluate("()=>{fiche=moiT().joueurs[0].id;rendre()}");await pg.wait_for_timeout(300)
        if await pg.locator('.fiche .danger-fiche').count(): ko.append('têtes de mort sur un de mes joueurs')
        if errs: ko.append('erreurs de page : %s'%errs[:3])
        await b.close()
    httpd.shutdown()
    print('test_danger_ecran :','ÉCHEC\n - '+'\n - '.join(ko) if ko else 'tout est bon')
    sys.exit(1 if ko else 0)
asyncio.run(main())
