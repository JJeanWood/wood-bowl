# captures du lot du 30/12 : but et public, comparaison, progression, plans, classement, oublis, « entre amis »
import asyncio, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'multijoueur'))
import stab_commun as C
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__))
PROPRE = "(()=>{medNouv.length=0;message=null;confirmation=null;if(S.notions)Object.keys(NOTIONS).forEach(k=>{S.notions[k]=S.notions[k]||'vu'});try{nvxToutOuvrir()}catch(e){}rendre()})()"
async def main():
    h, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg, err = await C.ouvrir_page(b, port); await pg.wait_for_function("window.WB_PRET"); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(C.SOLO); await pg.evaluate(PROPRE)
        async def cap(n, full=False): await pg.wait_for_timeout(350); print(n, await pg.evaluate("document.documentElement.scrollHeight"), err); await pg.screenshot(path=D + '/' + n + '.png', full_page=full)
        await pg.evaluate("S.teams[0].joueurs.slice(0,6).forEach((p,i)=>{p.dS={s:S.saison,c:0,j:0,f:p.f-i,v:p.v-2,t:p.t,sp:p.sp-(i%3),n:notePoste(p)-1}});sous.vestiaire='entr';rendre();document.querySelector('.el-s').open=true"); await cap('progression', True)
        await pg.evaluate("sous.vestiaire='equipe';fiche=S.teams[0].joueurs[0].id;rendre()"); await pg.locator('[data-act="cmp"]').click(); await pg.locator('.cmpj').scroll_into_view_if_needed(); await pg.evaluate("document.querySelector('.cmpj').scrollIntoView()"); await cap('comparer')
        await pg.evaluate("fiche=null;vue='ligue';rendre();window.scrollTo(0,0)"); await cap('classement', True)
        await pg.evaluate("vue='club';sous.club='club';rendre()"); await pg.evaluate("document.querySelectorAll('.hp').forEach(e=>{let d=e.closest('details');d.open=true;e.querySelector('details').open=true;d.scrollIntoView()})"); await cap('plans')
        for nous in (True, False):
            await pg.evaluate("""(nous)=>{localStorage.setItem('wb-direct','1');vue='vestiaire';const g=S.gazettes[S.gazettes.length-1];lancerDirect(g,()=>{});const d=direct;clearInterval(d.tic);clearTimeout(d.tic);d.compte=0;rendre();clearTimeout(d.tic);
              const i=d.L.findIndex(x=>x.but);d.i=i<0?1:i+1;const x=d.L[d.i-1];x.but=true;x.nous=nous;x.j=d.feuille[nous?0:1][1].nom;d.sc=[nous?1:0,nous?0:1];d.mel=false;d.ballon=nous?1:-1;dirPeindre();clearTimeout(d.tic)}""", nous)
            await pg.wait_for_timeout(900); await cap('but_' + ('nous' if nous else 'eux')); await pg.evaluate("direct=null;rendre()")
        await pg.close()
        pg, err = await C.ouvrir_page(b, port, ligue=True); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await C.entrer_ligue(pg, 2)
        await cap('ligue_accueil')
        await pg.evaluate("vue='ligue';sous.ligue='lg-commissaire';rendre()"); await pg.wait_for_timeout(500); await pg.locator('[data-l="sansIA"]').first.scroll_into_view_if_needed(); await cap('sans_ia')
        await pg.locator('[data-l="sansIA"][data-v="maintenant"]').click(); await cap('sans_ia_question'); await pg.locator('[data-act="oui"]').first.click(); await pg.wait_for_timeout(1500); await cap('sans_ia_fait')
        print(await pg.evaluate("[S.teams.length,S.jour,LG.L.etat.teams.map(t=>t.nom)]"))
        await pg.evaluate("message=null;vue='ligue';rendre();window.scrollTo(0,0)"); await cap('ligue_4clubs')
        print(await pg.evaluate("(()=>{S.teams[0].joueurs[0].forme=30;return oublis()})()")); await b.close()
asyncio.run(main())
