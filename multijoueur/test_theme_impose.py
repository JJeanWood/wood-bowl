# 24/12 (Juju) : le commissaire impose une apparence (Noël) à toute la ligue, puis rend la main.
# python3 multijoueur/test_theme_impose.py [dossier des captures]   (navigateur, faux serveur dans la page, deux amis)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
CLASSE = "[...document.documentElement.classList].filter(x=>x.startsWith('theme-')).join(',')"
ENTRER = """async(u)=>{window.__uid=u;Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,code:null,onglet:'ligue',mises:{},saisie:{},vue:null});S=null;message=null;confirmation=null;fiche=null;ecran='multi';rendre()}"""
async def ouvrir_comme(pg, uid):
    await pg.evaluate(ENTRER, uid); await pg.wait_for_timeout(500)
    await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(700)
    if not await pg.evaluate("!!(S&&S.enLigue)") and await pg.locator('[data-l="onglet"][data-v="club"]').count():
        await pg.locator('[data-l="onglet"][data-v="club"]').first.click(); await pg.wait_for_timeout(500)
    for _ in range(3):
        b = await pg.query_selector('[data-l="accPasser"]')
        if b: await b.click(); await pg.wait_for_timeout(200)
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, erreurs = await ouvrir_page(b, port, ligue=True)
        await entrer_ligue(pg, 2)
        await pg.evaluate("appliquerTheme('fer');rendre()"); await pg.wait_for_timeout(200)
        verifier(await pg.evaluate(CLASSE) == 'theme-fer', 'au départ, chacun a son apparence (ici « Fer et sang »)')
        # le commissaire (u0) ouvre son onglet et impose Noël
        await pg.evaluate("sous.ligue='lg-commissaire';vue='ligue';rendre()"); await pg.wait_for_timeout(400)
        s = pg.locator('select[data-sel="reg:themeImpose"]')
        verifier(await s.count() == 1, 'l\'onglet Commissaire a le réglage « Apparence imposée à tous »')
        await s.select_option('fete-noel'); await pg.wait_for_timeout(1200)
        verifier(await pg.evaluate("(async()=>(__B.ligues.find(l=>l.id===LG.L.id).reglages||{}).themeImpose)()") == 'fete-noel', 'le serveur a retenu « Noël »')
        verifier(await pg.evaluate(CLASSE) == 'theme-fete-noel', 'l\'écran du commissaire passe tout de suite en Noël')
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'theme_1_commissaire.png'))
        # un ami qui avait choisi autre chose
        uid_b = await pg.evaluate("__B.clubs.find(c=>c.ligue_id===LG.L.id&&c.user_id&&c.user_id!=='u0').user_id")
        await ouvrir_comme(pg, uid_b)
        verifier(await pg.evaluate(CLASSE) == 'theme-fete-noel', 'un ami qui ouvre la ligue la voit en Noël')
        verifier(await pg.evaluate("localStorage.getItem('woodbowl-theme')") == 'fer', 'son propre choix n\'est pas effacé')
        await pg.evaluate("vue='club';sous.club='club';rendre()"); await pg.wait_for_timeout(300)
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'theme_2_ami.png'))
        verifier(await pg.evaluate("!!(typeof noteThemeImpose==='function'&&noteThemeImpose().includes('Noël'))"), 'ses réglages expliquent que le commissaire impose « Noël »')
        verifier(not await pg.evaluate("(async()=>{const r=await __API_LIGUE.demande({action:'reglages',ligue:LG.L.id,reglages:{themeImpose:''}});return !!(r&&r.ok)})()"), 'un ami qui n\'est pas commissaire ne peut pas changer ce réglage')
        # hors de la ligue : son apparence à lui
        await pg.evaluate(ENTRER, uid_b); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate(CLASSE) == 'theme-fer', 'sorti de la ligue (liste des ligues, solo), il retrouve son apparence')
        # le commissaire rend la main
        await ouvrir_comme(pg, 'u0')
        await pg.evaluate("sous.ligue='lg-commissaire';vue='ligue';rendre()"); await pg.wait_for_timeout(400)
        await pg.locator('select[data-sel="reg:themeImpose"]').select_option(''); await pg.wait_for_timeout(1200)
        verifier(await pg.evaluate(CLASSE) == 'theme-fer', 'le commissaire remet « aucune » : chacun retrouve son apparence')
        await ouvrir_comme(pg, uid_b)
        verifier(await pg.evaluate(CLASSE) == 'theme-fer', 'l\'ami aussi, à sa prochaine ouverture')
        verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2])
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : le commissaire impose une apparence à la ligue, puis rend la main.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
