# 25/12 : captures de l'écran des plans en orbites (maquette n° 40), 390 × 844, par de vrais touchers.
# python3 labo10/simplification/plateau_orbites/capture.py [racine] [sortie]
import asyncio, sys, os
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, '..', '..', '..')); OUT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else ICI)
os.environ['WB_RACINE'] = RAC; sys.path.insert(0, os.path.join(RAC, 'multijoueur'))
from stab_commun import *
from playwright.async_api import async_playwright
async def vue_plan(pg):
    await pg.evaluate("(()=>{document.querySelectorAll('.toast-med').forEach(e=>e.remove());const e=document.querySelector('.m-etape[data-e=plan]');if(e){const y=e.getBoundingClientRect().top+scrollY-64;window.scrollTo(0,Math.max(0,y))}})()"); await pg.wait_for_timeout(500)
async def main():
    h, port = serveur(RAC)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg, err = await ouvrir_page(b, port)
        await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
        await pg.evaluate("""()=>{const T=S.teams[0],st=stratDe(T);completerEquipe(T);['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{st.xp[k]=pctVersXp(k==='mur'?90:60)});nvxToutOuvrir();S.choix.tactique='mur';S.choix.mt=null;mUI.etape='plan';mUI.plan=true;mUI.orbV=false;vue='vestiaire';sous.vestiaire='match';rendre()}""")
        await vue_plan(pg); await pg.screenshot(path=OUT + '/01_plan_de_base_mur.png')
        await pg.locator('.orbites').screenshot(path=OUT + '/01b_cadre_seul.png')
        await pg.click('.orbites .orb-n[data-v="pressing"]'); await pg.wait_for_timeout(700); await vue_plan(pg); await pg.screenshot(path=OUT + '/02_apres_toucher_pressing.png')
        await pg.click('.orbites .orb-n[data-v="equilibre"]'); await pg.wait_for_timeout(700); await vue_plan(pg); await pg.screenshot(path=OUT + '/03_equilibre_au_centre.png')
        await pg.click('.orbites .orb-n.k-centre'); await pg.wait_for_timeout(400); await vue_plan(pg); await pg.screenshot(path=OUT + '/04_volet_famille_neutre.png')
        await pg.click('.orbites .orb-n[data-v="mur"]'); await pg.wait_for_timeout(700); await pg.click('.orbites .orb-n.k-centre'); await pg.wait_for_timeout(400); await vue_plan(pg)
        await pg.screenshot(path=OUT + '/05_volet_variantes_du_mur.png'); await pg.screenshot(path=OUT + '/05_volet_variantes_du_mur_entier.png', full_page=True)
        var = await pg.evaluate("(()=>{const L=tacDispo().filter(k=>SCHEMAS[k]&&ROUE5.includes(FAM_K(k)));return L.length?[L[0],FAM_K(L[0])]:null})()")
        if var:
            await pg.click('.orbites .orb-n[data-v="%s"]' % var[1]) if var[1] != 'mur' else None; await pg.wait_for_timeout(700)
            if not await pg.locator('.orb-volet').count(): await pg.click('.orbites .orb-n.k-centre'); await pg.wait_for_timeout(400)
        v = pg.locator('.orb-volet .orb-v:not(.verrou):not(.on)').first
        if var and await v.count():
            v = pg.locator('.orb-volet .orb-v[data-v="%s"]' % var[0])
            await v.click(); await pg.wait_for_timeout(700); await vue_plan(pg); await pg.screenshot(path=OUT + '/06_variante_au_centre.png')
        await pg.evaluate("S.choix.tactique='mur';mUI.orbV=false;rendre()"); await pg.wait_for_timeout(300)
        await pg.click('details.m-pause>summary'); await pg.wait_for_timeout(200)
        await pg.select_option('details.m-pause select[data-act="mt"][data-v="mene"]', 'pressing'); await pg.wait_for_timeout(400)
        await pg.evaluate("(()=>{const e=document.querySelector('.orb-phrase');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-420)})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT + '/07_mi_temps_depliee.png')
        for th in ('stade', 'fer', 'orage', 'forge', 'fete-noel'):
            ok = await pg.evaluate("(t)=>{try{localStorage.setItem('woodbowl-theme',t);if(typeof poserTheme==='function')poserTheme();rendre();return document.documentElement.className+' '+(document.documentElement.dataset.theme||'')}catch(e){return String(e)}}", th)
            await vue_plan(pg); await pg.screenshot(path=OUT + '/08_theme_%s.png' % th)
        print('thèmes', ok, 'erreurs solo', err); await pg.close()
        pg, err = await ouvrir_page(b, port, ligue=True)
        await pg.evaluate("localStorage.setItem('wb-tout','1')"); await entrer_ligue(pg, 3)
        await pg.evaluate("(()=>{nvxToutOuvrir();mUI.etape='plan';mUI.plan=true;mUI.orbV=false;vue='vestiaire';sous.vestiaire='match';rendre()})()"); await pg.wait_for_timeout(400)
        await vue_plan(pg); await pg.screenshot(path=OUT + '/09_ligue.png')
        await pg.screenshot(path=OUT + '/09_ligue_entier.png', full_page=True)
        print('erreurs ligue', err); await b.close()
    h.shutdown()
asyncio.run(main())
