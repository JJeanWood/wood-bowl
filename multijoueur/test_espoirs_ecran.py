# 22/12 (Juju) : en ligue, à l'intersaison, toucher des espoirs construit la liste de vœux DANS L'ORDRE et elle tient après le retour du serveur.
# python3 multijoueur/test_espoirs_ecran.py   (navigateur, faux serveur dans la page)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, erreurs = await ouvrir_page(b, port, ligue=True)
        await entrer_ligue(pg, 2)
        r = await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
          const ok=await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true);return [ok,S.phase,!!S.draftE,S.draftE&&S.draftE.vivier.length]}""")
        verifier(r[1] == 'inter' and r[2], 'la ligue est à l\'intersaison avec une draft des espoirs (%s espoirs)' % r[3])
        await pg.evaluate("vue='vestiaire';rendre()"); await pg.wait_for_timeout(300)
        if not await pg.evaluate("(()=>{const d=document.querySelector('details[data-et=\"esp\"]');return !!d&&d.open})()"):
            await pg.locator('details[data-et="esp"]>summary').click(); await pg.wait_for_timeout(200)
        n = await pg.locator('[data-act="espVoeu"]').count(); verifier(n >= 3, 'les espoirs sont à l\'écran (%d)' % n)
        if n >= 3:
            ids = await pg.evaluate("[...document.querySelectorAll('[data-act=\"espVoeu\"]')].slice(0,3).map(b=>b.dataset.id)")
            for i, k in enumerate([ids[1], ids[0], ids[2]]):
                await pg.locator('[data-act="espVoeu"][data-id="%s"]' % k).click(); await pg.wait_for_timeout(700)
            ouv = "(()=>{const d=document.querySelector('details[data-et=\"esp\"]');return !!d&&d.open})()"
            lu = "(()=>{const o={};document.querySelectorAll('[data-act=\"espVoeu\"]').forEach(b=>{const t=b.querySelector('.esp-n').textContent.trim();if(t)o[b.dataset.id]=t});return o})()"
            e = await pg.evaluate(lu)
            verifier(await pg.evaluate(ouv), 'l\'étape « La draft des espoirs » reste ouverte après les touchers (22/12)')
            verifier(e == {ids[1]: '1', ids[0]: '2', ids[2]: '3'}, 'trois touchers : les numéros 1, 2, 3 s\'affichent dans l\'ordre des touchers (%s)' % e)
            await pg.evaluate("LG.touche=0;LG.signature='';ligueRecharger(false)"); await pg.wait_for_timeout(600)
            verifier(await pg.evaluate(lu) == e, 'la liste tient après un rafraîchissement du serveur')
            verifier(await pg.evaluate(ouv), 'et l\'étape reste ouverte après le rafraîchissement')
            srv = await pg.evaluate("(async()=>{const x=await __db.etat(LG.L.id);return x.etat.draftE.listes})()")
            verifier(any([str(v) for v in L] == [ids[1], ids[0], ids[2]] for L in srv.values() if isinstance(L, list)), 'le serveur a la liste dans le même ordre')
            await pg.locator('[data-act="espVoeu"][data-id="%s"]' % ids[0]).click(); await pg.wait_for_timeout(700)
            verifier(await pg.evaluate(lu) == {ids[1]: '1', ids[2]: '2'}, 'retoucher un espoir le retire et renumérote')
            verifier('vos vœux : 1.' in (await pg.evaluate("document.body.textContent")).lower(), 'la ligne « Vos vœux » résume la liste')
        verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2])
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : la liste de vœux de la draft des espoirs se construit et tient.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
