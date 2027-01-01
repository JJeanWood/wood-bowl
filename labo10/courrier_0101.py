# 01/01/2027 (Juju : « trop de choses écrites » dans l'enveloppe) : ce que dit le courrier de chaque club de la vraie ligue. python3 labo10/courrier_0101.py <ligue.json> <dossier de captures>
import asyncio, sys, os
sys.path.insert(0, 'multijoueur')
from stab_commun import *
from playwright.async_api import async_playwright
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, er = await ouvrir_page(b, port, ligue=True); lid = await entrer_ligue(pg, 1)
        r = await pg.evaluate("""async([id,txt])=>{const J=JSON.parse(txt),S0=J.teams?J:Object.values(J).find(x=>x&&x.teams),H=S0.teams.filter(T=>T.humain).map(T=>T.id);const x=await __db.etat(id);
          __B.clubs=__B.clubs.filter(c=>c.ligue_id!==id).concat(H.map((t,i)=>({ligue_id:id,club_index:t,user_id:'u'+i,pseudo:S0.teams[t].nom})));await __db.sauverEtat(id,S0,x.rev);await __API_LIGUE.demande({action:'reglages',ligue:id,reglages:{}});return H.map(t=>S0.teams[t].nom)}""", [lid, open(sys.argv[1], encoding='utf8').read()])
        os.makedirs(sys.argv[2], exist_ok=True)
        for i, nom in enumerate(r):
            await pg.evaluate("([id,u])=>{localStorage.setItem('wb-accueil:'+id,'1');for(let s=1;s<4;s++)for(let c=0;c<10;c++)localStorage.setItem('wb-foire-vu-'+id+'-'+c+'-'+s,'1');window.__uid=u;Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,onglet:'ligue',vue:null});S=null;message=null;ecran='multi';rendre()}", [lid, 'u%d' % i]); await pg.wait_for_timeout(600)
            await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(900)
            if await pg.locator('[data-l="onglet"][data-v="club"]').count(): await pg.locator('[data-l="onglet"][data-v="club"]').first.click(); await pg.wait_for_timeout(700)
            await pg.evaluate("courrierVu=true;rendre()"); await pg.wait_for_timeout(400)
            t = await pg.evaluate("document.querySelector('.courrier').innerText"); print('=== %s : %d mots visibles' % (nom, len(t.split()))); print(t)
            if i == 0: print('--- plié :', await pg.evaluate("courrierItems().filter(x=>x.zone==='aussi').map(x=>x.ligne||crResume(x.html))"))
            await pg.screenshot(path='%s/courrier_%d.png' % (sys.argv[2], i))
            await pg.evaluate("fermerCourrier();rendre()"); await pg.evaluate("courrierVu=true;rendre()"); await pg.wait_for_timeout(300)
            print('>>> rouvert :', await pg.evaluate("document.querySelector('.courrier').innerText.split(/\\s+/).length"), 'mots'); await pg.screenshot(path='%s/rouvert_%d.png' % (sys.argv[2], i)); await pg.evaluate("courrierVu=false;rendre()")
        print('erreurs', er[:2]); await b.close()
asyncio.run(main())
