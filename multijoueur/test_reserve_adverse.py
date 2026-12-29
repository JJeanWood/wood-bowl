# 29/12 (Juju) : la petite flèche au bord de leur banc montre leur réserve ; on y vise et on y marque comme ailleurs.
# python3 multijoueur/test_reserve_adverse.py [dossier des captures]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stab_commun as C
import test_fleches_ecran as F
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
PLUS = """(()=>{const A=prochainMatch(S).adv;A.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0});['Coureur','Coureur','Passeur','Cogneur'].forEach((po,i)=>{const p=nouveauJoueur(S,'elfe',i?0:25,{poste:po});p.reserve=true;A.joueurs.push(p)});rendre();return A.joueurs.filter(p=>p.reserve).map(p=>p.id)})()"""
async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await C.ouvrir_page(b, port)
        await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(F.SOLO); await pg.wait_for_timeout(400); await pg.evaluate(F.PROPRE); await pg.wait_for_timeout(300)
        verifier(await pg.locator('.tr-rbn').count() == 0, 'personne en réserve en face : pas de flèche')
        R = await pg.evaluate(PLUS); await pg.wait_for_timeout(300); Q = await pg.evaluate(F.QUI); cg = Q['cog'][0]
        verifier(await pg.locator('.tr-rbn').count() == 1 and set(Q['rb']).isdisjoint(R), 'avec une réserve : la flèche, et le banc d\'abord')
        if CAP: await pg.screenshot(path=os.path.join(CAP, '1_banc.png'))
        t = await pg.evaluate("(()=>{const b=document.querySelector('.tr-rbs').getBoundingClientRect(),x=document.querySelector('.tr-tete .tr-tx').getBoundingClientRect(),T=document.querySelector('.tr-terrain').getBoundingClientRect();return[x.right<=b.left+1,x.width,b.right<=T.right+1,document.documentElement.scrollHeight]})()")
        verifier(t[0] and t[1] > 80 and t[2] and t[3] <= 844, 'le nom du club tient à côté, un seul écran : %s' % t)
        await F.mode(pg, 'cible'); await pg.locator('.tr-moi[data-id="%d"]' % cg).click(); await pg.wait_for_timeout(150)
        await pg.locator('.tr-rbn').click(); await pg.wait_for_timeout(250)
        v = await pg.evaluate("[...document.querySelectorAll('.tr-rb')].map(e=>+e.dataset.id)")
        verifier(sorted(v) == sorted(R), 'la flèche montre leur réserve')
        verifier(await pg.evaluate("tUI.src") == cg, 'mon joueur reste pris en changeant de page')
        await pg.locator('.tr-rb[data-id="%d"]' % R[0]).click(); await pg.wait_for_timeout(300)
        verifier(await pg.evaluate("(a)=>{const x=S.choix.ordres[a[0]];return x&&x.k==='cible'&&x.id===a[1]}", [cg, R[0]]), 'viser un joueur de la réserve')
        ph = await pg.locator('.fl-dit').inner_text(); verifier('ne joue pas' in ph and 'coureur' in ph, 'la phrase dit la suite : « %s »' % ph)
        verifier(await pg.locator('.fl-l.fl-cible').count() == 1, 'une vraie flèche jusqu\'à lui')
        if CAP: await pg.screenshot(path=os.path.join(CAP, '2_reserve_visee.png'))
        await pg.locator('.tr-rbn').click(); await pg.wait_for_timeout(250)
        verifier(await pg.locator('.fl-l.fl-cible').count() == 1 and await pg.locator('.tr-rbn.vise').count() == 1, 'revenu au banc : la flèche va jusqu\'au bouton, allumé')
        if CAP: await pg.screenshot(path=os.path.join(CAP, '3_retour_banc.png'))
        await F.mode(pg, 'marque'); await pg.locator('.tr-rbn').click(); await pg.wait_for_timeout(200)
        await pg.locator('.tr-moi[data-id="%d"]' % Q['autres'][0]).click(); await pg.wait_for_timeout(150); await pg.locator('.tr-rb[data-id="%d"]' % R[1]).click(); await pg.wait_for_timeout(300)
        verifier(await pg.evaluate("S.choix.marque") == R[1] and await pg.locator('.fl-l.fl-marque').count() == 1, 'marquer un joueur de la réserve')
        await F.mode(pg, 'marque'); await pg.locator('.tr-rb[data-id="%d"]' % R[1]).click(); await pg.wait_for_timeout(300)
        verifier('dans leur réserve' in await pg.locator('.tr-fa').inner_text(), 'sa petite fiche dit « dans leur réserve »')
        verifier(not err, 'aucune erreur %s' % err[:2]); await b.close()
    print(err);print('Tout est bon.' if not ko else 'ÉCHEC : %s' % ko); sys.exit(1 if ko else 0)
if __name__ == '__main__': asyncio.run(main())
