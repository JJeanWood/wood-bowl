# 24/12 (Juju : « 2 joueurs viennent d'essayer de s'échanger un joueur et ça ne fonctionne pas ») : l'échange entre amis, de bout en bout, à l'écran.
# La proposition partait bien au serveur, mais personne ne la voyait : la copie publique de la ligue ne contient aucune proposition (elles sont privées).
# python3 multijoueur/test_echange_ecran.py [inter|saison]   (navigateur, faux serveur dans la page, de vrais clics, deux amis)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import *
from playwright.async_api import async_playwright
ko = []
def verifier(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m)
    if not c: ko.append(m)
ENTRER = """async(u)=>{window.__uid=u;Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,code:null,onglet:'ligue',mises:{},saisie:{},vue:null,ech:null,mercOng:null});S=null;message=null;confirmation=null;fiche=null;ecran='multi';rendre()}"""
async def ouvrir_comme(pg, uid):
    await pg.evaluate(ENTRER, uid); await pg.wait_for_timeout(500)
    await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(600)
    if not await pg.evaluate("!!(S&&S.enLigue)") and await pg.locator('[data-l="onglet"][data-v="club"]').count():
        await pg.locator('[data-l="onglet"][data-v="club"]').first.click(); await pg.wait_for_timeout(500)
    for _ in range(3):
        b = await pg.query_selector('[data-l="accPasser"]')
        if b: await b.click(); await pg.wait_for_timeout(200)
    await pg.evaluate("vue='marche';rendre()"); await pg.wait_for_timeout(300)
    await pg.locator('[data-l="mercOng"][data-v="ech"]').click(); await pg.wait_for_timeout(400)
async def scenario(pg, phase):
    print('— ' + ('à l\'intersaison' if phase == 'inter' else 'en pleine saison'))
    lid = await entrer_ligue(pg, 2)
    if phase == 'inter':
        await pg.evaluate("""async()=>{const id=LG.L.id;const x=await __db.etat(id);const S=x.etat;courant(S);S.fini=true;passerIntersaison(S);S.srv.phase='inter';S.srv.etape=null;S.srv.echeance=Date.now()+9e8;
          await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);LG.touche=0;LG.signature='';await ligueRecharger(true)}""")
    await ouvrir_comme(pg, 'u0')
    await pg.locator('[data-l="echDonne"]').first.click(); await pg.wait_for_timeout(250)
    await pg.locator('[data-l="echRecoit"]').first.click(); await pg.wait_for_timeout(250)
    f = await pg.evaluate("JSON.parse(JSON.stringify(LG.ech))")
    await pg.locator('[data-l="echEnvoyer"]').click(); await pg.wait_for_timeout(1000)
    verifier('envoyée' in (await pg.evaluate("message?message.texte:''")), 'la proposition part (message « Proposition envoyée »)')
    await pg.locator('[role="alertdialog"] [data-act="ok"]').click(); await pg.wait_for_timeout(300)
    verifier('Vos propositions' in await pg.locator('.lg-club, .lg').first.inner_text(), 'celui qui propose la retrouve sous « Vos propositions »')
    # l'ami visé
    uid_b = await pg.evaluate("(v)=>__B.clubs.find(c=>c.ligue_id===LG.L.id&&c.club_index===v).user_id", f['vers'])
    avant = await pg.evaluate("(async(f)=>{const S=(await __db.etat(LG.L.id)).etat;return[S.teams[0].joueurs.some(p=>p.id===f.donne[0]),S.teams[f.vers].joueurs.some(p=>p.id===f.recoit[0])]})", f)
    await ouvrir_comme(pg, uid_b)
    txt = await pg.locator('.lg-club, .lg').first.inner_text()
    verifier('On vous propose' in txt and await pg.locator('[data-l="echRep"][data-v="oui"]').count() == 1, 'l\'ami visé voit « On vous propose » avec le bouton Accepter')
    verifier(await pg.locator('.portes [data-l="mercOng"][data-v="ench"] i').count() == 1, 'la porte « Le mercato » porte une pastille (25/12 : les échanges y sont rangés)')
    if await pg.locator('[data-l="echRep"][data-v="oui"]').count():
        await pg.locator('[data-l="echRep"][data-v="oui"]').click(); await pg.wait_for_timeout(300)
        await pg.locator('[role="alertdialog"] [data-act="oui"]').click(); await pg.wait_for_timeout(1200)
        verifier('conclu' in (await pg.evaluate("message?message.titre+' '+message.texte:''")), 'il accepte : « Échange conclu »')
    apres = await pg.evaluate("(async(f)=>{const S=(await __db.etat(LG.L.id)).etat;return[S.teams[f.vers].joueurs.some(p=>p.id===f.donne[0]),S.teams[0].joueurs.some(p=>p.id===f.recoit[0]),(S.propEch||[]).filter(e=>e.etat==='propose').length]})", f)
    verifier(avant == [True, True] and apres == [True, True, 0], 'sur le serveur, les deux joueurs ont changé de club et la proposition est close (%s → %s)' % (avant, apres))
    # un troisième ami ne voit rien des propositions des autres
    await pg.evaluate("message=null;rendre()")
async def main():
    phases = [sys.argv[1]] if len(sys.argv) > 1 and sys.argv[1] in ('inter', 'saison') else ['inter', 'saison']
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for ph in phases:
            pg, erreurs = await ouvrir_page(b, port, ligue=True)
            await scenario(pg, ph)
            verifier(not erreurs, 'aucune erreur dans la page %s' % erreurs[:2])
            await pg.close()
        await b.close()
    print('ÉCHEC : %d problème(s)' % len(ko) if ko else 'Tout est bon : un échange entre amis se propose, se voit et se conclut.')
    sys.exit(1 if ko else 0)
asyncio.run(main())
