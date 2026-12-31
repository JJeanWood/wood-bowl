"""28/12 : l'entraînement en lignes (ENTR_LIGNES) : chacun se règle à la main, tout le temps ; la forme se voit ; l'avis de Barnabus ; solo et ligue. python3 multijoueur/test_lignes_ecran.py [dossier de captures]"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, ouvrir_page, entrer_ligue
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None; KO = []; N = [0]
def v(c, t):
    N[0] += 1
    if not c: KO.append(t); print('  ✗', t)
OU = "(id)=>{const e=document.querySelector('.at-j[data-id=\"'+id+'\"]');return e&&e.closest('[data-k]').dataset.k}"
async def cap(pg, n):
    if CAP: await pg.screenshot(path=os.path.join(CAP, n + '.png'))
async def jouer(pg, nom, n):
    v(await pg.locator('.lignes .el-j').count() == n, nom + ' : une ligne par joueur'); v(await pg.locator('.lignes .el-f').count() == n and await pg.locator('.lignes .el-q').count() == 4 * n, nom + ' : la forme et les quatre notes de chacun')
    v(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.el-j')].every(e=>e.getBoundingClientRect().right<=innerWidth&&[...e.children].every((c,i,L)=>!i||c.getBoundingClientRect().left>=L[i-1].getBoundingClientRect().right-1))"), nom + ' : rien ne déborde ni ne se chevauche')
    ids = await pg.evaluate("atListe(moiT()).filter(p=>!atBloque(p)).map(p=>p.id)")
    # au toucher : la barre, un lieu ; les autres ne bougent pas
    for id_ in ids[:3]:
        av = await pg.evaluate("(o)=>o.map(i=>(" + OU + ")(i))", ids)
        await pg.locator('.at-j[data-id="%d"]' % id_).click(); await pg.wait_for_timeout(250)
        v(await pg.locator('.el-b').count() == 1 and await pg.locator('.el-b em').count() == 1, nom + ' : la barre du joueur pris, avec l\'avis de Barnabus')
        v(await pg.evaluate("(()=>{const e=document.querySelector('.el-b').getBoundingClientRect(),b=document.querySelector('.barre-jouer');return e.top>0&&e.bottom<=(b?b.getBoundingClientRect().top:innerHeight)})()"), nom + ' : la barre est visible, au-dessus de « Jouer »'); await cap(pg, nom + '_pris')
        k = await pg.evaluate("(c)=>['f','v','t','sp','repos'].find(k=>k!==c)", av[ids.index(id_)]); await pg.locator('.el-b [data-v="%s"]' % k).click(); await pg.wait_for_timeout(500)
        ap = await pg.evaluate("(o)=>o.map(i=>(" + OU + ")(i))", ids); att = list(av); att[ids.index(id_)] = k
        v(ap == att, nom + ' : lui seul a changé de lieu %s %s' % (att, ap))
    v(await pg.evaluate("modeEntr()") == 'libre', nom + ' : réglé à la main'); await cap(pg, nom + '_regle')
    # suivre Barnabus pour un seul
    q = await pg.evaluate("(()=>{const p=atListe(moiT()).find(p=>!atBloque(p)&&entrConseille(p)!==atPlace(moiT(),G(S,moiT()),modeEntr(),p));return p?[p.id,entrConseille(p)]:null})()")
    v(q is not None and await pg.locator('.el-q.cons, .el-z').count() >= 1, nom + ' : une étoile là où Barnabus ferait autrement')
    await pg.locator('.at-j[data-id="%d"]' % q[0]).click(); await pg.wait_for_timeout(200); await pg.locator('.el-b button:has(em)').click(); await pg.wait_for_timeout(400)
    v(await pg.evaluate(OU, q[0]) == q[1] and await pg.evaluate("modeEntr()") == 'libre', nom + ' : Barnabus en règle un seul, le reste est gardé')
    # 31/12 : tout un poste d'un geste
    r3 = await pg.evaluate("(()=>{const M=moiT(),g=G(S,M),L=atListe(M),pr=g.entrProt&&g.entrProt.id;const p=L.find(p=>!atBloque(p)&&p.id!==pr&&elMemes(M,p).length>1);return p?[p.id,elMemes(M,p).filter(x=>x.id!==pr).map(x=>x.id)]:null})()")
    if await pg.evaluate("ENTR_POSTE_EN_PAUSE"):
        if r3:
            await pg.locator('.at-j[data-id="%d"]' % r3[0]).click(); await pg.wait_for_timeout(200)
            v(await pg.locator('.el-b').count() == 1 and await pg.locator('.el-tous').count() == 0, nom + ' : « Tous les… » en pause, la barre du joueur reste')
            await pg.evaluate("atSel=null;rendre()"); await pg.wait_for_timeout(200)
        r3 = None
    if r3:
        await pg.locator('.at-j[data-id="%d"]' % r3[0]).click(); await pg.wait_for_timeout(200); await pg.locator('.el-tous').click(); await pg.wait_for_timeout(200)
        import os
        if os.environ.get('CAP'): await pg.screenshot(path=os.environ['CAP'] + nom + '.png')
        await pg.locator('.el-b [data-act="atDepot"][data-v="repos"]').click(); await pg.wait_for_timeout(400)
        v(await pg.evaluate("(L)=>{const M=moiT(),g=G(S,M);return L.every(i=>atPlace(M,g,modeEntr(),atListe(M).find(p=>p.id===i))==='repos')}", r3[1]) and await pg.evaluate("elTous") is False, nom + ' : tout un poste envoyé d\'un geste')
    # au glisser
    id_ = ids[-1]; k0 = await pg.evaluate(OU, id_); k = 'v' if k0 != 'v' else 'f'
    a = pg.locator('.at-j[data-id="%d"]' % id_); await a.scroll_into_view_if_needed(); await pg.evaluate("(i)=>{const e=document.querySelector('.at-j[data-id=\"'+i+'\"]').getBoundingClientRect();window.scrollBy(0,e.top-420)}", id_); await pg.wait_for_timeout(200)
    r = await a.bounding_box(); await pg.mouse.move(r['x'] + 20, r['y'] + 20); await pg.mouse.down(); await pg.mouse.move(r['x'] + 40, r['y'] + 0, steps=4)
    y = await pg.evaluate("scrollY"); await pg.mouse.move(120, 148, steps=6); await pg.wait_for_timeout(1500); y2 = await pg.evaluate("scrollY"); v(y == 0 or y2 < y, nom + ' : la page défile pendant le glisser (%s → %s)' % (y, y2))
    await pg.mouse.move(120, 300, steps=3); await pg.wait_for_timeout(100)
    c = await pg.evaluate("(k)=>{const r=document.querySelector('.lignes [data-k=\"'+k+'\"] .el-t').getBoundingClientRect();return[r.left+100,r.top+10]}", k); await pg.mouse.move(c[0], c[1], steps=5); await pg.wait_for_timeout(60); c = await pg.evaluate("(k)=>{const r=document.querySelector('.lignes [data-k=\"'+k+'\"] .el-t').getBoundingClientRect();return[r.left+100,r.top+10]}", k); await pg.mouse.move(c[0], c[1]); await pg.mouse.up(); await pg.wait_for_timeout(600)
    v(await pg.evaluate(OU, id_) == k, nom + ' : glisser un portrait l\'envoie là où on le lâche (%s)' % k)
    await pg.locator('.el-n[data-id="%d"]' % ids[0]).click(); await pg.wait_for_timeout(300); v(await pg.evaluate("fiche") == ids[0], nom + ' : toucher le nom ouvre la fiche'); await pg.evaluate("fiche=null;rendre()")
    return id_, k
async def main():
    h, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, e1 = await ouvrir_page(b, port); await pg.set_viewport_size({'width': 390, 'height': 844})
        await pg.evaluate("""()=>{R=graine(3);S=nouvellePartie('Les Costauds','humain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<5;i++){choisirTitulaires(S.teams[0]);jouerJournee(S);S.evt=null}const T=S.teams[0];while(T.joueurs.length<12){const j=nouveauJoueur(S,'elfe',12,{poste:'Coureur'});delete j.nouveau;T.joueurs.push(j)}
          T.joueurs.forEach((p,i)=>{p.blesse=i===8?2:0;p.suspendu=0;p.forme=[43,71,58,88,49,66,74,61,52,80,90,77][i]});G(S,T).entrMode='conseil';partieId=nouvelId();sauver();ecran='jeu';try{nvxToutOuvrir()}catch(e){};S.deuils=[];medNouv.length=0;message=null;vue='vestiaire';sous.vestiaire='entr';rendre()}"""); await pg.wait_for_timeout(500)
        v('joueurs fatigués' in await pg.locator('.el-a').inner_text(), 'solo : les fatigués sont annoncés'); await jouer(pg, 'solo', 12)
        await pg.evaluate("window.scrollTo(0,9999)"); await pg.locator('[data-act="entrMode"][data-v="repos"]').click(); await pg.wait_for_timeout(300); v(await pg.evaluate("[...document.querySelectorAll('.at-j')].every(e=>e.closest('[data-k]').dataset.k==='repos')"), 'solo : tous au repos')
        await pg.locator('[data-act="entrMode"][data-v="conseil"]').click(); await pg.wait_for_timeout(300); v(await pg.locator('.el-q.cons, .el-z').count() == 0, 'solo : Barnabus range tout, plus d\'étoile')
        pg2, e2 = await ouvrir_page(b, port, ligue=True); await pg2.set_viewport_size({'width': 390, 'height': 844}); await entrer_ligue(pg2, 2, uid='u2'); await pg2.evaluate("message=null;S.deuils=[];vue='vestiaire';sous.vestiaire='entr';rendre()"); await pg2.wait_for_timeout(500)
        id_, k = await jouer(pg2, 'ligue', await pg2.evaluate("atListe(moiT()).length")); await pg2.wait_for_timeout(2500); await pg2.evaluate("(async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg2.wait_for_timeout(800); await pg2.evaluate("message=null;vue='vestiaire';sous.vestiaire='entr';rendre()"); await pg2.wait_for_timeout(300)
        v(await pg2.evaluate(OU, id_) == k, 'ligue : le réglage est gardé par le serveur')
        v(not e1 and not e2, 'aucune erreur %s %s' % (e1, e2)); await b.close()
    print('ÉCHEC : %d' % len(KO) if KO else 'Tout est bon : %d vérifications.' % N[0]); sys.exit(1 if KO else 0)
asyncio.run(main())
