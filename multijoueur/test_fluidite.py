# 02/01/2027 (Juju : « que l'appli lag moins ») : l'écran répond avant les calculs, la barre des chances donne le même résultat qu'avant, la partie reste bien enregistrée.
import asyncio, sys
from stab_commun import *
from playwright.async_api import async_playwright
E=[];N=0
def v(c,t):
    global N;N+=1
    if not c:E.append(t);print('ÉCHEC',t)
LIRE="()=>{const o=JSON.parse(lsLire(PFX+partieId));return o.choix.consigne}"
async def m():
    h,port=serveur()
    async with async_playwright() as p:
        b=await p.chromium.launch();pg,err=await ouvrir_page(b,port);await pg.evaluate(SOLO);await pg.wait_for_timeout(2500)
        # 1. changer de consigne : l'écran d'abord, le calcul à côté
        for c in('brutal','prudent','normal'):
            r=await pg.evaluate("""(c)=>{const b=[...document.querySelectorAll('[data-act=consigne]')].find(x=>x.dataset.v===c);const n0=PRONO_VUS.size,t=performance.now();window.__n=0;const s=simMatch;b.click();return{ms:performance.now()-t,on:S.choix.consigne,calc:!!document.querySelector('.orb-ch.calc'),pret:pronoCache.cle===clePronostic()}}""",c)
            v(r['on']==c,'consigne '+c+' prise');v(r['calc'] or r['pret'],c+' : barre en calcul ou déjà prête');v(r['ms']<250,c+' : écran en %d ms'%r['ms'])
            await pg.wait_for_function("()=>!document.querySelector('.orb-ch.calc')",timeout=15000)
            x=await pg.evaluate("()=>{const r=pronostic(S,S.choix,200);return[document.querySelector('.orb-ch').getAttribute('aria-label'),Math.round(r.v*100),Math.round(r.d*100)]}")
            v('victoire %d %%'%x[1] in x[0] and 'défaite %d %%'%x[2] in x[0],c+' : même résultat que le calcul entier '+str(x))
        # revenir sur un réglage déjà calculé : immédiat
        v(await pg.evaluate("()=>{[...document.querySelectorAll('[data-act=consigne]')].find(x=>x.dataset.v==='brutal').click();return !document.querySelector('.orb-ch.calc')}"),'un réglage déjà vu : réponse immédiate')
        # 2. trois touchers à la suite : seul le dernier compte
        await pg.evaluate("()=>{PRONO_VUS.clear();for(const c of['prudent','normal','prudent'])[...document.querySelectorAll('[data-act=consigne]')].find(x=>x.dataset.v===c).click()}")
        await pg.wait_for_function("()=>!document.querySelector('.orb-ch.calc')",timeout=15000);v(await pg.evaluate("S.choix.consigne==='prudent'&&!pronoJob"),'touchers rapprochés')
        # 3. le détail des chances : les réglages s'essaient sans figer
        await pg.locator('.tr-ch').click();await pg.wait_for_timeout(60)
        g=await pg.evaluate("()=>new Promise(ok=>{let t=performance.now(),max=0,n=0;const f=()=>{const a=performance.now();max=Math.max(max,a-t);t=a;if(++n<60)requestAnimationFrame(f);else ok(max)};requestAnimationFrame(f)})")
        v(g<200,'pas de gel pendant les essais (plus long arrêt %d ms)'%g);await pg.wait_for_selector('.prono-fiche .leviers,.prono-fiche .note:has-text("déjà les bons")',timeout=60000)
        await pg.evaluate("prono=false;rendre()")
        # 4. la sauvegarde
        await pg.evaluate("()=>[...document.querySelectorAll('[data-act=consigne]')].find(x=>x.dataset.v==='normal').click()");await pg.wait_for_timeout(250);v(await pg.evaluate(LIRE)=='normal','enregistré juste après le toucher')
        await pg.evaluate("()=>{[...document.querySelectorAll('[data-act=consigne]')].find(x=>x.dataset.v==='brutal').click();dispatchEvent(new Event('pagehide'))}")
        v(await pg.evaluate(LIRE)=='brutal','appli quittée aussitôt : rien de perdu');v(await pg.evaluate("localStorage.getItem(PFX+partieId).startsWith('LZ1')"),'compressée en partant')
        await pg.evaluate("()=>{const o=localStorage.setItem.bind(localStorage);Storage.prototype.setItem=function(k,x){if(k.startsWith(PFX)&&!x.startsWith('LZ1')&&x.length>2000)throw new Error('plein');return o(k,x)};[...document.querySelectorAll('[data-act=consigne]')].find(x=>x.dataset.v==='prudent').click()}")
        await pg.wait_for_timeout(500);v(await pg.evaluate(LIRE)=='prudent','stockage plein : enregistré compressé')
        id_=await pg.evaluate("partieId");await pg.reload();await pg.wait_for_timeout(900);v(await pg.evaluate("(i)=>ouvrirPartie(i)&&S.choix.consigne",id_)=='prudent','relue après rechargement')
        v(not err,'erreurs '+str(err));await b.close()
    print(('ÉCHECS : %d / '%len(E) if E else 'Tout est bon : ')+'%d vérifications'%N);sys.exit(1 if E else 0)
asyncio.run(m())
