# 02/01/2027 (Juju : « que l'appli lag moins ») : temps entre un toucher et l'écran redessiné, processeur ralenti (téléphone moyen).
# python3 labo10/fluidite/mesure.py [racine] [solo|reel|tout] [facteur] ; PROFIL=1 : où part le temps (fonctions)
import asyncio, sys, os, json
RAC=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else '.');QUOI=sys.argv[2] if len(sys.argv)>2 else 'tout';F=float(sys.argv[3]) if len(sys.argv)>3 else 4
os.environ['WB_RACINE']=RAC;sys.path.insert(0,os.path.join(RAC,'multijoueur'))
from stab_commun import *
from playwright.async_api import async_playwright
FICHIER=os.environ.get('FICHIER','/mnt/user-data/uploads/fa4de0f9-wood-bowl-la-ligue-hein-2027-01-01.json')
CLIC="""(f)=>new Promise(ok=>{const e=eval(f);if(!e){ok(null);return}POINTE.bas=0;const t=performance.now();window.__r=0;e.click();const a=performance.now();requestAnimationFrame(()=>{const c=new MessageChannel();c.port1.onmessage=()=>ok([Math.round(a-t),Math.round(performance.now()-t)]);c.port2.postMessage(0)})})"""
Q=lambda s:"[...document.querySelectorAll(%s)].filter(e=>e.getBoundingClientRect().height>0)"%json.dumps(s)
VUES=[('match',"vue='vestiaire';sous.vestiaire='match'"),('effectif',"vue='vestiaire';sous.vestiaire='equipe'"),('entrainement',"vue='vestiaire';sous.vestiaire='entr'"),('gazette',"vue='gazette'"),('ligue',"vue='ligue';sous.ligue='classement'"),('mercato',"vue='marche'"),('club',"vue='club';sous.club='accueil'")]
async def reel(pg):
    lid=await pg.evaluate("__preparerLigue(0)")
    await pg.evaluate("""async([id,txt])=>{const f=JSON.parse(txt),S=f.etat,B=__B;const x=await __db.etat(id);S.srv.echeance=Date.now()+9e8;S.srv.pause=false;
      B.clubs=B.clubs.filter(c=>c.ligue_id!==id);const H=S.teams.filter(T=>T.humain);const moi=H.find(T=>/guibole/i.test(T.nom))||H[0];let k=1;
      H.forEach(T=>B.clubs.push({ligue_id:id,club_index:T.id,user_id:T===moi?'u0':'u'+(k++),pseudo:'Ami '+T.id,nom_club:T.nom,couleur:T.couleur,peuple:T.peuple||'humain',adjoint:false,dernier_passage:null}));
      const L=B.ligues.find(l=>l.id===id);L.createur=L.createur||'u0';(f.gazettes||[]).forEach(g=>B.gazettes.push(Object.assign({},g,{ligue_id:id})));
      await __db.sauverEtat(id,S,x.rev);await __Jeu.publier(__db,id,S);window.__uid='u0';await __API_LIGUE.demande({action:'reglages',ligue:id,reglages:{}})}""",[lid,open(FICHIER,encoding='utf-8').read()])
    await pg.evaluate("(id)=>{localStorage.setItem('wb-accueil:'+id,'1');Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,onglet:'ligue'});S=null;ecran='multi';rendre()}",lid)
    await pg.wait_for_timeout(500);await pg.locator('[data-l="ouvrir"]').first.click();await pg.wait_for_timeout(900)
    if not await pg.evaluate("!!(S&&S.enLigue)"):await pg.locator('[data-l="onglet"][data-v="club"]').first.click();await pg.wait_for_timeout(600)
async def solo(pg):
    await pg.evaluate("""()=>{R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;delete S.guide;choisirTitulaires(S.teams[0]);
      for(let i=0;i<40;i++){if(S.phase==='inter'){nouvelleSaison(S);choisirTitulaires(S.teams[0])}else jouerJournee(S);S.evt=null}
      partieId=nouvelId();sauver();vue='vestiaire';sous.vestiaire='match';rendre()}""")
async def clic(pg,f,n=3):
    r=[]
    for _ in range(n):
        x=await pg.evaluate(CLIC,f)
        if x:r.append(x)
        await pg.wait_for_timeout(500)
    return [sorted(a)[len(a)//2] for a in zip(*r)] if r else None
async def une(b,port,nom,fn):
    pg,err=await ouvrir_page(b,port,ligue=nom=='reel')
    await fn(pg)
    await pg.evaluate("()=>{message=null;confirmation=null;direct=null;ceremonie=null;deuil=null;medNouv=[];if(typeof nvxToutOuvrir==='function')nvxToutOuvrir();for(let i=0;i<8;i++){const q=document.querySelector('[data-l=accPasser]');if(q)q.click()}if(window.LigueSolo)LigueSolo.vu=()=>{};rendre()}")
    print('==',nom,'sauvegarde',await pg.evaluate("JSON.stringify(S).length"),'noeuds',await pg.evaluate("document.querySelectorAll('*').length"))
    c=await pg.context.new_cdp_session(pg);await c.send('Emulation.setCPUThrottlingRate',{'rate':F});R={}
    if os.environ.get('PROFIL'):await pg.wait_for_timeout(3000);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{'interval':500});await c.send('Profiler.start')
    if os.environ.get('PROFIL')=='2': # seulement le dessin, 8 fois chaque écran
        for n,x in VUES*8:await pg.evaluate("(x)=>{eval(x);rendre()}",x);await pg.wait_for_timeout(30)
    for n,x in VUES if os.environ.get('PROFIL')!='2' else []: # dessiner l'écran en entier
        await pg.evaluate("(x)=>{eval(x);rendre()}",x);await pg.wait_for_timeout(400)
        r=await pg.evaluate("""(x)=>new Promise(ok=>{const t=performance.now();rendre();const a=performance.now();requestAnimationFrame(()=>{const c=new MessageChannel();c.port1.onmessage=()=>ok([Math.round(a-t),Math.round(performance.now()-t)]);c.port2.postMessage(0)})})""",x)
        R['dessin '+n]=r
    if os.environ.get('PROFIL')=='2':VUES_=[]
    async def va(i):await pg.evaluate("(x)=>{eval(x);rendre()}",VUES[i][1]);await pg.wait_for_timeout(300)
    for i,(n,x) in enumerate(VUES if os.environ.get('PROFIL')!='2' else []): # les onglets, par de vrais boutons
        if n in('match','gazette','ligue','mercato','club'):
            k={'match':'vestiaire','mercato':'marche'}.get(n,n);await va(6 if n!='club' else 0)
            x=await pg.evaluate(CLIC,Q('.nav5 [data-v="%s"]'%k)+"[0]");R['onglet '+n]=x;await pg.wait_for_timeout(300)
    if os.environ.get('PROFIL')!='2':
     await va(2);R['entr: changer une note']=await clic(pg,Q('.ue-entr [data-act="atNote"]')+"[window.__k=(window.__k|0)+1]")
     R['entr: onglet lieu']=await clic(pg,Q('.ue-lx')+"[1]")
     await va(1);R['effectif: prendre']=await clic(pg,Q('[data-act="mcJ"],.mc-v,.rj-nom')+"[0]")
     await va(0);R['match: consigne']=await clic(pg,Q('[data-act="consigne"]')+"[(window.__k=(window.__k|0)+1)%3]")
     R['match: ouvrir plan']=await clic(pg,Q('[data-act="etape"][data-v="plan"]')+"[0]",1)
     R['plan: changer']=await clic(pg,Q('.orb-n:not(.k-centre)')+"[0]")
    if os.environ.get('PROFIL'):
        p=(await c.send('Profiler.stop'))['profile'];N={n['id']:n for n in p['nodes']};dt=p['timeDeltas'];self_={}
        for s,d in zip(p['samples'],dt):self_[s]=self_.get(s,0)+d
        par={}
        for n in p['nodes']:
            for k in n.get('children',[]):par[k]=n['id']
        S1={};T1={}
        for i,d in self_.items():
            f=N[i]['callFrame'];k=f['functionName']+' '+f['url'].split('/')[-1]+':'+str(f['lineNumber']+1);S1[k]=S1.get(k,0)+d;vu=set();j=i
            while j:
                f=N[j]['callFrame'];k=f['functionName']+' '+f['url'].split('/')[-1]+':'+str(f['lineNumber']+1)
                if k not in vu:vu.add(k);T1[k]=T1.get(k,0)+d
                j=par.get(j)
        print('-- propre');[print('  ',round(v/1000),k) for k,v in sorted(S1.items(),key=lambda x:-x[1])[:25]]
        print('-- total');[print('  ',round(v/1000),k) for k,v in sorted(T1.items(),key=lambda x:-x[1])[:60]]
    for k,v in R.items():print('  %-28s %s'%(k,v))
    print('erreurs',err);await pg.close();return R
async def main():
    h,port=serveur(RAC)
    async with async_playwright() as p:
        b=await p.chromium.launch();J={}
        for n,f in(('solo',solo),('reel',reel)):
            if QUOI in(n,'tout'):J[n]=await une(b,port,n,f)
        if os.environ.get('SORTIE'):json.dump(J,open(os.environ['SORTIE'],'w'),indent=1)
asyncio.run(main())
