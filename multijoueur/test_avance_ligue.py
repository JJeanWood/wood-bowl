"""28/12 : la ligue préparée pendant l'écran titre. Faux Supabase (150 ms par demande) avec le vrai code d'accès (vraiAPI). FICHIER=ligue.json python3 multijoueur/test_avance_ligue.py"""
import sys,asyncio,os,json,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur
from playwright.async_api import async_playwright
RAC=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
FAUX="""window.__J=[];window.__P=0;window.__KO=false;window.supabase={createClient(){const Q=t=>{const q={},f=k=>(...a)=>{(q[k]=q[k]||[]).push(a);return o},o={};['select','eq','in','order','limit','upsert','delete'].forEach(k=>o[k]=f(k));
 let un=false;o.maybeSingle=()=>{un=true;return o};o.then=(ok,ko)=>new Promise(r=>setTimeout(r,150)).then(()=>{__J.push(t);if(__KO)return{error:{message:'panne'}};const D={ligues:un?LIGUE:[LIGUE],clubs_ligue:CLUBS.map(c=>Object.assign({ligue_id:'L1'},c)),vues_club:VUE?{club_index:0,vue:VUE}:null,encheres:[],ordres:null,gazettes:[]};return{data:D[t]}}).then(ok,ko);return o};
 return{from:Q,rpc(n){__P++;return Promise.resolve({})},auth:{getSession:async()=>({data:{session:{user:{id:'u0'}}}})},functions:{invoke:async()=>({data:{ok:true}})}}}};"""
async def m():
    h,port=serveur(RAC);ko=0
    def v(c,t):
        nonlocal ko;print(('  ✓ ' if c else '  ✗ ')+t);ko+=not c
    d=json.load(open(os.environ['FICHIER']));open('/tmp/_et.json','w').write(json.dumps(d))
    js="const fs=require('fs');const s=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(f,'utf8').replace(/^'use strict';\\s*/,'')).join('\\n');const ev=new Function(s+'\\nreturn s=>eval(s)')();const S=JSON.parse(fs.readFileSync('/tmp/_et.json')).etat;ev('courant')(S);const p=ev('vuePour')(S,-1),c=ev('vueClub')(S,0);fs.writeFileSync('/tmp/_v.json',JSON.stringify([p,c]))"
    r=subprocess.run(['node','-e',js],cwd=RAC,capture_output=True,text=True)
    if r.returncode:print(r.stderr[-900:]);return 1
    pub,vue=json.load(open('/tmp/_v.json'))
    L={'id':'L1','code':'ABC','nom':'HEIN','commissaire':'u0','reglages':{},'phase':'inter','etape':'mercato','echeance':None,'version':14,'etat':pub}
    C=[{'club_index':i,'user_id':'u%d'%i,'pseudo':'P%d'%i,'nom_club':pub['teams'][i]['nom'],'couleur':'#2f5fa8'} for i in range(6)]
    init='const LIGUE=%s,CLUBS=%s,VUE=%s;'%(json.dumps(L),json.dumps(C),json.dumps(vue))+FAUX+"localStorage.setItem('woodbowl-code','a-b-c-d');"
    async with async_playwright() as p:
        b=await p.chromium.launch();er=[]
        async def ouvre(plus=''):
            c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));await pg.add_init_script(init+plus);await pg.goto(f'http://localhost:{port}/index.html');await pg.wait_for_function('window.WB_PRET');return pg
        entrer="async()=>{const t=performance.now();document.querySelector('.menu-btn[data-v=multi],[data-act=ecran][data-v=multi]').click();const at=async f=>{for(let i=0;i<400;i++){const x=f();if(x)return x;await new Promise(r=>setTimeout(r,10))}throw new Error('attente '+document.body.innerText.slice(0,200))};(await at(()=>document.querySelector('[data-l=ouvrir]'))).click();(await at(()=>document.querySelector('.lg-onglets [data-v=club],[data-l=onglet][data-v=club]'))).click();await at(()=>S&&S.enLigue);return Math.round(performance.now()-t)}"
        pg=await ouvre();await pg.wait_for_timeout(1600);v(await pg.evaluate('LG.etat')=='pret' and await pg.evaluate('__P')==0,'connecté pendant l\'écran titre, sans compter de passage');t=await pg.evaluate(entrer);await pg.wait_for_timeout(100)
        v(t<700,'entrée dans la ligue préparée : %d ms'%t);v(await pg.evaluate('__P')==1,'… le passage est compté à l\'entrée');n=await pg.evaluate('__J.length');v(n<=9,'aucune demande en double (%d)'%n)
        pg=await ouvre();t=await pg.evaluate(entrer);v(t<1500,'entrée immédiate, sans attendre l\'avance : %d ms'%t)
        pg=await ouvre('__KO=true;');await pg.wait_for_timeout(1500);v(await pg.evaluate('LG.etat')=='debut','panne pendant l\'écran titre : rien ne se montre');await pg.evaluate('__KO=false');t=await pg.evaluate(entrer);v(t<1500,'… et l\'entrée réessaie (%d ms)'%t)
        pg=await ouvre("localStorage.removeItem('woodbowl-code');");await pg.wait_for_timeout(1000);v(await pg.evaluate('LG.etat==="debut"&&__J.length===0'),'jamais joué en ligue : aucune demande')
        v(not er,'aucune erreur '+str(er[:2]));await b.close()
    h.shutdown();return ko
sys.exit(asyncio.run(m()))
