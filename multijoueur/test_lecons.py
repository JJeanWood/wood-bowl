# 01/01/2027 (Juju) : la première saison d'un débutant, en suivant SEULEMENT les cadres dorés de Barnabus. Chaque leçon doit se finir au doigt. python3 multijoueur/test_lecons.py [captures]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur
from playwright.async_api import async_playwright
O = sys.argv[1] if len(sys.argv) > 1 else None; KO = []
if O: os.makedirs(O, exist_ok=True)
def v(c, t):
    print(('  ✓ ' if c else '  ✗ ') + t)
    if not c: KO.append(t)
CIBLE = """()=>{const g=guideActif();if(!g)return null;if(g.ok)return{ok:1,k:g.lecon.k,t:g.t};const e=[...document.querySelectorAll(g.cible)].find(x=>x.getBoundingClientRect().width>0);if(!e)return{k:g.lecon.k,manque:g.cible,t:g.t};
 let b=e;const I={plan:'.orb:not(.centre)[data-act="orbite"],[data-act="orbite"]:not([data-v="'+(S.choix.tactique||'equilibre')+'"])',sponsor:'[data-act="sponsor"]',staff:'[data-act="embaucher"]:not([disabled])',stade:'[data-act="stade"]:not([disabled])',entr:'[data-act="atDepot"]:not([disabled])'};
 if(!e.matches('button')){const q=e.querySelector(I[g.lecon.k]||'button:not([disabled])');if(q)b=q}
 b.scrollIntoView({block:'nearest'});const z=b.getBoundingClientRect();const h=document.querySelector('.guide1-halo').getBoundingClientRect(),r=e.getBoundingClientRect(),bu=document.querySelector('.guide1').getBoundingClientRect();
 return{x:z.left+z.width/2,y:z.top+Math.min(z.height/2,30),k:g.lecon.k,t:g.t,cadre:Math.abs(h.left+5-r.left)<8||r.width>300||document.querySelectorAll(g.cible).length>1,cache:!(bu.bottom<=r.top+2||bu.top>=r.bottom-2)&&r.height<300,mots:g.t.replace(/<[^>]+>/g,'').split(/\\s+/).length}}"""
async def main():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1300)
        await pg.evaluate("()=>{localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-tuto','fini');R=graine(11);S=adoucirDebut(nouvellePartie('Les Novices','humain'));courant(S);S.guide=null;S.decouverte=true;S.decAnn=1;S.coachAuto=true;ecran='jeu';vue='vestiaire';sous.vestiaire='match';jouerJournee(S);S.evt=null;rendre()}")
        faites = []; maxm = 0
        for j in range(16):
            if await pg.evaluate("S.fini||S.phase!=='saison'"): break
            await pg.evaluate("()=>{message=null;suite=[];decouvertes=[];try{medNouv.length=0}catch(e){}vue='vestiaire';sous.vestiaire='match';S.evt=null;S.vest=null;S.teams[0].or=Math.max(S.teams[0].or,90);rendre();window.scrollTo(0,0)}"); await pg.wait_for_timeout(350)
            n = 0
            while n < 12:
                x = await pg.evaluate(CIBLE)
                if not x: break
                if O: await pg.screenshot(path='%s/%02d_%s_%d.png' % (O, j + 2, x['k'], n))
                if x.get('ok'):
                    faites.append(x['k']); await pg.locator('[data-act="leconOk"]').tap(); await pg.wait_for_timeout(200); break
                if x.get('manque'): v(False, 'leçon %s : cible introuvable %s' % (x['k'], x['manque'])); break
                maxm = max(maxm, x['mots'])
                if x['cache']: v(False, 'leçon %s, geste %d : la bulle cache la cible' % (x['k'], n + 1))
                await pg.touchscreen.tap(x['x'], x['y']); await pg.wait_for_timeout(350)
                if await pg.locator('[role="alertdialog"] [data-act="oui"]').count(): await pg.locator('[role="alertdialog"] [data-act="oui"]').tap(); await pg.wait_for_timeout(300)
                await pg.evaluate("()=>{if(message){message=null;rendre()}}"); n += 1
                if await pg.evaluate("typeof marcheOuvert!=='undefined'&&marcheOuvert!=null&&!guideActif()"): await pg.evaluate("marcheOuvert=null;rendre()")
            await pg.evaluate("()=>{mUI.etape=null;tUI.mode=null;marcheOuvert=null;jouerJournee(S);S.evt=null;S.vest=null}")
        print('leçons faites :', faites)
        v(set(faites) == set(await pg.evaluate("LECONS.map(l=>l.k)")), 'les huit leçons se font en suivant les cadres, sur la première saison')
        v(len(faites) == len(set(faites)), 'chacune une seule fois'); v(maxm <= 20, 'jamais plus de 20 mots par geste (%d au plus)' % maxm); v(not er, 'aucune erreur %s' % er[:2])
        await b.close()
    print('ÉCHEC' if KO else 'Tout est bon : la première saison se prend par la main.'); sys.exit(1 if KO else 0)
asyncio.run(main())
