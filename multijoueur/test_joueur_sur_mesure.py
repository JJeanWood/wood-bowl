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
        dons = await pg.evaluate("[...document.querySelectorAll('select[data-sel=\"hap:don\"] option')].map(o=>o.value)")
        verifier(dons == ['', 'finition', 'esquive', 'cuir', 'increvable', 'pointe'], 'les cinq capacités du coureur : %s' % dons)
        # un pilier : une créature, ses propres capacités et portraits, puis retour au coureur
        await sel('don', 'pointe'); await sel('poste', 'Pilier'); await sel('espece', 'cerf')
        P = await pg.evaluate("[LG.hap.don,document.querySelectorAll('select[data-sel=\"hap:race\"]').length,[...document.querySelectorAll('[data-l=\"hapTete\"]')].map(b=>b.dataset.v).filter(Boolean).every(v=>/^pilier_cerf/.test(v)),[...document.querySelectorAll('select[data-sel=\"hap:don\"] option')].some(o=>o.value==='bulldozer')]")
        verifier(P == ['', 0, True, True], 'un pilier : créature, ses portraits, ses capacités : %s' % P)
        await sel('poste', 'Coureur'); await sel('don', 'pointe'); await sel('pv', 'eclair')
        libre = await pg.evaluate("[...document.querySelectorAll('[data-l=\"hapTete\"]:not(:disabled)')].map(b=>b.dataset.v).filter(Boolean)")
        tete = 'elfenoir_s11' if 'elfenoir_s11' in libre else libre[0]
        await pg.locator('[data-l="hapTete"][data-v="%s"]' % tete).click(); await pg.wait_for_timeout(200)
        verifier(await pg.locator('[data-l="hapTete"][data-v="%s"]' % tete).get_attribute('aria-pressed') == 'true', 'le portrait choisi est marqué')
        verifier(await pg.input_value('[data-hap="v"]') == '96' and await pg.input_value('[data-hap="age"]') == '27', 'les chiffres tapés restent')
        verifier(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), 'rien ne dépasse en largeur')
        if CAP: await pg.locator('.lg-createur').last.screenshot(path=os.path.join(CAP, 'joueur_sur_mesure.png'))
        await pg.locator('[data-l="happening"]').click(); await pg.wait_for_timeout(1200)
        q = await pg.evaluate("(i)=>{const T=__B.etats[LG.L.id].etat.teams[i],p=T.gest.evt&&T.gest.evt.p;return p&&[p.nom,p.age,p.trait,teteBase(p.tete),etoilesPot(marge(p)),p.f,p.v,p.t,p.sp,T.gest.evt.cout,p.don,p.pv]}", int(cid))
        verifier(q == ['Ilvar le Rancunier', 27, 'chanceux', tete, 3, 54, 96, 71, 53, 5, 'pointe', 'eclair'], 'il frappe à la porte, exactement comme demandé : %s' % q)
        # l'ami voit la capacité AVANT de payer, puis la garde une fois signé
        L = await pg.evaluate("(i)=>{const s0=S.evt,T=__B.etats[LG.L.id].etat.teams[i];S.evt=T.gest.evt;const h=evtPanneau();S.evt=s0;return[h.includes('Pointe de vitesse'),h.includes(POUVOIRS.eclair.nom),!atoutHTML(T.gest.evt.p,false,true).includes('stage')]}", int(cid))
        verifier(L == [True, True, True], 'sa lettre montre ses capacités, sans parler de stage : %s' % L)
        if CAP:
            await pg.evaluate("(i)=>{S.evt=__B.etats[LG.L.id].etat.teams[i].gest.evt;document.body.insertAdjacentHTML('beforeend','<div id=essai style=\"position:fixed;inset:0;z-index:9999;background:#222;padding:12px\">'+evtPanneau()+'</div>')}", int(cid)); await pg.wait_for_timeout(700)
            await pg.locator('#essai').screenshot(path=os.path.join(CAP, 'lettre.png'))
        verifier(not erreurs, 'aucune erreur %s' % erreurs[:2]); await b.close()
    print('Tout est bon.' if not ko else 'ÉCHEC : %s' % ko); sys.exit(1 if ko else 0)
asyncio.run(main())
