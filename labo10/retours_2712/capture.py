# Captures 390 × 844 avant / après (retours du 27/12). WB_RACINE=<copie> python3 labo10/retours_2712/capture.py <dossier>
import asyncio, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'multijoueur'))
import stab_commun as C
from playwright.async_api import async_playwright
D = sys.argv[1]; os.makedirs(D, exist_ok=True)
SOLO = """()=>{R=graine(7);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;choisirTitulaires(S.teams[0]);
  for(let i=0;i<3;i++){jouerJournee(S);S.evt=null}const m=S.teams[0];while(m.joueurs.filter(p=>!p.temp).length<14){const p=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});p.sal=salaire(p);m.joueurs.push(p)}
  m.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=Math.max(p.forme,70)});choisirTitulaires(m);rangerReserve(m);m.or=300;S.evt=null;
  S.choix.ordres={};S.choix.marque=null;S.danger={};partieId=nouvelId();sauver();ecran='jeu';vue='vestiaire';sous.vestiaire='match';medNouv.length=0;rendre()}"""
PROPRE = "(()=>{medNouv.length=0;message=null;confirmation=null;if(S.notions)Object.keys(NOTIONS).forEach(k=>{S.notions[k]=S.notions[k]||'vu'});try{nvxToutOuvrir()}catch(e){}rendre()})()"
async def cap(pg, nom):
    print(nom, await pg.evaluate("[document.documentElement.scrollHeight,(document.querySelector('.tr-terrain')||{}).offsetHeight||0]"))
    await pg.screenshot(path=os.path.join(D, nom + '.png'))
async def main():
    h, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg, err = await C.ouvrir_page(b, port); await pg.evaluate("localStorage.setItem('wb-tout','1')")
        await pg.evaluate(SOLO); await pg.wait_for_timeout(400); await pg.evaluate(PROPRE); await pg.wait_for_timeout(400)
        await cap(pg, 'solo_match')
        # deux gardes entre voisins
        await pg.evaluate("(()=>{const M=trMesTit(moiT()),C=M.filter(p=>p.poste==='Cogneur');S.choix.ordres={};C.slice(0,2).forEach(c=>{const i=M.indexOf(c),v=M[i+1]||M[i-1];S.choix.ordres[c.id]={k:'garde',id:v.id}});const A=onzeDe(prochainMatch(S).adv).tit;if(C[2])S.choix.ordres[C[2].id]={k:'cible',id:A[0].id};rendre()})()"); await pg.wait_for_timeout(400)
        await cap(pg, 'solo_fleches_voisins')
        await pg.evaluate("S.choix.ordres={};rendre()")
        await pg.click('.tr-regl'); await pg.wait_for_timeout(300); await cap(pg, 'solo_reglages'); await pg.click('[data-act="trFermer"]'); await pg.wait_for_timeout(200)
        await pg.click('.tr-tete'); await pg.wait_for_timeout(300); await cap(pg, 'solo_avant_match'); await pg.click('[data-act="trFermer"]')
        await pg.evaluate("sous.vestiaire='equipe';rendre();window.scrollTo(0,0)"); await pg.wait_for_timeout(300); await cap(pg, 'solo_effectif')
        # la une après un match où un cogneur a tenu la baraque : UNE=graine,journée (le même match avant et après) ; sans UNE, on cherche
        JOUER = "([g,j])=>{R=graine(g);S=nouvellePartie('Les Barbes de Fer','nain');courant(S);S.decouverte=false;delete S.intro;S.guide=null;for(let i=0;i<j;i++){choisirTitulaires(S.teams[0]);jouerJournee(S);S.evt=null}const h=S.gazettes[S.gazettes.length-1].homme;return[h.nom,h.poste,h.note,h.moi,typeof faitsPerf==='function'?faitsPerf(h.perf):[]]}"
        une = os.environ.get('UNE'); gj = [int(x) for x in une.split(',')] if une else None
        for g in ([] if gj else range(1, 80)):
            for j in (1, 2, 3):
                r = await pg.evaluate(JOUER, [g, j])
                if gj is None and r[1] in ('Cogneur', 'Pilier') and r[3] and len(r[4]) >= 3 and 'but' not in r[4][0]: gj = [g, j]
            if gj: break
        print('une', gj, await pg.evaluate(JOUER, gj))
        await pg.evaluate("()=>{S.deuils=[];vue='gazette';numero=-1;pageG=0;medNouv.length=0;message=null;rendre();const e=document.querySelector('.une-photo');window.scrollTo(0,e?e.offsetTop+e.offsetHeight-560:0)}"); await pg.wait_for_timeout(2500)
        await cap(pg, 'une_joueur_du_match')
        await pg.close()
        pg, err = await C.ouvrir_page(b, port, ligue=True); await pg.evaluate("localStorage.setItem('wb-tout','1')"); await C.entrer_ligue(pg, 5, uid='u2')
        await pg.evaluate(PROPRE + ";S.deuils=[];(S.enLigue?(LG.etatDeuil=1):0);mUI.etape=null;vue='vestiaire';sous.vestiaire='match';rendre()"); await pg.wait_for_timeout(500)
        for _ in range(6):
            x = await pg.query_selector('.vue .bulle-barn [data-act="notionOk"], .vue [data-act="decOk"], .vue .bulle-barn .discret.or')
            if not x: break
            await x.click(); await pg.wait_for_timeout(250)
        await cap(pg, 'ligue_match'); print(err); await b.close()
asyncio.run(main())
