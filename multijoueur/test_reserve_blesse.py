# 24/12 (Juju) : un joueur BLESSÉ peut descendre en réserve pour libérer sa place sur le banc (il ne jouera pas de toute façon).
# Avant : sa ligne n'avait aucun bouton, et le bouton « Mettre en réserve » de la fiche était caché tant que la nouveauté « réserve » n'était pas ouverte.
# python3 multijoueur/test_reserve_blesse.py [dossier des captures]   (navigateur, faux serveur dans la page, de vrais clics, en ligue)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
# en ligue, la composition (réserve comprise) vit dans les ORDRES déposés pour la journée : [dans la réserve, parmi les titulaires]
ETAT = "(async(ids)=>{const o=(__B.ordres.filter(x=>x.ligue_id===LG.L.id&&x.club_index===0).pop()||{}).contenu||{};return ids.map(id=>[(o.reserve||[]).includes(id),(o.titulaires||[]).includes(id)])})"
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, erreurs = await ouvrir_page(b, port, ligue=True)
        await entrer_ligue(pg, 2)
        ids = await pg.evaluate("(()=>{const J=S.teams[0].joueurs;return [(J.find(p=>!p.titulaire&&!p.reserve)||J.filter(p=>p.titulaire).slice(-1)[0]).id,J.find(p=>p.titulaire).id]})()")
        await pg.evaluate("""async(ids)=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;const J=S.teams[0].joueurs;J.find(p=>p.id===ids[0]).blesse=4;J.find(p=>p.id===ids[1]).blesse=3;
          await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""", ids)
        await pg.evaluate("vue='vestiaire';sous.vestiaire='equipe';rendre()"); await pg.wait_for_timeout(500)
        verifier(await pg.locator('.zone-reserve').count() == 1, 'la zone « Réserve » est visible dès le premier jour')
        banc0 = await pg.locator('.zone-banc .zone-t b').inner_text()
        bt = pg.locator('.zone-banc [data-act="reserveJ"][data-id="%s"]' % ids[0])
        verifier(await bt.count() == 1, 'la ligne du blessé du banc a un bouton ▼ « Mettre en réserve »')
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'reserve_1_avant.png'), full_page=True)
        await bt.click(); await pg.wait_for_timeout(1300)
        verifier(await pg.locator('.zone-reserve [data-id="%s"]' % ids[0]).count() >= 1, 'un toucher : le blessé passe dans la réserve')
        banc1 = await pg.locator('.zone-banc .zone-t b').inner_text()
        verifier(int(banc1.split('/')[0]) == int(banc0.split('/')[0]), 'blessé, il ne prenait déjà plus de place sur le banc (01/01) (%s → %s)' % (banc0.strip(), banc1.strip()))
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'reserve_2_apres.png'), full_page=True)
        e = await pg.evaluate(ETAT, ids)
        verifier(e[0] == [True, False], 'les ordres déposés au serveur le placent en réserve (%s)' % e[0])
        await pg.evaluate("LG.touche=0;LG.signature='';ligueRecharger(true)"); await pg.wait_for_timeout(900)
        verifier(await pg.locator('.zone-reserve [data-id="%s"]' % ids[0]).count() >= 1, 'après rechargement de la ligue, il est toujours en réserve')
        # le titulaire blessé, par sa fiche
        await pg.evaluate("id=>{fiche=id;rendre()}", ids[1]); await pg.wait_for_timeout(300)
        bf = pg.locator('.actions [data-act="reserveJ"]')
        verifier(await bf.count() == 1 and 'réserve' in (await bf.inner_text()).lower(), 'la fiche d\'un blessé a le bouton « Mettre en réserve »')
        await bf.scroll_into_view_if_needed(); await bf.click(); await pg.wait_for_timeout(1300)
        e = await pg.evaluate(ETAT, ids)
        verifier(e[1] == [True, False], 'un titulaire blessé descend aussi en réserve (%s)' % e[1])
        await pg.evaluate("fiche=null;message=null;rendre()"); await pg.wait_for_timeout(200)
        # et il remonte
        up = pg.locator('.zone-reserve [data-act="basculeJ"][data-id="%s"]' % ids[0])
        verifier(await up.count() == 1, 'dans la réserve, le blessé garde son bouton ▲ pour remonter au banc')
        await up.click(); await pg.wait_for_timeout(1300)
        e = await pg.evaluate(ETAT, ids)
        verifier(e[0] == [False, False], 'il remonte au banc quand on veut (%s)' % e[0])
        verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2])
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : un blessé descend en réserve et libère sa place sur le banc.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
