# 29/12 (Juju) : le joueur sur mesure du commissaire : âge, trait, potentiel et portrait au choix ; il frappe à la porte, le club signe et le retrouve tel quel.
# python3 multijoueur/test_joueur_sur_mesure.py [dossier des captures]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, erreurs = await ouvrir_page(b, port, ligue=True); await entrer_ligue(pg, 2)
        await pg.evaluate("sous.ligue='lg-commissaire';vue='ligue';rendre()"); await pg.wait_for_timeout(400)
        async def sel(k, v): await pg.locator('select[data-sel="hap:%s"]' % k).select_option(v); await pg.wait_for_timeout(150)
        cid = await pg.evaluate("String(LG.L.etat.teams.filter(t=>t.humain)[1].id)")
        await sel('club', cid); await sel('k', 'joueur'); await sel('race', 'elfenoir'); await sel('poste', 'Coureur')
        await pg.fill('[data-hap="nom"]', 'Ilvar le Rancunier')
        for k, v in dict(f=54, v=96, t=71, sp=53, age=27, prime=5).items(): await pg.fill('[data-hap="%s"]' % k, str(v))
        n = await pg.locator('select[data-sel="hap:trait"] option').count()
        verifier(n == 11, 'les dix traits (et « Aucun ») sont proposés : %d' % n)
        verifier('Balle' not in await pg.locator('.lg-createur').last.inner_text(), 'la note s’appelle Adresse')
        await sel('trait', 'chanceux'); await sel('pot', '4')
        libre = await pg.evaluate("[...document.querySelectorAll('[data-l=\"hapTete\"]:not(:disabled)')].map(b=>b.dataset.v).filter(Boolean)")
        tete = 'elfenoir_s11' if 'elfenoir_s11' in libre else libre[0]
        await pg.locator('[data-l="hapTete"][data-v="%s"]' % tete).click(); await pg.wait_for_timeout(200)
        verifier(await pg.locator('[data-l="hapTete"][data-v="%s"]' % tete).get_attribute('aria-pressed') == 'true', 'le portrait choisi est marqué')
        verifier(await pg.input_value('[data-hap="v"]') == '96' and await pg.input_value('[data-hap="age"]') == '27', 'les chiffres tapés restent')
        verifier(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), 'rien ne dépasse en largeur')
        if CAP: await pg.locator('.lg-createur').last.screenshot(path=os.path.join(CAP, 'joueur_sur_mesure.png'))
        await pg.locator('[data-l="happening"]').click(); await pg.wait_for_timeout(1200)
        q = await pg.evaluate("(i)=>{const T=__B.etats[LG.L.id].etat.teams[i],p=T.gest.evt&&T.gest.evt.p;return p&&[p.nom,p.age,p.trait,teteBase(p.tete),etoilesPot(marge(p)),p.f,p.v,p.t,p.sp,T.gest.evt.cout]}", int(cid))
        verifier(q == ['Ilvar le Rancunier', 27, 'chanceux', tete, 3, 54, 96, 71, 53, 5], 'il frappe à la porte, exactement comme demandé : %s' % q)
        verifier(not erreurs, 'aucune erreur %s' % erreurs[:2]); await b.close()
    print('Tout est bon.' if not ko else 'ÉCHEC : %s' % ko); sys.exit(1 if ko else 0)
asyncio.run(main())
