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
    verifier(not any(x in t for x in ['Plan attendu', 'Son conseil', 'chances sur 100', 'devraient', 'Confiance', 'claireur', 'qui contre le leur']), ou + ' : ni plan probable, ni verdict, ni conseil, plus d\'éclaireur')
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
            verifier(t.count('Plan attendu') + t.count('Leur plan reste flou') == 1 and t.count('Son conseil') == 1 and t.count('joueur à surveiller') <= 1 and 'Conseil :' not in t.replace('Son conseil :', ''), 'niveau %d : chaque chose dite une fois' % n)
            # ce qu'il dit = ce que disent le terrain et la roue
            r = await pg.evaluate("(()=>{const ps=planStratege(moiT(),rapportEclaireur(S,moiT(),prochainMatch(S).adv)),P=trPred(moiT(),prochainMatch(S).adv);return[ps.pred,P&&P.k,ps.pred?nomTacPour(moiT(),ps.pred).toLowerCase():'',nomTacPour(moiT(),ps.c).toLowerCase(),!!(S.rapport&&S.rapport.inconnue)]})()")
            verifier(r[4] or (r[0] == r[1] and r[2] in t.lower() and r[3] in t.lower()), 'niveau %d : le même plan que sur le terrain (%s)' % (n, r))
            if n in (0, 3): await cap(pg, 'rapport_2_niveau_%d' % n)
        verifier(not err, 'aucune erreur %s' % err[:2]); await pg.close()
        pg, err = await C.ouvrir_page(b, port, ligue=True); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await C.entrer_ligue(pg, 3, uid='u2')
        await pg.evaluate("(()=>{vue='vestiaire';sous.vestiaire='match';deuil=null;(S.deuils||[]).forEach(d=>d.vu=true);delete S.teams[0].staff.strat;S.rapport=null})()"); await sans(pg, 'ligue')
        verifier(not err, 'aucune erreur en ligue %s' % err[:2]); await b.close()
    print('%d vérifications réussies, %d en échec' % (n_ok, len(ko))); [print(' -', k) for k in ko]; sys.exit(1 if ko else 0)
asyncio.run(main())
