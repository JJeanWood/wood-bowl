# 27/12 (Juju) : un seul rapport avant le match, au nom du stratège ; sans stratège, seulement ce qui est public. Solo et ligue.
# python3 multijoueur/test_rapport_stratege.py [dossier des captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stab_commun as C
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []; n_ok = 0
def verifier(c, quoi):
    global n_ok
    if c: n_ok += 1
    else: ko.append(quoi); print('  ÉCHEC :', quoi)
async def cap(pg, nom):
    if CAP: os.makedirs(CAP, exist_ok=True); await pg.screenshot(path=os.path.join(CAP, nom + '.png'))
SOLO = """()=>{R=graine(7);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;choisirTitulaires(S.teams[0]);
  for(let i=0;i<4;i++){jouerJournee(S);S.evt=null}S.deuils=[];partieId=nouvelId();sauver();ecran='jeu';vue='vestiaire';sous.vestiaire='match';medNouv.length=0;try{nvxToutOuvrir()}catch(e){}rendre()}"""
OUVRIR = "(()=>{message=null;medNouv.length=0;mUI.etape=null;mUI.aff=true;rendre()})()"
async def texte(pg): await pg.evaluate(OUVRIR); await pg.wait_for_timeout(500); return await pg.locator('.tr-fen-aff').inner_text()
async def sans(pg, ou):
    t = await texte(pg)
    verifier(await pg.locator('.m-rap').count() == 1 and 'Vous n\'avez pas de stratège' in t and 'Leurs derniers matchs' in t and 'Leurs absents' in t, ou + ' : sans stratège, ce qui est public')
    verifier(not any(x in t for x in ['plan probable', 'Ils visent', 'Son conseil', 'chances sur 100', 'devraient', 'Confiance', 'claireur', 'qui contre le leur']), ou + ' : ni plan probable, ni verdict, ni conseil, plus d\'éclaireur')
    verifier(await pg.locator('.m-rap [data-act="vue-club"][data-v="staff"]').count() == 1, ou + ' : un bouton mène à l\'encadrement')
async def main():
    h, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await C.ouvrir_page(b, port); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await pg.evaluate(SOLO); await pg.wait_for_timeout(400)
        await sans(pg, 'solo'); await cap(pg, 'rapport_1_sans')
        for n in range(5):
            await pg.evaluate("(n)=>{const s=nouveauStaff('strat',n);s.nom=n%2?'Maître Échiquier':'Le Vieux Hibou';S.teams[0].staff.strat=s;S.rapport=null;preparerJournee(S)}", n)
            t = await texte(pg); nom = 'Rapport de Maître Échiquier' if n % 2 else 'Rapport du Vieux Hibou'
            verifier(await pg.locator('.m-rap').count() == 1 and nom in t and (await pg.evaluate("NIV[%d].toLowerCase()" % n)) in t.lower() and 'claireur' not in t, 'niveau %d : un seul rapport, à son nom et à son niveau (%s)' % (n, t[:120]))
            verifier(t.count('Leur dernier plan') == 1 and t.count('Leur plan probable') == (1 if n >= 1 else 0) and t.count('Son conseil') + t.count('Son réglage complet'.upper()) + t.count('Son réglage complet') == 1 and t.count('joueur à surveiller') <= 1 and 'Conseil :' not in t.replace('Son conseil :', ''), 'niveau %d : chaque chose dite une fois' % n)
            # 27/12 : chaque niveau garde ce que donnent les précédents, et rien de plus
            T_ = t.lower(); a = ['leur dernier plan', 'leur plan probable', 'qui ils visent', 'face à une équipe comme la vôtre', 'son réglage complet']
            verifier(all((x in T_) == (i <= n) for i, x in enumerate(a)), 'niveau %d : %s' % (n, [x in T_ for x in a]))
            h = await pg.evaluate("document.documentElement.scrollHeight"); verifier(h <= 844, 'niveau %d : l\'écran du match ne défile pas (%d)' % (n, h))
            # ce qu'il dit = ce que disent le terrain et la roue
            r = await pg.evaluate("(()=>{const ps=planStratege(moiT(),rapportEclaireur(S,moiT(),prochainMatch(S).adv)),P=trPred(moiT(),prochainMatch(S).adv);return[ps.pred,P&&P.k,ps.pred?nomTacPour(moiT(),ps.pred).toLowerCase():'',nomTacPour(moiT(),ps.c).toLowerCase(),!!(S.rapport&&S.rapport.inconnue)]})()")
            verifier(r[4] or (r[0] == r[1] and r[2] in t.lower() and (n == 4 or r[3] in t.lower())), 'niveau %d : le même plan que sur le terrain (%s)' % (n, r))
            if n == 4: # « Suivre ses conseils » : plan, consigne, qui viser, qui protéger, en un geste
                for _ in range(40):
                    if await pg.locator('[data-act="suivreStrat"], .rap-ok').count(): break
                    await pg.wait_for_timeout(500)
                await cap(pg, 'rapport_2_niveau_4_avant')
                await pg.evaluate("S.choix.tactique='equilibre';S.choix.consigne='brutal';S.choix.ordres={};rendre()"); await pg.wait_for_timeout(300)
                await pg.locator('[data-act="suivreStrat"]').click(); await pg.wait_for_timeout(500)
                verifier(await pg.evaluate("(()=>{const k=legC.r;return suitConseil(k)&&S.choix.tactique===k.tactique&&S.choix.consigne===k.consigne&&Object.keys(ordresValides(S)).length===Object.keys(k.ordres).length})()") and await pg.locator('.rap-ok').count() == 1, '« Suivre ses conseils » règle tout : %s' % await pg.evaluate("JSON.stringify([S.choix,legC.r])"))
            await cap(pg, 'rapport_2_niveau_%d' % n)
        verifier(not err, 'aucune erreur %s' % err[:2]); await pg.close()
        pg, err = await C.ouvrir_page(b, port, ligue=True); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await C.entrer_ligue(pg, 3, uid='u2')
        await pg.evaluate("(()=>{vue='vestiaire';sous.vestiaire='match';deuil=null;(S.deuils||[]).forEach(d=>d.vu=true);delete S.teams[0].staff.strat;S.rapport=null})()"); await sans(pg, 'ligue')
        await pg.evaluate("""async()=>{const id=LG.L.id,x=await __db.etat(id),E=x.etat;courant(E);E.teams[2].staff.strat=nouveauStaff('strat',3);preparerRapport(E,E.teams[2]);await __db.sauverEtat(id,E,x.rev);await __Jeu.publier(__db,id,E);LG.touche=0;LG.signature='';await ligueRecharger(true)}"""); await pg.wait_for_timeout(600)
        t = (await texte(pg)).lower(); verifier('qui ils visent' in t and 'face à une équipe comme la vôtre' in t and 'réglage complet' not in t, 'ligue, vue par un autre ami : le rapport d\'un Excellent, reçu par sa vue : %s' % t[:200]); await cap(pg, 'rapport_3_ligue_excellent')
        verifier(await pg.evaluate("!LG.L.etat.teams.some(T=>T.vus)&&!LG.L.etat.teams.some(T=>T.humain&&T.gest)"), 'ligue : rien de privé dans la copie publique')
        verifier(not err, 'aucune erreur en ligue %s' % err[:2]); await b.close()
    print('%d vérifications réussies, %d en échec' % (n_ok, len(ko))); [print(' -', k) for k in ko]; sys.exit(1 if ko else 0)
asyncio.run(main())
