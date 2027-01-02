# Outils communs à test_stabilite.py et test_liens.py : serveur local, faux serveur de ligue dans la page,
# une partie solo jouée quelques journées, une ligue de 3 amis en pleine saison.
import os, sys, json, socket, subprocess, functools, http.server, threading
RACINE = os.path.abspath(os.environ.get('WB_RACINE') or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur(racine=RACINE):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Silencieux, directory=racine))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port

def init_ligue(racine=RACINE):
    source = subprocess.run(['node', '-e', "process.stdout.write(require('./multijoueur/construire.js').source())"], cwd=racine, capture_output=True, text=True).stdout
    fausse = open(os.path.join(racine, 'multijoueur/fausse_base.js'), encoding='utf-8').read()
    return "window.__SRC=" + json.dumps(source) + ";\n" + fausse + r"""
(function(){
  const Jeu=new Function(window.__SRC+'\nreturn {tick,demande,graine,marcheCommun,publier}')();
  const db=fausseBase(),B=db.B;window.__B=B;window.__uid='u0';window.__now=Date.now();window.__Jeu=Jeu;window.__db=db;
  const copie=x=>JSON.parse(JSON.stringify(x));
  window.__API_LIGUE={
    async init(){return window.__uid},
    async demande(q){return Jeu.demande(db,window.__uid,copie(q),window.__now)},
    async ligues(uid){return B.clubs.filter(c=>c.user_id===uid).map(c=>({L:copie(B.ligues.find(l=>l.id===c.ligue_id)),club:copie(c)}))},
    async charger(id,uid){const L=copie(B.ligues.find(l=>l.id===id)),clubs=copie(B.clubs.filter(c=>c.ligue_id===id).sort((a,b)=>a.club_index-b.club_index));const moi=clubs.find(c=>c.user_id===uid);
      const tour=L.etat&&L.etat.encheres&&L.etat.encheres.tour;const mises={};if(moi&&tour)B.encheres.filter(e=>e.ligue_id===id&&e.club_index===moi.club_index&&e.tour===tour).forEach(e=>{mises[e.joueur_id]=e.montant});
      let ordres=null,gaz=null,gazettes=[];if(moi){const o=B.ordres.find(x=>x.ligue_id===id&&x.club_index===moi.club_index&&x.journee===L.version+1);ordres=o?copie(o.contenu):null;
        const tri=(a,b)=>a.saison-b.saison||a.journee-b.journee;gazettes=B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===moi.club_index).sort(tri).map(g=>copie(g.contenu));const c=B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===-1).sort(tri).pop();gaz={commune:c?copie(c.contenu):null}}
      return{L,clubs,vue:moi?copie(B.vues[id+':'+moi.club_index]||null):null,mises,ordres,gaz,gazettes}},
    async editions(id){const tri=(a,b)=>b.saison-a.saison||b.journee-a.journee;return B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===-1).sort(tri).slice(0,40).map(g=>copie(g.contenu))},
    async envoyerOrdres(id,club,journee,contenu){B.ordres=B.ordres.filter(x=>!(x.ligue_id===id&&x.club_index===club&&x.journee===journee));B.ordres.push({ligue_id:id,club_index:club,journee,contenu:copie(contenu)});return{ok:true}},
    async miser(id,club,tour,joueur,montant){B.encheres=B.encheres.filter(e=>!(e.ligue_id===id&&e.club_index===club&&e.tour===tour&&e.joueur_id===joueur));B.encheres.push({ligue_id:id,club_index:club,tour,joueur_id:joueur,montant});return{ok:true}},
    async retirer(id,club,tour,joueur){B.encheres=B.encheres.filter(e=>!(e.ligue_id===id&&e.club_index===club&&e.tour===tour&&e.joueur_id===joueur));return{ok:true}}
  };
  /* une ligue de 3 amis en pleine saison, n journées jouées */
  window.__preparerLigue=async function(n){
    const D=async(uid,q)=>{window.__uid=uid;const r=await __API_LIGUE.demande(q);window.__uid='u0';if(r&&r.erreur)throw new Error(q.action+' : '+r.erreur);return r};
    const r=await D('u0',{action:'creer',nom:'Ligue de test',pseudo:'Juju',club:{nom:'Les Gros Bras',couleur:'#c8402c',peuple:'orque'},reglages:{taille:6}});const id=r.ligue;
    const code=B.ligues.find(l=>l.id===id).code;
    await D('u1',{action:'rejoindre',code,pseudo:'Hugo',club:{nom:'FC Hugo',couleur:'#2c6bc8',peuple:'humain'}});
    await D('u2',{action:'rejoindre',code,pseudo:'Léa',club:{nom:'FC Léa',couleur:'#2cc86b',peuple:'nain'}});
    await D('u0',{action:'demarrer',ligue:id});
    for(let i=0;i<8&&B.ligues.find(l=>l.id===id).phase!=='saison';i++)await D('u0',{action:'lancer',ligue:id});
    for(let j=0;j<n;j++){const v0=B.ligues.find(l=>l.id===id).version;for(let i=0;i<4&&B.ligues.find(l=>l.id===id).version===v0;i++)await D('u0',{action:'lancer',ligue:id})}
    return id};
})();
"""

# réglages de l'appareil : pas de tutoriel, pas de direct, mode expert
PREFS = "localStorage.setItem('wb-direct','0');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-tuto','fini');localStorage.setItem('wb-install-vu','1');localStorage.setItem('wb-code-note','1');localStorage.setItem('wb-mode','expert');localStorage.setItem('wb-eff-vue','liste')" # 01/01/2027 : les tests de l'effectif portent sur la liste ; les jetons ont le leur (test_un_ecran.py)

SOLO = """()=>{R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;delete S.guide;choisirTitulaires(S.teams[0]);
  for(let i=0;i<5;i++){jouerJournee(S);S.evt=null}partieId=nouvelId();if(typeof sauver==='function')sauver();vue='vestiaire';sous.vestiaire='match';rendre()}"""

async def ouvrir_page(b, port, ligue=False, largeur=390, hauteur=844):
    pg = await b.new_page(viewport={'width': largeur, 'height': hauteur})
    erreurs = []
    pg.on('pageerror', lambda e: erreurs.append(str(e)[:300]))
    if ligue: await pg.add_init_script(init_ligue())
    # 25/12 : WB_ANCIENS_ECRANS=match,entr rallume l'ancien écran du match (étapes) et/ou l'ancien programme d'entraînement (interrupteurs de jeu-terrain.js)
    anc = os.environ.get('WB_ANCIENS_ECRANS', '')
    if anc:
        from lever_pauses import anciens_ecrans
        await anciens_ecrans(pg, RACINE, match='match' in anc, entr='entr' in anc, cartes='cartes' in anc)
    await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS); await pg.wait_for_timeout(800)
    if ligue and not await pg.evaluate("typeof vueLigueAmis==='function'"):
        await pg.add_script_tag(path=os.path.join(RACINE, 'ligue-ui.js')); await pg.wait_for_timeout(200)
    return pg, erreurs

async def entrer_ligue(pg, journees=2, uid='u0'):
    lid = await pg.evaluate("__preparerLigue(%d)" % journees)
    await pg.evaluate("([id,uid])=>{localStorage.setItem('wb-accueil:'+id,'1');window.__uid=uid;Object.assign(LG,{etat:'debut',ecran:'accueil',id:null,L:null,ligues:null,onglet:'ligue'});S=null;ecran='multi';rendre()}", [lid, uid])
    await pg.wait_for_timeout(500)
    await pg.locator('[data-l="ouvrir"]').first.click(); await pg.wait_for_timeout(500)
    if not await pg.evaluate("!!(S&&S.enLigue)") and await pg.locator('[data-l="onglet"][data-v="club"]').count():  # 21/12 : la saison lancée, ouvrir la ligue entre déjà dans le club
        await pg.locator('[data-l="onglet"][data-v="club"]').first.click()
    await pg.wait_for_timeout(600)
    for _ in range(3):
        b = await pg.query_selector('[data-l="accPasser"]')
        if b: await b.click(); await pg.wait_for_timeout(200)
    return lid

# outils glissés dans la page : volets, défilement, photo de l'écran, fermeture des fenêtres, « secousse » (rendre + rafraîchissements de ligue)
OUTILS = r"""
window.__st={
  vis(e){const r=e.getBoundingClientRect();return r.width>0&&r.height>0},
  racines(scope){const app=document.getElementById('app');if(scope==='vue')return[...app.querySelectorAll(':scope>.vue')];
    const k=[...app.children],i=k.findIndex(e=>e.tagName==='NAV');return k.slice(i+1).filter(e=>!e.classList.contains('toast-med')&&!e.classList.contains('bulle'))},
  sig(d){const s=d.querySelector(':scope>summary');return(s?s.textContent:'?').replace(/\s+/g,' ').replace(/[0-9]+/g,'#').trim().slice(0,48)},
  volets(scope){const n={};const L=[];this.racines(scope).forEach(r=>r.querySelectorAll('details').forEach(d=>{const t=this.sig(d);n[t]=(n[t]||0)+1;L.push({k:t+' ['+n[t]+']',d})}));return L},
  etat(scope){return this.volets(scope).map(({k,d})=>({k,o:d.open,v:this.vis(d)}))},
  // place le résumé du volet k dans l'écran et donne le point où toucher
  viser(scope,k){const x=this.volets(scope).find(v=>v.k===k);if(!x)return null;const s=x.d.querySelector(':scope>summary');if(!s||!this.vis(s))return null;
    s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();const pt=[r.left+Math.min(24,r.width/2),r.top+r.height/2];
    const e=document.elementFromPoint(pt[0],pt[1]);if(!e||!s.contains(e))return null;return pt},
  defileur(scope){if(scope==='vue')return null;for(const r of this.racines(scope)){const c=[r,...r.querySelectorAll('*')].find(e=>{const s=getComputedStyle(e);return/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+40});if(c)return c}return null},
  milieu(scope){const c=this.defileur(scope);if(c){c.scrollTop=Math.round((c.scrollHeight-c.clientHeight)/2);return['in',c.scrollTop]}
    const y=Math.round(Math.max(0,document.documentElement.scrollHeight-innerHeight)/2);window.scrollTo(0,y);return['win',scrollY]},
  defil(scope){const c=this.defileur(scope);return c?['in',c.scrollTop]:['win',scrollY]},
  champs(scope){const L=[];this.racines(scope).forEach(r=>r.querySelectorAll('input[type=text],input[type=number],input:not([type]),textarea').forEach(e=>{if(this.vis(e)&&!e.disabled&&!e.readOnly)L.push(e)}));return L},
  cle(e){return e.id?'#'+e.id:['data-mise','data-champ','data-hap','data-cs','data-ech','data-v','data-act','name'].map(a=>e.getAttribute(a)?'['+a+'="'+e.getAttribute(a)+'"]':'').join('')||e.tagName},
  ecran(){try{return JSON.stringify([typeof vue!=='undefined'?vue:null,typeof sous!=='undefined'?sous:null,typeof fiche!=='undefined'?fiche:null,typeof clubVu!=='undefined'?clubVu:null,typeof courrierVu!=='undefined'?courrierVu:null,typeof guide!=='undefined'?guide:null,typeof prono!=='undefined'?prono:null,typeof albumVu!=='undefined'?albumVu:null,typeof carnetVu!=='undefined'?carnetVu:null,typeof pageG!=='undefined'?pageG:null,typeof mUI!=='undefined'?mUI.etape:null,[...document.getElementById('app').children].filter(e=>!/toast-med|bulle/.test(e.className)).map(e=>String(e.className).split(' ')[0]).join('.')])}catch(e){return String(e)}},
  photo(scope){return this.racines(scope).map(r=>r.innerText.replace(/\(dans [^)]*\)/g,'')).join('\n¤\n')+'|'+this.etat(scope).filter(x=>x.o).map(x=>x.k).join(',')+'|'+[...document.querySelectorAll('#app [aria-expanded="true"],#app [aria-pressed="true"],#app [aria-selected="true"]')].map(b=>(b.dataset.act||b.dataset.l||'')+':'+(b.dataset.v||b.dataset.id||'')).join(',')},
  boutons(scope){const L=[];this.racines(scope).forEach(r=>r.querySelectorAll('[data-act],[data-l]').forEach(b=>{if(!this.vis(b)||b.disabled||b.tagName==='SELECT'||b.tagName==='INPUT'||b.closest('summary'))return;const a=b.dataset.act||b.dataset.l;
    if(/^(vue|sous|sous-vue|ecran|titre|ouvrir|vue-club|reglages|preparer|voile|fermer-x|fermerCourrier|onglet|aller|quitter|supprimer|jouer|lancer|raz|importer|exporter|tuto|guide|boite|prono|carnet|album|fiche|club|numero|son|clicSon|theme|demarrer|pause|reprendre|nouvelle|creer|effacer|telecharger|restaurer|revenir|exclure|lgSortir|sortir|deconnexion|sortirClub)$/.test(a))return;
    L.push({a,v:b.dataset.v||'',id:b.dataset.id||'',t:(b.innerText||b.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,30)})}));const vu=new Set();return L.filter(x=>{const k=x.a+'|'+x.v+'|'+x.id;if(vu.has(k))return false;vu.add(k);return true})},
  toutFermer(){const z=(n,v)=>{try{eval(n+'=v')}catch(e){}};try{if(S&&S.intro!=null)delete S.intro}catch(e){} /* 25/12 : la bienvenue (23/12), rouverte par « Revoir la bienvenue » du guide, couvrait tout l'écran et bloquait la suite du test */[['fiche',null],['clubVu',null],['offre',null],['tiroir',false],['pretVu',false],['legVue',null],['prono',false],['guide',false],['carnetVu',false],['albumVu',false],['courrierVu',false],['dangerVu',null],['stageVu',null],['medVu',null],['ueFen',null],['tUI.adv',null],['mUI.aff',false],['entrProtChoix',false],['atSel',null],['message',null],['confirmation',null],['deuil',null],['suite',[]],['ceremonie',null],['direct',null],['tuto',-1]].forEach(([n,v])=>z(n,v))},
  restaurer(e){const a=JSON.parse(e);this.toutFermer();vue=a[0];Object.assign(sous,a[1]);const z=(n,v)=>{try{eval(n+'=v')}catch(_){}};['fiche','clubVu','courrierVu','guide','prono','albumVu','carnetVu'].forEach((n,i)=>z(n,a[2+i]));pageG=a[9];mUI.etape=a[10];rendre()},
  async secouer(n){for(let i=0;i<(n||2);i++){rendre();
    if(window.LG&&S&&S.enLigue&&window.__B){const B=__B,id=LG.L.id;LG.touche=0;
      const c=B.clubs.find(c=>c.ligue_id===id&&c.user_id==='u1');if(c)c._bouge=(c._bouge||0)+1; /* un autre ami a fait un geste : la copie du serveur change */
      await ligueRecharger(true);await new Promise(r=>setTimeout(r,60));await ligueRecharger(false)}
    await new Promise(r=>setTimeout(r,80));rendre()}}
};
"""
