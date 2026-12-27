# 21/12 (lisibilité, proposition 3) : les nouveautés de la saison 2 arrivent UNE PAR MATCH, toutes avant la mi-saison ; ce qui est déjà utilisé reste visible.
# python3 multijoueur/test_nouveautes.py [dossier du jeu]
import asyncio, http.server, functools, threading, socket, os, sys, json
from playwright.async_api import async_playwright
RACINE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
h=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=RACINE));threading.Thread(target=h.serve_forever,daemon=True).start()
async def main():
    errs=[];ko=[]
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844})
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.wait_for_timeout(1200)
        # 1) une partie neuve : un match à la fois, en jouant toujours le Jeu au sol
        r=await pg.evaluate("""()=>{localStorage.setItem('wb-tuto','fini');R=graine(7);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);
          const out=[];vue='vestiaire';sous.vestiaire='match';rendre();
          for(let i=0;i<9;i++){const o=nvxEtat();out.push({n:o.vu,ouv:Object.assign({},o.ouv),cr:courrierItems().filter(x=>/^nvx:/.test(x.k)).map(x=>x.k).join(',')});
            S.choix.tactique='sol';jouerJournee(S);S.evt=null;rendre()}
          return out}""")
        for x in r: print('match',x['n'],'ouvertes :',','.join(k for k,v in sorted(x['ouv'].items(),key=lambda kv:kv[1])),'| courrier :',x['cr'])
        der=r[-1]['ouv'];nb=len(r[-1]['ouv'])
        if nb!=6 or 'styles' in der: ko.append('toutes-ouvertes (%d/6, sans les évolutions : en pause depuis le 25/12)'%nb)
        if max(der.values())>6: ko.append('avant-mi-saison (dernière au match %d)'%max(der.values()))
        vals=sorted(der.values())
        if len(set(vals))!=len(vals): ko.append('une-par-match')
        if any(x['n']>=1 and 'nvx:' not in x['cr'] for x in r[1:7]): ko.append('annonce-au-courrier')
        # 2) caché tant que fermé : pas de réserve dans la composition, pas de pastille C, pas de carte d'évolution
        c=await pg.evaluate("""()=>{R=graine(8);S=nouvellePartie('Test2','orque');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);S.nvx=null;vue='vestiaire';sous.vestiaire='match';mUI.etape='compo';rendre();
          return [nvxOuvert('reserve'),document.querySelectorAll('.mc-reserve').length,nvxOuvert('capitaine'),document.querySelectorAll('.brassard').length]}""")
        print('partie neuve, match 0 :',c)
        if c!=[False,1,False,0]: ko.append('cache-au-depart') # 24/12 (Juju) : la zone Réserve est toujours là (un blessé doit pouvoir y descendre) ; seule son annonce attend son tour
        # 3) déjà utilisé : un joueur en réserve, un capitaine choisi, une évolution choisie → visibles d'emblée
        d=await pg.evaluate("""()=>{R=graine(9);S=nouvellePartie('Test3','nain');courant(S);S.decouverte=false;const T=S.teams[0];choisirTitulaires(T);S.nvx=null;
          T.brasChoisi=true;stratDe(T).spe={mur:['murFer']};const q=T.joueurs.find(p=>!p.titulaire);if(q)q.reserve=true;vue='vestiaire';sous.vestiaire='match';rendre();
          return ['reserve','capitaine','maitrise'].map(nvxOuvert).concat([nvxOuvert('vente'),courrierItems().some(x=>x.k==='nvx:deja')])}""")
        print('déjà utilisé :',d)
        if d!=[True,True,True,False,True]: ko.append('deja-acquis')
        # 4) « Tout montrer d'un coup »
        t=await pg.evaluate("()=>{nvxToutOuvrir();return NVX.every(N=>nvxOuvert(N.k))}")
        if not t: ko.append('tout-montrer')
        await b.close()
    h.shutdown()
    if errs: ko.append('erreurs : '+' | '.join(errs[:3]))
    print('ÉCHECS :',ko) if ko else print('OK : nouveautés une par match, toutes au 7e match au plus tard (sans les évolutions, en pause) (mi-saison : 14 journées), annoncées au courrier, cachées tant que fermées, déjà acquis visible, tout montrer')
    sys.exit(1 if ko else 0)
asyncio.run(main())
